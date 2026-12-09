// 0.9.2: Thirst Was Taken's ideas in Tough As Nails, made better (a player suggested that mod; owner: "lets do your
// recommendations", then "add all of its features to what our current pack has ... just make it better"): drinks from
// the pack's other mods quench thirst, the harder to make the more; water boils clean on a lit campfire; caves and
// mountain peaks give clean water, swamps dirty. Project Ages: Core does the rest: filtered water from the Water
// Purifier, heat drying you out, drinking rain, and the water in every drink's tooltip (its package water).

// Drinks. Tough As Nails reads item tags: thirst/N_thirst_drinks (water out of 20, 2 = one drop on the bar),
// hydration/N_hydration_drinks (percent: how long before the bar starts dropping) and poison_chance/N (its Thirst
// effect: thirsty faster, and sick on Hard and Brutal). Its own: dirty water 1/10 (75%), milk bucket 2/30, water 3/40
// (25%), purified water 5/80, juices 6 to 10. Ours follow the owner's rule (2026-12-07): "the harder the drink is to
// make, with it making sense, the more water it should give you". Milk is milk; a tea you grow, dry and bag beats one
// stewed from a weed; beers by what's brewed in them; the End's drinks and a Nether Star Lager at the top. Every drink
// in the pack that isn't a potion, medicine or paint is here (/thirsttest checks), and its tooltip shows the water
// (Project Ages: Core, client.DrinkTooltips). [water, hydration %, sickness %]
const PA_DRINKS = {
  // Milk: from the animal, so little effort.
  'farmersdelight:milk_bottle': [2, 30],
  'productivebees:milk_bottle': [2, 30],
  'aether:skyroot_milk_bucket': [2, 30],
  'meadow:wooden_milk_bucket': [2, 30],
  'meadow:wooden_buffalo_milk_bucket': [2, 30],
  'meadow:wooden_goat_milk_bucket': [2, 30],
  'meadow:wooden_sheep_milk_bucket': [2, 30],
  'meadow:wooden_warped_milk_bucket': [2, 30],
  'doggytalents:soy_milk': [3, 30],               // dried soybeans in a bowl
  'meadow:wooden_grain_milk_bucket': [4, 40],     // wheat and water, cooked
  'minecolonies:large_milk_bottle': [4, 30],      // a large bottle: two bottles' worth
  'minecolonies:large_soy_milk_bottle': [5, 40],
  'meadow:wooden_amethyst_milk_bucket': [6, 50],  // milk, salt, water and an amethyst cluster
  // Water: two bottles' worth, unboiled.
  'minecolonies:large_water_bottle': [6, 40, 25],
  // Juices, cider, cocoa, broth: a few ingredients, a crafting grid or a cooking pot.
  'farmersdelight:melon_juice': [6, 50],          // crafted (Tough As Nails' own needs purified water: 7)
  'farmersdelight:apple_cider': [7, 60],
  'farmersdelight:hot_cocoa': [7, 50],
  'farmersdelight:bone_broth': [6, 50],           // five ingredients, little of it water
  // Teas: a herb stewed in water...
  'farm_and_charm:nettle_tea': [6, 60],
  'farm_and_charm:ribwort_tea': [6, 60],
  'farm_and_charm:strawberry_tea': [6, 60],
  'farm_and_charm:nettle_tea_cup': [6, 60],
  'farm_and_charm:ribwort_tea_cup': [6, 60],
  'farm_and_charm:strawberry_tea_cup': [6, 60],
  'kaleidoscope_cookery:barley_tea': [7, 60],
  'kaleidoscope_cookery:flower_tea': [7, 60],
  // ...tea grown, dried and bagged, brewed in a teapot...
  'kaleidoscope_cookery:tieguanyin': [8, 70],
  'kaleidoscope_cookery:biluochun': [8, 70],
  'kaleidoscope_cookery:sakura_fubuki': [8, 70],
  'kaleidoscope_cookery:butter_tea': [8, 60],
  'kaleidoscope_cookery:clay_pot_milk_tea': [9, 70],
  'kaleidoscope_cookery:oolong': [10, 80],        // its leaves come late (Age V)
  'kaleidoscope_cookery:mystery_tea': [3, 20],    // a brew gone wrong
  'minecolonies:mint_tea': [8, 70],               // a large bottle, mint and honey
  'create:builders_tea': [9, 80],                 // mixed in a heated basin
  // Beers: malt and hops brewed for days, and what's brewed in them.
  'alcocraftplus:kvass': [5, 40],                 // bread, apples, honey: no hops
  'doggytalents:sake': [5, 40],
  'alcocraftplus:night_rauch': [6, 40],
  'alcocraftplus:magnet_pilsner': [6, 40],
  'alcocraftplus:leprechaun_cider': [7, 50],
  'alcocraftplus:ice_beer': [7, 60],
  'alcocraftplus:sun_pale_ale': [7, 50],
  'alcocraftplus:digger_bitter': [8, 50],         // a diamond
  'alcocraftplus:nether_porter': [8, 50],         // blaze powder
  'alcocraftplus:drowned_ale': [8, 60],           // from an ocean monument
  'alcocraftplus:chorus_ale': [9, 60],            // from the End
  'alcocraftplus:wither_stout': [11, 70],         // a wither skeleton skull
  'alcocraftplus:nether_star_lager': [14, 100],   // a Nether Star
  // The End's drinks.
  'ends_delight:chorus_fruit_wine': [9, 50],
  'ends_delight:chorus_flower_tea': [10, 80],
  'ends_delight:chorus_fruit_milk_tea': [10, 70],
  'ends_delight:bubble_tea': [11, 80],
  'ends_delight:dragon_breath_soda': [12, 80],
  'ends_delight:dragon_breath_and_chorus_soup': [12, 70]
}

