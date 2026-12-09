// 0.9.0 difficulty (owner, 2026-12-02/03): each player picks Easy, Normal, Hard or Hardcore in the quest book
// (Welcome chapter) or with /tier. A tier is an AStages stage (Normal = none), and Project Ages: Core does the rest
// (tiers.Tiers): Easy = no thirst or temperature; Normal = thirst; Hard = thirst and temperature, hungrier, +25%
// damage from monsters, health back only with full water; Hardcore = Hard, body-part health (First Aid), +50% damage.
// Switching (owner agreed): once an hour (the first pick is free), and not in danger.
// Custom (0.10.0, owner 2026-12-07): water, temperature, a tougher world and injuries switched on one by one, each with
// its own quest XP (Core QuestXp: 80% plus 20, 15, 10 and 25); the Staying Alive rows follow the switches. Its own stage
// plus one per switch (Core Tiers.CUSTOM_*); /tier custom opens the switches (Core client.CustomTierScreen).

var PA_TIERS = { easy: 'pa_tier_easy', normal: null, hard: 'pa_tier_hard', hardcore: 'pa_tier_hardcore', custom: 'pa_tier_custom' }
// Hardcore shows as Brutal (owner, 2026-12-04: Minecraft's Hardcore means one life); its key and stage stay.
var PA_TIER_NAMES = { easy: 'Easy', normal: 'Normal', hard: 'Hard', hardcore: 'Brutal', custom: 'Custom' }
var PA_CUSTOM_STAGES = { thirst: 'pa_custom_thirst', temperature: 'pa_custom_temperature', tougher: 'pa_custom_tougher', injuries: 'pa_custom_injuries' }
var PA_CUSTOM_WORDS = { thirst: 'water', temperature: 'temperature', tougher: 'a tougher world', injuries: 'injuries' }
var PA_CUSTOM_SHARE = { thirst: 20, temperature: 15, tougher: 10, injuries: 25 }
// What each difficulty has, as Custom's switches (the starting point when someone opens Custom).
var PA_TIER_SWITCHES = {
  easy: { thirst: false, temperature: false, tougher: false, injuries: false },
  normal: { thirst: true, temperature: false, tougher: false, injuries: false },
  hard: { thirst: true, temperature: true, tougher: true, injuries: false },
  hardcore: { thirst: true, temperature: true, tougher: true, injuries: true }
}
const $PaTierView = Java.loadClass('net.cobaltforge.projectages.core.tiers.TierView')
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
  if (key == 'custom') return Text.aqua(name)
  return Text.yellow(name)
}

// A Custom player's switches, from their stages.
function paCustomOf(player) {
  var sw = {}
  Object.keys(PA_CUSTOM_STAGES).forEach(k => { sw[k] = AStages.playerHasStage(player, PA_CUSTOM_STAGES[k]) })
  return sw
}

function paCustomPercent(sw) {
  var p = 80
  Object.keys(PA_CUSTOM_SHARE).forEach(k => { if (sw && sw[k]) p += PA_CUSTOM_SHARE[k] })
  return p
}

function paSameSwitches(a, b) {
  return Object.keys(PA_CUSTOM_STAGES).every(k => !!(a && a[k]) == !!(b && b[k]))
}

// "Water, temperature and injuries" (or "Nothing switched on").
function paCustomWords(sw) {
  var on = Object.keys(PA_CUSTOM_WORDS).filter(k => sw && sw[k]).map(k => PA_CUSTOM_WORDS[k])
  if (!on.length) return 'Nothing switched on'
  var text = on.length == 1 ? on[0] : on.slice(0, -1).join(', ') + ' and ' + on[on.length - 1]
  return text.charAt(0).toUpperCase() + text.substring(1)
}

// "Difficulty: Brutal. Thirst, temperature and injuries. Shift + H shows them." (the key as the player has it set).
// Custom: "Difficulty: Custom (125% quest XP). Water and injuries. Shift + H shows them." (as short as Brutal's)
function paTierLine(key, sw) {
  if (key == 'custom') {
    var custom = Text.gray(`${paCustomWords(sw)}.`)
    if (sw && sw.injuries) custom.append(' ').append(Text.keybind('keybinds.show_wounds')).append(' shows them.')
    return Text.gold('Difficulty: ').append(paTierName(key)).append(Text.gold(` (${paCustomPercent(sw)}% quest XP). `)).append(custom)
  }
  var line = Text.gray(PA_TIER_LINES[key])
  if (key == 'hardcore') line.append(' ').append(Text.keybind('keybinds.show_wounds')).append(' shows them.')
  return Text.gold('Difficulty: ').append(paTierName(key)).append('. ').append(line)
}
var PA_TIER_COOLDOWN_MS = 60 * 60 * 1000
var PA_TIER_FIGHT_MS = 10 * 1000

