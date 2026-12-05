// 0.8.0 (SevTech feel): fire. Campfires are placed unlit (Project Ages: Core). Light one with fire sticks (two
// sticks in any grid make one): one in each hand, hold right-click on the campfire for 3 seconds. It never fails;
// each light wears both sticks a little. (Item callbacks live in a startup script: they run in the item itself.)

const $PaFireHand = Java.loadClass('net.minecraft.world.InteractionHand')
const $PaFireCampfire = Java.loadClass('net.minecraft.world.level.block.CampfireBlock')
// 0.9.0: fire sticks light the Fiber Torch too (Project Ages: Core; it burns out after 20 minutes).
const $PaFireTorch = Java.loadClass('net.cobaltforge.projectages.core.torch.FibreTorch')

global.paFireHint = player => player.setStatusMessage(Text.gray('One in each hand, aim at a campfire or torch'))

// True if the player holds a fire stick in each hand.
global.paFireSticksInBothHands = player =>
  player.mainHandItem.id == 'kubejs:fire_stick' && player.offHandItem.id == 'kubejs:fire_stick'

// The unlit campfire or Fiber Torch the player is aiming at, or null.
global.paFireTarget = player => {
  var hit = player.pick(5.0, 1.0, false) // 1.0: where the player looks now, not a tick ago
  if (String(hit.getType()) != 'BLOCK') return null
  var pos = hit.getBlockPos()
  var state = player.level.getBlockState(pos)
  return $PaFireCampfire.canLight(state) || $PaFireTorch.canLight(state) ? pos : null
}

// Lights the campfire the player is aiming at (after three seconds of rubbing).
global.paFireSticksLight = player => {
  var pos = global.paFireTarget(player)
  if (!pos || !global.paFireSticksInBothHands(player)) return global.paFireHint(player)
  var level = player.level
  if ($PaFireTorch.isFibreTorch(level.getBlockState(pos))) {
    $PaFireTorch.light(level, pos)
    if (!player.stages.has('first_torch')) player.stages.add('first_torch') // the Stone Age quest "Fiber Torch"
  } else {
    level.setBlock(pos, level.getBlockState(pos).cycle($PaFireCampfire.LIT), 11) // unlit -> lit (canLight checked it)
    if (!player.stages.has('first_fire')) player.stages.add('first_fire') // the Stone Age quest "Fire Pit"
  }
  player.damageHeldItem($PaFireHand.MAIN_HAND, 1)
  player.damageHeldItem($PaFireHand.OFF_HAND, 1)
  player.server.runCommandSilent(`playsound minecraft:item.firecharge.use block @a ${pos.x} ${pos.y} ${pos.z} 1 1`)
  player.server.runCommandSilent(`particle minecraft:flame ${pos.x + 0.5} ${pos.y + 0.4} ${pos.z + 0.5} 0.2 0.1 0.2 0.02 12`)
}

StartupEvents.registry('item', event => {
  event.create('fire_stick')
    .displayName('Fire Stick')
    .maxDamage(8)
    .useAnimation('bow')
    .useDuration((stack, entity) => 60)
    .use((level, player, hand) => {
      if (hand == $PaFireHand.MAIN_HAND && global.paFireSticksInBothHands(player)) return true
      if (!level.isClientSide()) global.paFireHint(player)
      return false
    })
    .finishUsing((stack, level, entity) => {
      if (!level.isClientSide() && entity.isPlayer()) global.paFireSticksLight(entity)
      return stack
    })
})
