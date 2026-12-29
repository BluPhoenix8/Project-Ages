// Chest loot by the opener's age (0.7.4; the same rule as 0.8.0). The owner's reports from live 0.7.3: coal from a
// chest at Age I, a bucket in Age I and a Stone Age friend's stone tools, all out of village chests. Lootr rolls every
// chest for the player who opens it (THIS_ENTITY; a plain chest passes its opener too), so:
// - anything the opener can't use yet becomes something useful from their own age (before, it came out of the chest
//   and was thrown out of their inventory straight away);
// - Apotheosis' bonus-stat gear stays out until the opener reaches Age VI, Apotheosis' own age (owner's pick,
//   2026-11-23). Apotheosis adds a piece to about a third of all chests and turns some plain gear into it.
// What waits for which age is in startup_scripts/01_progression.js (LATE_ITEMS, "Found too early").
const $PaLootLocks = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')
const $PaLootHolder = Java.loadClass('com.alessandro.astages.api.holder.AHolder')
const $PaLootParams = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParams')
const $PaLootRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
const $PaLootRL = Java.loadClass('net.minecraft.resources.ResourceLocation')

var PA_LOOT_AFFIXES = $PaLootRegistries.DATA_COMPONENT_TYPE.get($PaLootRL.parse('apotheosis:affixes'))
var PA_LOOT_AFFIX_AGE = 6

// The opener's age: 0 for the Stone Age, 1 to 7 after.
function paLootAge(player) {
  var age = 0
  global.AGES.forEach((a, i) => { if (AStages.playerHasStage(player, a.stage)) age = i + 1 })
  return age
}

// What a locked item in a chest turns into: something useful from the opener's own age. The first pool that has an
// item the opener may carry wins, from their age down.
var PA_LOOT_SWAPS = [
  ['minecraft:flint', 'minecraft:stick', 'kubejs:plant_fibre', 'minecraft:bone', 'minecraft:leather', 'minecraft:bread',
    'minecraft:apple', 'minecraft:cooked_beef', 'minecraft:clay_ball', 'minecraft:string'],
  ['minecraft:copper_ingot', 'mekanism:ingot_tin', 'mekanism:nugget_bronze', 'minecraft:brick', 'minecraft:charcoal',
    'minecraft:leather', 'minecraft:cooked_porkchop', 'minecraft:clay_ball'],
  ['minecraft:iron_ingot', 'minecraft:gold_nugget', 'minecraft:coal', 'minecraft:redstone', 'minecraft:lapis_lazuli',
    'minecraft:book', 'minecraft:iron_nugget']
]
function paLootSwap(holder, age, stack) {
  for (var a = Math.min(age, PA_LOOT_SWAPS.length - 1); a >= 0; a--) {
    var pool = PA_LOOT_SWAPS[a]
    for (var tries = 0; tries < 4; tries++) {
      var swap = Item.of(pool[Math.floor(Math.random() * pool.length)])
      if (swap.isEmpty() || $PaLootLocks.ITEM_INSTANCE.getRestriction(holder, swap)) continue
      swap.setCount(Math.max(1, Math.min(stack.getCount(), swap.getMaxStackSize())))
      return swap
    }
  }
  return Item.empty
}

// 0.9.3: the same rule for every other way loot reaches a player: brushing suspicious sand and gravel, fishing, trial
// chamber vaults, a cat's or a village's gifts, piglin bartering, and mods' own loot (Alexsmobs' transmutation table).
// Before, a trial vault gave diamonds and iron gear in the Stone Age. Mob drops and block drops are Core's
// (MobDropAges, PlantDropAges), and quest and command rewards are left alone.
// Who gets the loot: the player in the loot (brushing, vaults), the fisher, a cat's owner, else the nearest player.
function paLootPlayer(ctx) {
  var e = ctx.getParamOrNull($PaLootParams.THIS_ENTITY)
  if (e && e.isPlayer()) return e
  try { if (e && e.getPlayerOwner && e.getPlayerOwner()) return e.getPlayerOwner() } catch (x) { }
  try { if (e && e.getOwner && e.getOwner() && e.getOwner().isPlayer()) return e.getOwner() } catch (x) { }
  var o = ctx.getParamOrNull($PaLootParams.ORIGIN)
  if (!o) return null
  var p = ctx.getLevel().getNearestPlayer(o.x(), o.y(), o.z(), 16.0, false)
  return p ? p : null
}

// Blocks whose drops are a grab bag rather than the block itself (Critters and Companions' silk cocoon dropped iron
// nuggets, coal and ender pearls at Age I). Ores and plants are Core's.
var PA_LOOT_GRAB_BAG_BLOCKS = ['crittersandcompanions:blocks/silk_cocoon']

LootJS.modifiers(event => {
  paLootByAge(event.addTableModifier(LootType.CHEST, LootType.ARCHAEOLOGY, LootType.FISHING, LootType.VAULT,
    LootType.GIFT, LootType.PIGLIN_BARTER, LootType.BLOCK_USE, LootType.UNKNOWN, LootType.GENERIC))
  PA_LOOT_GRAB_BAG_BLOCKS.forEach(t => paLootByAge(event.addTableModifier(t)))
})

function paLootByAge(modifier) {
  modifier.customAction((ctx, loot) => {
    var player = paLootPlayer(ctx)
    if (!player || !player.isPlayer()) return
    var holder = $PaLootHolder.serverAndPlayer(player)
    var age = paLootAge(player)
    loot.modifyItems(stack => {
      if (stack.isEmpty()) return stack
      if (age < PA_LOOT_AFFIX_AGE && PA_LOOT_AFFIXES && stack.has(PA_LOOT_AFFIXES)) return Item.empty
      if (!$PaLootLocks.ITEM_INSTANCE.getRestriction(holder, stack)) return stack
      return paLootSwap(holder, age, stack)
    })
  })
}