function paTierOf(player) {
  var keys = ['custom', 'hardcore', 'hard', 'easy']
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

// Every stage a tier gives: its own (Normal has none) and its quest stages. Custom: one per switch that's on, and
// the quest stage of each row it has.
function paTierStages(key, sw) {
  var out = PA_TIERS[key] ? [PA_TIERS[key]] : []
  if (key == 'custom') {
    Object.keys(PA_CUSTOM_STAGES).forEach(k => { if (sw && sw[k]) out.push(PA_CUSTOM_STAGES[k]) })
    if (sw && sw.thirst) out.push('pa_has_thirst')
    if (sw && sw.temperature) out.push('pa_has_temperature')
    if (sw && sw.injuries) out.push('pa_has_injuries')
    return out
  }
  Object.keys(PA_TIER_FLAGS).forEach(flag => { if (PA_TIER_FLAGS[flag].indexOf(key) >= 0) out.push(flag) })
  return out
}

function paSetTier(player, key, sw) {
  if (key == 'custom' && !sw) sw = paCustomOf(player)
  var wanted = paTierStages(key, sw)
  var every = Object.keys(PA_TIERS).filter(k => PA_TIERS[k]).map(k => PA_TIERS[k]).concat(Object.keys(PA_TIER_FLAGS))
    .concat(Object.keys(PA_CUSTOM_STAGES).map(k => PA_CUSTOM_STAGES[k]))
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

function paTierCommand(ctx, key, sw) {
  var player = ctx.source.player
  if (!player) return 0
  var now = paTierOf(player)
  if (key == 'custom' && !sw) sw = paCustomOf(player)
  if (now == key && (key != 'custom' || paSameSwitches(sw, paCustomOf(player)))) {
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
  paSetTier(player, key, sw)
  pd.putBoolean('pa_tier_picked', true)
  pd.putLong('pa_tier_since', Date.now())
  player.tell(paTierLine(key, sw))
  return 1
}

// What Custom's switch screen shows: the switches to start from (Custom's own, or what the player's difficulty has),
// how long until they may change, and why not right now.
function paTierViewJson(player) {
  var key = paTierOf(player)
  var pd = player.persistentData
  var since = pd.getLong('pa_tier_since')
  var wait = 0
  if (!player.hasPermissions(2) && pd.getBoolean('pa_tier_picked') && since && Date.now() - since < PA_TIER_COOLDOWN_MS) {
    wait = Math.ceil((PA_TIER_COOLDOWN_MS - (Date.now() - since)) / 60000)
  }
  return { current: key, currentName: PA_TIER_NAMES[key], switches: key == 'custom' ? paCustomOf(player) : PA_TIER_SWITCHES[key],
           wait: wait, danger: paTierDanger(player) || '' }
}

// /tier custom: the switches on the player's game, or how to type them.
function paTierOpenCustom(ctx) {
  var player = ctx.source.player
  if (!player) return 0
  var shown = false
  try { shown = !!$PaTierView.send(player, JSON.stringify(paTierViewJson(player))) } catch (err) { console.error('Custom difficulty: ' + err) }
  if (!shown) player.tell(Text.gray('Custom: /tier custom <water> <temperature> <tougher> <injuries>, each true or false.'))
  return 1
}

ServerEvents.commandRegistry(event => {
  var Commands = event.commands
  var Arguments = event.arguments
  var root = Commands.literal('tier').executes(ctx => {
    var player = ctx.source.player
    if (!player) return 0
    var key = paTierOf(player)
    if (key == 'custom') player.tell(paTierLine(key, paCustomOf(player)))
    else player.tell(Text.gold('Difficulty: ').append(paTierName(key)).append('. ').append(Text.gray('Change it in the quest book.')))
    return 1
  })
  Object.keys(PA_TIERS).forEach(key => {
    if (key != 'custom') root = root.then(Commands.literal(key).executes(ctx => paTierCommand(ctx, key)))
  })
  root = root.then(Commands.literal('custom').executes(ctx => paTierOpenCustom(ctx))
    .then(Commands.argument('water', Arguments.BOOLEAN.create(event)).then(Commands.argument('temperature', Arguments.BOOLEAN.create(event))
      .then(Commands.argument('tougher', Arguments.BOOLEAN.create(event)).then(Commands.argument('injuries', Arguments.BOOLEAN.create(event))
        .executes(ctx => paTierCommand(ctx, 'custom', {
          thirst: !!Arguments.BOOLEAN.getResult(ctx, 'water'), temperature: !!Arguments.BOOLEAN.getResult(ctx, 'temperature'),
          tougher: !!Arguments.BOOLEAN.getResult(ctx, 'tougher'), injuries: !!Arguments.BOOLEAN.getResult(ctx, 'injuries')
        })))))))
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
