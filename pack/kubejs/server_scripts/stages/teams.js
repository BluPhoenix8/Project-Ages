// Teams (Waxiss, 2026-12-03: "share age progression within a team... making sure it stays in sync after a
// reconnect"). Friends in an FTB Teams party already share the quest book, and each gate quest's reward gives the
// new age to every member, offline ones too. AStages keeps each player's stages in their own file, so a reconnect
// can't lose an age, and Core skips members who already have the age, so the age-up shows once.
// This file is what lets the rest count for the whole team:
// - the five bronze tools (age1.js) and the space base parts (age7.js), kept on the server by player, so a
//   teammate's count is there while they're offline, and comes with a player who joins a team later;
// - the first Mechanical Press (age_links.js): once anyone on the team has built it, everyone can make more;
// - a teammate who was away when the team reached an age hears about it when they log in (age_up.js).

var $PaTeamsApi = Java.loadClass('dev.ftb.mods.ftbteams.api.FTBTeamsAPI')
var $PaTeamHolder = Java.loadClass('com.alessandro.astages.api.holder.AHolder')
var $PaTeamStageUtils = Java.loadClass('com.alessandro.astages.api.util.AStagesUtils')
var $PaTeamUUID = Java.loadClass('java.util.UUID')

// The player's FTB team (a one-person team when they're not in a party), or null.
function paTeamOf(player) {
  try { return $PaTeamsApi.api().getManager().getTeamForPlayer(player).orElse(null) } catch (err) { return null }
}

// UUIDs (as strings) of everyone on the player's team, the player first.
function paTeamUuids(player) {
  var out = [String(player.uuid)]
  var team = paTeamOf(player)
  if (team) team.getMembers().forEach(u => { var s = String(u); if (out.indexOf(s) < 0) out.push(s) })
  return out
}

// In a party with at least one friend.
function paInParty(player) {
  var team = paTeamOf(player)
  return !!team && team.isPartyTeam() && team.getMembers().size() > 1
}

// AStages stages by UUID: these work for players who are offline.
function paUuidHasStage(uuid, stage) {
  return $PaTeamStageUtils.hasStage($PaTeamHolder.player($PaTeamUUID.fromString(uuid)), stage)
}

function paUuidAddStage(uuid, stage) {
  $PaTeamStageUtils.addStage($PaTeamHolder.player($PaTeamUUID.fromString(uuid)), stage, false, false, false)
}

// Lists kept on the server by player: server.persistentData[key][uuid] = 'a,b,c'.
function paDoneList(server, key, uuid) {
  var s = String(server.persistentData.getCompound(key).getString(uuid))
  return s ? s.split(',').filter(x => x) : []
}

// Adds one thing to the player's list; false when it was there already.
function paMarkDone(server, key, uuid, thing) {
  var list = paDoneList(server, key, uuid)
  if (list.indexOf(thing) >= 0) return false
  list.push(thing)
  var pd = server.persistentData
  var all = pd.getCompound(key)
  all.putString(uuid, list.join(','))
  pd.put(key, all)
  return true
}

// Empties the player's list (the tester's /pa age starts a player over).
function paForgetDone(server, key, uuid) {
  var pd = server.persistentData
  var all = pd.getCompound(key)
  if (!all.contains(uuid)) return
  all.remove(uuid)
  pd.put(key, all)
}

// Everything on these players' lists together.
function paTeamDone(server, key, uuids) {
  var out = []
  uuids.forEach(u => paDoneList(server, key, u).forEach(x => { if (out.indexOf(x) < 0) out.push(x) }))
  return out
}

// What a team shares, caught up at login and every 5 seconds (a friend can join a team mid-game).
function paTeamCatchUp(player) {
  if (!player || player.isFake()) return
  paBronzeTeamCheck(player)     // age1.js
  paFirstPressTeamCheck(player) // age_links.js
}

PlayerEvents.loggedIn(event => {
  try { paTeamCatchUp(event.player) } catch (err) { console.error('Team catch-up: ' + err) }
})

PlayerEvents.tick(event => {
  if (event.player.tickCount % 100 != 50) return
  try { paTeamCatchUp(event.player) } catch (err) { }
})
