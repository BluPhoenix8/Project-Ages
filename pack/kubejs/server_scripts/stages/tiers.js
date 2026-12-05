// 0.9.0 difficulty (owner, 2026-12-02/03): each player picks Easy, Normal, Hard or Hardcore in the quest book
// (Welcome chapter) or with /tier. A tier is an AStages stage (Normal = none), and Project Ages: Core does the rest
// (tiers.Tiers): Easy = no thirst or temperature; Normal = thirst; Hard = thirst and temperature, hungrier, +25%
// damage from monsters, health back only with full water; Hardcore = Hard, body-part health (First Aid), +50% damage.
// Switching (owner agreed): once an hour (the first pick is free), and not in danger.

var PA_TIERS = { easy: 'pa_tier_easy', normal: null, hard: 'pa_tier_hard', hardcore: 'pa_tier_hardcore' }
// Hardcore shows as Brutal (owner, 2026-12-04: Minecraft's Hardcore means one life); its key and stage stay.
var PA_TIER_NAMES = { easy: 'Easy', normal: 'Normal', hard: 'Hard', hardcore: 'Brutal' }
var PA_TIER_LINES = {
  easy: 'No thirst, no temperature.',
  normal: 'Thirst only.',
  hard: 'Thirst and temperature. Tougher.',
  // All three by name (owner, difficulty test 7: "it should say thirst, temperature, and injuries"); paTierLine adds
  // the player's own key for First Aid's wounds screen.
  hardcore: 'Thirst, temperature and injuries.'
}

// A tier's name in its colour, as in the quest book (owner, difficulty test 7): Easy green, Normal yellow, Hard red,
// Brutal purple.
function paTierName(key) {
  var name = PA_TIER_NAMES[key]
  if (key == 'easy') return Text.green(name)
  if (key == 'hard') return Text.red(name)
  if (key == 'hardcore') return Text.darkPurple(name)
  return Text.yellow(name)
}

// "Difficulty: Brutal. Thirst, temperature and injuries. Shift + H shows them." (the key as the player has it set).
function paTierLine(key) {
  var line = Text.gray(PA_TIER_LINES[key])
  if (key == 'hardcore') line.append(' ').append(Text.keybind('keybinds.show_wounds')).append(' shows them.')
  return Text.gold('Difficulty: ').append(paTierName(key)).append('. ').append(line)
}
var PA_TIER_COOLDOWN_MS = 60 * 60 * 1000
var PA_TIER_FIGHT_MS = 10 * 1000

function paTierOf(player) {
  var keys = ['hardcore', 'hard', 'easy']
  for (var i = 0; i < keys.length; i++) {
    if (AStages.playerHasStage(player, PA_TIERS[keys[i]])) return keys[i]
  }
  return 'normal'
}

// Quest stages (difficulty test 5): what a tier has. Each completes the quest that opens its row in the Staying
// Alive chapter (tools/scripts/gen_quests.py), so a player sees the quests for their own difficulty. Easy has none.
// The quest book reads KubeJS's stage list, not AStages: stages/age_mirror.js copies these into it.
var PA_TIER_FLAGS = {
  pa_has_thirst: ['normal', 'hard', 'hardcore'],
  pa_has_temperature: ['hard', 'hardcore'],
  pa_has_injuries: ['hardcore']
}
var $PaTierSet = Java.loadClass('java.util.HashSet')
var $PaTierQuests = Java.loadClass('dev.ftb.mods.ftbquests.quest.ServerQuestFile')
var $PaTierQuestId = Java.loadClass('dev.ftb.mods.ftbquests.quest.QuestObjectBase')
var $PaTierProgress = Java.loadClass('dev.ftb.mods.ftbquests.util.ProgressChange')
var $PaTierUUID = Java.loadClass('java.util.UUID')

// Every stage a tier gives: its own (Normal has none) and its quest stages.
function paTierStages(key) {
  var out = PA_TIERS[key] ? [PA_TIERS[key]] : []
  Object.keys(PA_TIER_FLAGS).forEach(flag => { if (PA_TIER_FLAGS[flag].indexOf(key) >= 0) out.push(flag) })
  return out
}

function paSetTier(player, key) {
  var wanted = paTierStages(key)
  var every = Object.keys(PA_TIERS).filter(k => PA_TIERS[k]).map(k => PA_TIERS[k]).concat(Object.keys(PA_TIER_FLAGS))
  var drop = new $PaTierSet(), add = new $PaTierSet(), dropped = []
  every.forEach(stage => {
    var has = AStages.playerHasStage(player, stage)
    if (has && wanted.indexOf(stage) < 0) { drop.add(stage); dropped.push(stage) }
    if (!has && wanted.indexOf(stage) >= 0) add.add(stage)
  })
  // All at once: every stage change makes the player's game sort JEI again.
  if (!drop.isEmpty()) AStages.removeStagesFromPlayer(player, drop, false, false, false)
  if (!add.isEmpty()) AStages.addStagesToPlayer(player, add, false, false, false)
  // Into the quest book's stage list at once (stages/age_mirror.js), before a dropped row's quest is reset: the old
  // stage, still in that list for up to 2 seconds, could finish it again.
  try { paMirrorAges(player) } catch (err) { }
  dropped.forEach(stage => { if (stage in PA_TIER_FLAGS) paTierHideRow(player, stage) })
}

