// 0.8.0 (SevTech feel): campfires are placed unlit; light them with fire sticks (startup_scripts/age0_fire.js)
// or anything else that lights a campfire (flint and steel, a fire charge).

const $PaFirePlaced = Java.loadClass('net.minecraft.world.level.block.CampfireBlock')

// (cycle() flips the lit flag: Rhino can't hand setValue a true/false.)
BlockEvents.placed(event => {
  var block = event.block
  if (!block.hasTag('minecraft:campfires')) return
  var state = block.blockState
  if (state.getValue($PaFirePlaced.LIT)) event.level.setBlock(block.pos, state.cycle($PaFirePlaced.LIT), 3)
})

// Smoke where the sticks are rubbing.
PlayerEvents.tick(event => {
  var player = event.player
  if (!player.isUsingItem() || player.tickCount % 5 != 0 || player.useItem.id != 'kubejs:fire_stick') return
  var pos = global.paFireTarget(player)
  if (pos) event.server.runCommandSilent(`particle minecraft:smoke ${pos.x + 0.5} ${pos.y + 0.3} ${pos.z + 0.5} 0.15 0.05 0.15 0.01 4`)
})
