// FTB Quests only checks "have this item" quests when the inventory changes, in one pass.
// A quest that unlocks while you already carry its items (chained quests, items picked up
// early, a /pa kit) would wait until the next pickup. Re-check every few seconds instead.

const $QuestInventoryListener = Java.loadClass('dev.ftb.mods.ftbquests.util.FTBQuestsInventoryListener')
const $EmptyStack = Java.loadClass('net.minecraft.world.item.ItemStack').EMPTY

const QUEST_RECHECK_TICKS = 100

PlayerEvents.tick(event => {
  const player = event.player
  if (player.tickCount % QUEST_RECHECK_TICKS != 0) return
  $QuestInventoryListener.detect(player, $EmptyStack, 0)
})

// Wings (In the Saddle, 0.9.3): the amethyst horse armor is one item for every upgrade, and only the one with the
// Shining Amethyst upgrade flies (owner, 2026-12-28). A quest can't ask for "has this upgrade", so this ticks it.
const SHINING_ARMOR = 'swem:horse_armor_amethyst_standard'
const SHINING_ADVANCEMENT = 'projectages:quest/shining_armor'
const $ArmorUpgrades = Platform.isLoaded('swem') ? Java.loadClass('com.alaharranhonor.swemcommon.item.tack.ArmorUpgrades') : null
const $HorseArmorTier = Platform.isLoaded('swem') ? Java.loadClass('com.alaharranhonor.swemcommon.item.tack.HorseArmorTier') : null

function paShiningArmor(player, stack) {
  if (!$ArmorUpgrades || stack.id != SHINING_ARMOR || player.isAdvancementDone(SHINING_ADVANCEMENT)) return
  if ($ArmorUpgrades.has(stack, $HorseArmorTier.SHINING_AMETHYST)) player.unlockAdvancement(SHINING_ADVANCEMENT)
}

PlayerEvents.inventoryChanged(SHINING_ARMOR, event => paShiningArmor(event.player, event.item))