ServerEvents.tags('item', event => {
  Object.keys(PA_DRINKS).forEach(id => {
    var d = PA_DRINKS[id]
    event.add(`toughasnails:thirst/${d[0]}_thirst_drinks`, id)
    event.add(`toughasnails:hydration/${d[1]}_hydration_drinks`, id)
    if (d[2]) event.add(`toughasnails:poison_chance/${d[2]}_poison_chance_drinks`, id)
  })
})

// Where water comes from (from Thirst Was Taken, which goes by depth): a bottle or canteen filled in a cave (lush
// caves, dripstone caves, the deep dark, other mods' caves) or on a mountain peak comes out purified, and any mod's
// swamp gives dirty water like Tough As Nails' own swamps and mushroom fields.
ServerEvents.tags('worldgen/biome', event => {
  event.add('toughasnails:purified_water_biomes', ['#c:is_cave', '#c:is_mountain/peak'])
  event.add('toughasnails:dirty_water_biomes', ['#c:is_swamp', '#c:is_mushroom'])
})

// Boiling: river and lake water (a water or dirty water bottle or canteen) comes off a lit campfire as purified water
// after 20 seconds; bottles boil in a furnace too (10 s). Canteens use Project Ages: Core's boiling recipe, which keeps
// the drinks left, enchantments and name (a plain recipe would hand back a full canteen). A Farmer's Delight stove
// boils them as well.
const PA_CANTEENS = ['leather', 'copper', 'iron', 'gold', 'diamond', 'netherite']
ServerEvents.recipes(event => {
  const water = { type: 'neoforge:components', items: 'minecraft:potion', components: { 'minecraft:potion_contents': { potion: 'minecraft:water' } } }
  const bottles = { water: water, dirty_water: { item: 'toughasnails:dirty_water_bottle' } }
  Object.keys(bottles).forEach(k => {
    event.custom({ type: 'minecraft:campfire_cooking', category: 'misc', ingredient: bottles[k],
      result: { id: 'toughasnails:purified_water_bottle' }, experience: 0, cookingtime: 400 }).id(`projectages:boiling/${k}_bottle`)
    event.custom({ type: 'minecraft:smelting', category: 'misc', ingredient: bottles[k],
      result: { id: 'toughasnails:purified_water_bottle' }, experience: 0, cookingtime: 200 }).id(`projectages:boiling/${k}_bottle_furnace`)
  })
  PA_CANTEENS.forEach(m => {
    event.custom({ type: 'projectages_core:boiling', category: 'misc',
      ingredient: [{ item: `toughasnails:${m}_water_canteen` }, { item: `toughasnails:${m}_dirty_water_canteen` }],
      result: { id: `toughasnails:${m}_purified_water_canteen` }, experience: 0, cookingtime: 400 }).id(`projectages:boiling/${m}_canteen`)
  })
})

const $PaBoilComponents = Java.loadClass('net.minecraft.core.component.DataComponents')
const $PaBoilPotions = Java.loadClass('net.minecraft.world.item.alchemy.Potions')
const $PaBoilCampfire = Java.loadClass('net.minecraft.world.level.block.CampfireBlock')

// True for water that boils clean: a water bottle, a dirty water bottle, or a water or dirty water canteen.
const paBoilsClean = stack => {
  var id = String(stack.id)
  if (id == 'toughasnails:dirty_water_bottle') return true
  if (id == 'minecraft:potion') {
    var contents = stack.get($PaBoilComponents.POTION_CONTENTS)
    return contents != null && contents.is($PaBoilPotions.WATER)
  }
  return /^toughasnails:[a-z]+_(dirty_)?water_canteen$/.test(id)
}

// Water put on a campfire: the action bar says what happens, and the Staying Alive quest "Boil Water" (stage
// first_boil) is done. The campfire itself takes it (its recipes above).
BlockEvents.rightClicked(event => {
  var player = event.player
  if (!event.block.hasTag('minecraft:campfires') || player.isShiftKeyDown() || !paBoilsClean(event.item)) return
  var fire = event.block.entity
  if (!fire) return
  var items = fire.getItems()
  var free = false
  for (var i = 0; i < items.size(); i++) if (items.get(i).isEmpty()) free = true
  if (!free) return
  if (!event.block.blockState.getValue($PaBoilCampfire.LIT)) {
    player.setStatusMessage(Text.gray('Light the campfire to boil it'))
    return
  }
  player.setStatusMessage(Text.gray('Boiling: clean water in 20 seconds'))
  if (!player.stages.has('first_boil')) player.stages.add('first_boil')
})
