// 0.8.0 (SevTech feel): the age-up moment. AStages shows the age's gold title (stages/mod_gates.js); this adds
// fireworks, a fanfare and one hint line. Particles, not a real rocket: a rocket's blast hurts people nearby.

var PA_AGE_UP_STAGES = global.AGES.map(a => a.stage)
// When each player last had the fanfare (server tick): a friend who joins a team gets several ages at once.
var paAgeUpLastTick = {}

function paAgeFanfare(player) {
  var name = player.username
  var server = player.server
  server.runCommandSilent(`execute at ${name} run particle minecraft:firework ~ ~2 ~ 0.6 0.6 0.6 0.15 120 force`)
  server.runCommandSilent(`execute at ${name} run particle minecraft:totem_of_undying ~ ~1 ~ 0.5 1 0.5 0.4 60 force`)
  server.runCommandSilent(`execute at ${name} run playsound minecraft:entity.firework_rocket.large_blast player @a ~ ~ ~ 1 1`)
  server.runCommandSilent(`execute at ${name} run playsound minecraft:entity.firework_rocket.twinkle player @a ~ ~ ~ 1 1`)
  server.runCommandSilent(`execute at ${name} run playsound minecraft:ui.toast.challenge_complete player ${name} ~ ~ ~ 1 1`)
}

// Everyone else hears about it (owner, 0.9.0 test 7: "No announcement when someone goes up in age. No announcement
// to other players."). One chat line a second after the age-up: a jump of several ages, or a whole team at once,
// makes one line with the highest age. Whoever aged up sees their title instead of the line.
var paAgeNewsPending = {}

function paAgeNews(player) {
  var team = paInParty(player) ? paTeamOf(player) : null
  var key = team ? 'team:' + String(team.getId()) : 'player:' + String(player.uuid)
  var name = String(player.username)
  var pending = paAgeNewsPending[key]
  if (pending) {
    if (pending.names.indexOf(name) < 0) pending.names.push(name)
    return
  }
  pending = paAgeNewsPending[key] = { names: [name], team: !!team }
  var server = player.server
  server.scheduleInTicks(20, () => {
    delete paAgeNewsPending[key]
    var first = server.getPlayerList().getPlayerByName(pending.names[0])
    if (!first) return
    var age = paAgeHighest(first)
    if (!age) return
    var who = pending.team ? `${pending.names[0]}'s team` : pending.names[0]
    var line = Text.gold(`${who} reached ${global.AGES[age - 1].title}!`)
    server.getPlayerList().getPlayers().forEach(p => {
      if (pending.names.indexOf(String(p.username)) < 0) p.tell(line)
    })
  })
}

AStageEvents.added(event => {
  var stage = String(event.stage)
  var player = event.player
  if (PA_AGE_UP_STAGES.indexOf(stage) < 0 || !player || player.isFake()) return
  paAgeNews(player)
  player.persistentData.putInt('pa_age_seen', paAgeHighest(player))
  var now = player.server.tickCount
  var last = paAgeUpLastTick[player.username]
  paAgeUpLastTick[player.username] = now
  if (last != null && now - last >= 0 && now - last < 60) return // one fanfare for several ages at once
  paAgeFanfare(player)
  player.tell(Text.gold('Look around, the world has changed.'))
  // Age I's first new thing (owner, 0.9.0 test 1: "When do we know we can craft a crafting table?").
  if (stage == 'age_1') player.tell(Text.gold('Four planks now make a crafting table.'))
})

// The player's highest age (1-7), 0 in the Stone Age.
function paAgeHighest(player) {
  var best = 0
  global.AGES.forEach((a, i) => { if (AStages.playerHasStage(player, a.stage)) best = i + 1 })
  return best
}

// Teams (teams.js): a teammate who was offline when their team reached an age gets it without a title or
// fireworks (nothing shows to a player who isn't there). This returns the age to announce at login, or 0, and
// remembers the player's age. Players never checked before (everyone, the first time after 0.9.0) are set quietly.
function paAgeAwayNews(player) {
  var pd = player.persistentData
  var best = paAgeHighest(player)
  var known = pd.contains('pa_age_seen')
  var seen = pd.getInt('pa_age_seen')
  pd.putInt('pa_age_seen', best)
  return known && best > seen ? best : 0
}

PlayerEvents.loggedIn(event => {
  var player = event.player
  if (!player || player.isFake()) return
  var name = player.username
  var server = player.server
  // A few seconds in, so the title shows once the world has loaded.
  server.scheduleInTicks(100, () => {
    var p = server.getPlayerList().getPlayerByName(name)
    if (!p) return
    var age = paAgeAwayNews(p)
    if (!age) return
    var a = global.AGES[age - 1]
    server.runCommandSilent(`title ${name} subtitle {"text":"${a.subtitle}","color":"gray"}`)
    server.runCommandSilent(`title ${name} title {"text":"${a.title}","color":"gold"}`)
    paAgeFanfare(p)
    var short = a.title.split(':')[0]
    p.tell(Text.gold(paInParty(p) ? `Your team reached ${short} while you were away.` : `Welcome to ${short}.`))
  })
})