// The switch took a row's stage away: its opening quest goes back to not done, and the row hides again. The quest
// book belongs to the team, so a teammate who still has the stage completes it again within a second.
function paTierHideRow(player, flag) {
  var hex = typeof PA_TIER_QUEST_IDS !== 'undefined' ? PA_TIER_QUEST_IDS[flag] : null
  var id = hex ? $PaTierQuestId.parseHexId(hex) : null
  var quest = id && id.isPresent() ? $PaTierQuests.INSTANCE.getBase(id.get()) : null
  if (quest == null) return
  $PaTierQuests.INSTANCE.getTeamData(player).ifPresent(data =>
    quest.forceProgress(data, new $PaTierProgress(quest, $PaTierUUID.fromString(String(player.uuid))).setReset(true)))
}

// Why the player can't switch right now, or null.
function paTierDanger(player) {
  if (player.isOnFire() || player.isInLava()) return 'Not while burning.'
  if (player.fallDistance > 3) return 'Not while falling.'
  if (player.getHealth() < player.getMaxHealth() / 2) return 'Heal up first.'
  var hurt = player.persistentData.getLong('pa_last_hurt')
  // With the seconds left (owner, difficulty test 4: "Just says not in a fight... Doesn't say anything else").
  if (hurt && Date.now() - hurt < PA_TIER_FIGHT_MS) {
    return `Not in a fight: try again in ${Math.ceil((PA_TIER_FIGHT_MS - (Date.now() - hurt)) / 1000)} s.`
  }
  return null
}

function paTierCommand(ctx, key) {
  var player = ctx.source.player
  if (!player) return 0
  var now = paTierOf(player)
  if (now == key) {
    player.tell(Text.gray("You're on ").append(paTierName(key)).append(' already.'))
    return 0
  }
  var pd = player.persistentData
  var since = pd.getLong('pa_tier_since')
  // Operators skip the hour (owner, difficulty test 1: "cant test anything anyways with that 60 min wait time").
  if (!player.hasPermissions(2) && pd.getBoolean('pa_tier_picked') && since && Date.now() - since < PA_TIER_COOLDOWN_MS) {
    var mins = Math.ceil((PA_TIER_COOLDOWN_MS - (Date.now() - since)) / 60000)
    player.tell(Text.red(`You can switch again in ${mins} min.`))
    return 0
  }
  var danger = paTierDanger(player)
  if (danger) {
    player.tell(Text.red(danger))
    return 0
  }
  paSetTier(player, key)
  pd.putBoolean('pa_tier_picked', true)
  pd.putLong('pa_tier_since', Date.now())
  player.tell(paTierLine(key))
  return 1
}

ServerEvents.commandRegistry(event => {
  var Commands = event.commands
  var root = Commands.literal('tier').executes(ctx => {
    var player = ctx.source.player
    if (!player) return 0
    var key = paTierOf(player)
    player.tell(Text.gold('Difficulty: ').append(paTierName(key)).append('. ').append(Text.gray('Change it in the quest book.')))
    return 1
  })
  Object.keys(PA_TIERS).forEach(key => {
    root = root.then(Commands.literal(key).executes(ctx => paTierCommand(ctx, key)))
  })
  root = root.then(Commands.literal('brutal').executes(ctx => paTierCommand(ctx, 'hardcore')))
  event.register(root)
})

// The last time a player was hurt (no switching in a fight).
EntityEvents.afterHurt(event => {
  var entity = event.entity
  if (entity && entity.isPlayer() && !entity.isFake()) entity.persistentData.putLong('pa_last_hurt', Date.now())
})

// A player who hasn't picked yet is told where (once per login, after the welcome lines).
PlayerEvents.loggedIn(event => {
  var player = event.player
  if (!player || player.isFake()) return
  // The quest stages follow the tier (players from before difficulty test 5 get theirs here; no change, no call).
  paSetTier(player, paTierOf(player))
  if (player.persistentData.getBoolean('pa_tier_picked')) return
  var name = player.username
  var server = player.server
  server.scheduleInTicks(160, () => {
    var p = server.getPlayerList().getPlayerByName(name)
    if (p && !p.persistentData.getBoolean('pa_tier_picked')) p.tell(Text.gold('Pick a difficulty: quest book, Welcome.'))
  })
})
