// SevTech's rule (0.8.0, owner): a locked item ("Unfamiliar Item") may be carried in the inventory and kept
// in chests, but not held or worn. Twice a second, a locked item in a player's hand (the selected hotbar slot
// or the off hand) or armour slots is dropped. AStages drops worn ones too, but it tracks "which slot changed"
// in one place shared by everyone, so with several players online it can miss one; this catches those.
// (Creative and spectator players are left alone.) Until 0.7.0 the whole inventory was cleared every 2 s.

const $PaLockManager = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')
const $PaLockHolder = Java.loadClass('com.alessandro.astages.api.holder.AHolder')
const $PaLockEmpty = Java.loadClass('net.minecraft.world.item.ItemStack').EMPTY

// The slots a locked item may not sit in: the selected hotbar slot, the four armour slots and the off hand.
function paHeldSlots(inv) {
  return [inv.selected, 36, 37, 38, 39, 40]
}

// Drops every locked item held or worn; returns how many stacks went.
function paDropUnfamiliar(player) {
  var holder = $PaLockHolder.serverAndPlayer(player)
  var inv = player.getInventory()
  var dropped = 0
  paHeldSlots(inv).forEach(i => {
    var stack = inv.getItem(i)
    if (stack.isEmpty() || !$PaLockManager.ITEM_INSTANCE.getRestriction(holder, stack)) return
    inv.setItem(i, $PaLockEmpty)
    player.drop(stack, false)
    dropped++
  })
  if (dropped) player.setStatusMessage(Text.red("You don't know how to use that yet."))
  return dropped
}

PlayerEvents.tick(event => {
  var player = event.player
  if (player.tickCount % 10 != 0 || player.isCreative() || player.isSpectator()) return
  paDropUnfamiliar(player)
})
