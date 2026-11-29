// Lag (owner, 0.8.0 test 1: "it feels like it's lagging slightly"; brought to 0.7.4): Incendium, the Nether mod, runs
// datapack clocks that scan every mob, item, arrow and item frame in every world up to 20 times a second. On the Test
// Server with one player on that was about a quarter of every tick (thread samples, 2026-11-10), in a world where nobody
// had been to the Nether yet. Everything Incendium adds lives in the Nether (its mobs, castles and loot, and the weapons
// found there), so until a player of this world has been to the Nether its clocks are paused. They start the moment the
// first player arrives there (or logs in having been there before), and from then on run as Incendium made them.

const PA_INCENDIUM_CLOCKS = ['main', '2t', '1s', '7s'] // its 1-minute clock only resets an advancement: left alone
const PA_NETHER_SEEN = 'pa_nether_seen'
var paIncendiumPausedLogged = false

function paSomeoneInNether(server) {
  var seen = false
  server.players.forEach(p => {
    if (seen) return
    if (String(p.level.dimension) == 'minecraft:the_nether') seen = true
    else try { seen = !!p.isAdvancementDone('minecraft:story/enter_the_nether') } catch (err) { }
  })
  return seen
}

// One check (every second; the self-test calls it too): starts Incendium's clocks once the Nether has been seen,
// otherwise takes them off the schedule (Incendium's load puts them back at every start and /reload).
function paIncendiumIdle(server) {
  if (server.persistentData.getBoolean(PA_NETHER_SEEN)) return 'running'
  if (paSomeoneInNether(server)) {
    server.persistentData.putBoolean(PA_NETHER_SEEN, true)
    // Each clock schedules its own next run, so starting it once keeps it going.
    PA_INCENDIUM_CLOCKS.forEach(c => server.runCommandSilent(`function incendium:clocks/${c}`))
    console.info('Incendium: someone has been to the Nether, its clocks run from now on')
    return 'started'
  }
  var queue = server.getWorldData().overworldData().getScheduledEvents()
  var removed = 0
  PA_INCENDIUM_CLOCKS.forEach(c => { removed += queue.remove(`incendium:clocks/${c}`) })
  if (removed > 0 && !paIncendiumPausedLogged) {
    paIncendiumPausedLogged = true
    console.info(`Incendium: paused until someone has been to the Nether (${removed} clocks taken off the schedule)`)
  }
  return 'paused'
}

ServerEvents.tick(event => {
  if (event.server.getTickCount() % 20 == 7) paIncendiumIdle(event.server)
})
