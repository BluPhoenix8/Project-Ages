// 0.8.0 (SevTech feel): the age-up moment. AStages shows the age's gold title (stages/mod_gates.js); this adds
// fireworks, a fanfare and one hint line. Particles, not a real rocket: a rocket's blast hurts people nearby.

var PA_AGE_UP_STAGES = global.AGES.map(a => a.stage)

AStageEvents.added(event => {
  var stage = String(event.stage)
  var player = event.player
  if (PA_AGE_UP_STAGES.indexOf(stage) < 0 || !player || player.isFake()) return
  var name = player.username
  var server = player.server
  server.runCommandSilent(`execute at ${name} run particle minecraft:firework ~ ~2 ~ 0.6 0.6 0.6 0.15 120 force`)
  server.runCommandSilent(`execute at ${name} run particle minecraft:totem_of_undying ~ ~1 ~ 0.5 1 0.5 0.4 60 force`)
  server.runCommandSilent(`execute at ${name} run playsound minecraft:entity.firework_rocket.large_blast player @a ~ ~ ~ 1 1`)
  server.runCommandSilent(`execute at ${name} run playsound minecraft:entity.firework_rocket.twinkle player @a ~ ~ ~ 1 1`)
  server.runCommandSilent(`execute at ${name} run playsound minecraft:ui.toast.challenge_complete player ${name} ~ ~ ~ 1 1`)
  player.tell(Text.gold('Look around, the world has changed.'))
})
