// Age 0: Stone Age.
// No crafting table (0.8.0, SevTech feel): the 2x2 grid makes the flint tools, plant string, the chopping block and
// the crafting stump; everything else is made on the stump (age0_stump.js). No smelting.
// Gate to Age 1: the Bloomery, built on the stump from kiln-fired bricks (the Stone Age's last quest, gen_quests.py).
//
// Chain (0.4.1, RLCraft-style): dig gravel -> flint (no gravel-on-stone knapping since 0.4.41, owner);
//        knap flint on stone -> flint shards; 2 shards -> flint blade;
//        blade + stick -> flint knife;
//        grass cut with the knife -> plant fibre -> plant string;
//        leaves/saplings -> sticks; shard + string + stick -> flint hatchet;
//        hatchet chops logs; logs split on a chopping block -> planks (no planks in the
//        inventory grid until Age 1). 0.8.0: then the stump, fire, bones, clay and the kiln (age0_stump.js).

const AGE_1 = 'age_1'
const $PaHand = Java.loadClass('net.minecraft.world.InteractionHand')
const $PaTag = Java.loadClass('net.minecraft.nbt.CompoundTag')

ServerEvents.recipes(event => {
  // Plank recipes for every wood type (modded woods included) move to the "paplanks"
  // namespace, which AStages locks until Age 1 (stages/mod_gates.js). From Age 1 one log
  // makes two planks; in the Stone Age planks only come from the chopping block (four per log).
  const plankRecipes = []
  event.forEachRecipe({ type: 'minecraft:crafting_shapeless', output: '#minecraft:planks' }, recipe => {
    const ingredients = recipe.getOriginalRecipeIngredients()
    const result = recipe.getOriginalRecipeResult()
    if (ingredients.size() === 1 && result.count > 1) {
      plankRecipes.push({ id: recipe.getId(), item: result.id, ingredient: ingredients.get(0) })
    }
  })
  plankRecipes.forEach((p, n) => {
    event.remove({ id: p.id })
    event.shapeless(Item.of(p.item, 2), [p.ingredient]).id(`paplanks:${p.item.replace(':', '/')}_${n}`)
  })

  // Flint tools are made from knapped shards.
  event.shaped('kubejs:flint_knife', ['B', 'S'], {
    B: 'kubejs:flint_blade',
    S: 'minecraft:stick'
  }).id('kubejs:age0/flint_knife')
  event.shaped('kubejs:flint_blade', ['F', 'F'], {
    F: 'kubejs:flint_shard'
  }).id('kubejs:age0/flint_blade')
  // Two logs and a hatchet stroke make the chopping block.
  event.shapeless('kubejs:chopping_block', ['2x #minecraft:logs', 'kubejs:flint_hatchet'])
    .damageIngredient('kubejs:flint_hatchet', 3)
    .id('kubejs:age0/chopping_block')
  // Crafting tables come from four planks, from Age I (the "patable" namespace, stages/mod_gates.js).
  event.remove({ output: 'minecraft:crafting_table' })
  event.shaped('minecraft:crafting_table', ['PP', 'PP'], {
    P: '#minecraft:planks'
  }).id('patable:crafting_table')


  event.shapeless('kubejs:plant_string', ['3x kubejs:plant_fibre']).id('kubejs:age0/plant_string')
  // Fire sticks: two sticks in any grid, the inventory's too (SevTech's recipe; owner, 0.8.0 test 1). Hold one in
  // each hand to light a campfire (startup_scripts/age0_fire.js).
  event.shapeless('kubejs:fire_stick', ['2x minecraft:stick']).id('kubejs:age0/fire_stick')
  // 0.9.0: the Fiber Torch (Project Ages: Core), plant fibre on a stick, two at a time. Placed unlit; fire sticks light
  // it; it burns out after 20 minutes (light 10, a torch's 14).
  event.shaped('2x projectages_core:fibre_torch', ['F', 'S'], {
    F: 'kubejs:plant_fibre',
    S: 'minecraft:stick'
  }).id('kubejs:age0/fibre_torch')

  event.shaped('kubejs:flint_hatchet', [
    'FT',
    ' S'
  ], {
    F: 'kubejs:flint_shard',
    T: 'kubejs:plant_string',
    S: 'minecraft:stick'
  }).id('kubejs:age0/flint_hatchet')

  // In the Stone Age the 2x2 grid only makes what's above, fire sticks included (owner's pick, 0.8.0: the stump
  // does the rest).
  // Sticks from planks, wooden buttons and pressure plates move to the "pahand" namespace, locked until Age I
  // (stages/mod_gates.js); the stump makes sticks from planks (age0_stump.js).
  const handRecipes = []
  ;['minecraft:stick', '#minecraft:wooden_buttons', '#minecraft:wooden_pressure_plates'].forEach(out => {
    event.forEachRecipe({ type: 'minecraft:crafting_shaped', output: out }, r => handRecipes.push(r))
    event.forEachRecipe({ type: 'minecraft:crafting_shapeless', output: out }, r => handRecipes.push(r))
  })
  handRecipes.forEach(r => {
    const id = String(r.getId())
    if (id.indexOf('pahand:') == 0) return
    event.custom(r.json).id(`pahand:${id.replace(':', '/')}`)
    event.remove({ id: id })
  })
})

LootJS.modifiers(event => {
  // Plant fibre: only from grass and ferns cut with the flint knife (that's what the knife
  // is for). Leaves give sticks, not fibre.
  event.addBlockModifier(['minecraft:short_grass', 'minecraft:tall_grass', 'minecraft:fern', 'minecraft:large_fern'])
    .matchMainHand('kubejs:flint_knife')
    // Grass on water is the top of a hidden wild rice (stages/world_reveal.js), which gives nothing.
    .matchCustomCondition({ condition: 'minecraft:inverted', term: { condition: 'minecraft:location_check', offsetY: -1,
      predicate: { fluid: { fluids: '#minecraft:water' } } } })
    .randomChance(0.6)
    .addLoot('kubejs:plant_fibre')

  // Sticks without an axe: leaves broken by a player, and saplings.
  event.addBlockModifier('#minecraft:leaves')
    .matchPlayerCustom(player => true)
    .randomChance(0.2)
    .addLoot('minecraft:stick')
  event.addBlockModifier('#minecraft:saplings')
    .randomChance(0.5)
    .addLoot('minecraft:stick')

  // No seeds from grass in the Stone Age (0.9.0, like SevTech): you forage first; farming comes with Age I.
  event.addBlockModifier(['minecraft:short_grass', 'minecraft:tall_grass', 'minecraft:fern', 'minecraft:large_fern'])
    .matchPlayerCustom(player => !AStages.playerHasStage(player, 'age_1'))
    .removeLoot('#c:seeds')

  // Rocks (startup_scripts/age0_rocks.js): gravel gives the odd one, for land explored before 0.8.0, where
  // no rocks generate.
  event.addBlockModifier('minecraft:gravel')
    .randomChance(0.1)
    .addLoot('kubejs:rock')

  // Gravel gives flint more often than vanilla.
  event.addBlockModifier('minecraft:gravel')
    .randomChance(0.2)
    .addLoot('minecraft:flint')
})

// Knapping flint: right-click stone holding flint to strike off shards. Often it shatters. The loose rocks on the
// ground work too, and so does what only looks like stone to this player until its age (Meadow's limestone, a hidden
// ore: stages/world_reveal.js, stages/mod_gates.js), since 0.9.3.2: a player's flint did nothing on "Rock".
const $PaKnapLocks = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')
const $PaKnapHolder = Java.loadClass('com.alessandro.astages.api.holder.AHolder')
const $PaKnapStone = Java.loadClass('net.minecraft.tags.BlockTags').BASE_STONE_OVERWORLD
const $PaKnapCobble = Java.loadClass('net.minecraft.world.level.block.Blocks').COBBLESTONE
const paKnapped = {} // player -> the tick of their last strike: the same click must bring no other message

function paJustStruck(player) {
  const struck = paKnapped[String(player.uuid)]
  return struck !== undefined && Math.abs(player.server.tickCount - struck) < 5
}

function paKnapsState(state) {
  return state['is(net.minecraft.tags.TagKey)']($PaKnapStone) || state.getBlock() == $PaKnapCobble
}

function paKnaps(player, block) {
  if (block.id == 'kubejs:loose_rock' || paKnapsState(block.blockState)) return true
  return paKnapsState($PaKnapLocks.ORE_INSTANCE.getReplacement($PaKnapHolder.serverAndPlayer(player), block.blockState))
}

// Flint on a block that can't be used. The game only gets here when the click did nothing else (no chest opened, no
// door moved), and only the Stone Age needs it. A torch or shield in the other hand means the click was for that.
ItemEvents.rightClicked('minecraft:flint', event => {
  const { player } = event
  if (String(event.hand) !== 'MAIN_HAND' || AStages.playerHasStage(player, AGE_1)) return
  if (player.isCrouching() || !player.offHandItem.isEmpty()) return
  if (paJustStruck(player)) return
  const block = event.target.block
  if (!block || block.entity || paIsCraftingTable(block) || paKnaps(player, block)) return
  player.setStatusMessage(Text.gray('Flint needs stone, cobblestone or a rock.'))
})

BlockEvents.rightClicked(event => {
  const { player, block, item } = event
  if (String(event.hand) !== 'MAIN_HAND' || item.id !== 'minecraft:flint') return
  if (!paKnaps(player, block)) return
  paKnapped[String(player.uuid)] = event.server.tickCount
  if (!player.isCreative()) item.shrink(1)
  if (Math.random() < 0.75) { // 75% (0.8.0, owner; was 60%)
    player.give('2x kubejs:flint_shard')
    player.setStatusMessage(Text.gray('You strike two sharp shards off the flint.'))
  } else {
    player.setStatusMessage(Text.gray('The flint shatters into useless chips.'))
  }
  event.server.runCommandSilent(`playsound minecraft:block.stone.hit block @a ${block.x} ${block.y} ${block.z} 1 1.5`)
  player.swing()
  event.cancel()
})

// Cutting grass wears the flint knife (instant-break blocks never damage a tool otherwise,
// so its durability bar would never move). In the block-break handler below.
const PA_GRASSES = ['minecraft:short_grass', 'minecraft:tall_grass', 'minecraft:fern', 'minecraft:large_fern']

// The chopping block (loading logs, chopping, planks) is all in
// startup_scripts/chopping_block.js: it has to run in the player's game too.

// Logs need an axe. Punching trees is not how this world works.
// startup_scripts/age0_logs.js stops logs from cracking at all without one; this
// shows the hint when you start hitting, and is a backstop if a break slips through.
function needsAxe(player, block) {
  return player && !player.isCreative() && block.hasTag('minecraft:logs') && !player.mainHandItem.hasTag('projectages:cuts_logs')
}

BlockEvents.leftClicked(event => {
  if (needsAxe(event.player, event.block)) {
    event.player.setStatusMessage(Text.red(event.player.mainHandItem.isEmpty() ? "You can't chop wood by hand." : 'You need an axe to chop wood.'))
  }
})

// Crafting tables found in villages: a Stone Age player can't use one (only their own
// counts, and it opens Age I), and breaking one only salvages a couple of planks.
// Tables players placed themselves are remembered and always work.
// (Visual Workbench swaps tables for its own blocks, so match on the id's ending.)
function paIsCraftingTable(block) {
  return String(block.id).endsWith('crafting_table')
}

function paTableKey(block) {
  return `${block.level.dimension}|${block.x},${block.y},${block.z}`
}

function paPlacedTables(server) {
  const pd = server.persistentData
  if (!pd.contains('pa_placed_tables')) pd.put('pa_placed_tables', new $PaTag())
  return pd.getCompound('pa_placed_tables')
}

function paVillageTable(player, block) {
  return player && !player.isCreative() && !AStages.playerHasStage(player, AGE_1) && paIsCraftingTable(block) &&
    !paPlacedTables(player.server).contains(paTableKey(block))
}

BlockEvents.placed(event => {
  if (event.player && paIsCraftingTable(event.block)) paPlacedTables(event.server).putBoolean(paTableKey(event.block), true)
})

// Clicking a table remembers which one; if a crafting screen then opens from a village
// table, it closes again. (The screen is closed rather than the click cancelled: other
// mods handle table clicks too, so a cancelled click can't be relied on.)
BlockEvents.rightClicked(event => {
  const player = event.player
  if (!player || !paIsCraftingTable(event.block)) return
  player.persistentData.putLong('pa_table_click', player.server.getTickCount())
  player.persistentData.putBoolean('pa_table_village', paVillageTable(player, event.block))
})

PlayerEvents.inventoryOpened(event => {
  const player = event.player
  const pd = player.persistentData
  if (!pd.getBoolean('pa_table_village') || player.server.getTickCount() - pd.getLong('pa_table_click') > 2) return
  if (String(event.inventoryContainer).indexOf('Crafting') < 0) return
  pd.putBoolean('pa_table_village', false)
  player.closeMenu()
  player.setStatusMessage(Text.red("You don't know how to use this yet. Craft your own crafting table."))
})


// Every block-break rule above, in one handler: each handler is a script call for every block any
// player, machine or explosion breaks, and a big Ballistix bomb breaks thousands a tick. The rules are
// for players; machines and explosions (fake players) only take a table off the list of placed ones.
// (A village table is checked before that, while it still counts as placed.)
BlockEvents.broken(event => {
  var block = event.block
  var player = event.player
  var table = paIsCraftingTable(block)
  if (player && !player.isFake()) {
    if (table && paVillageTable(player, block)) {
      block.set('minecraft:air')
      player.give(Item.of('minecraft:oak_planks', 2))
      event.cancel() // cancel() ends the handler
    }
    if (needsAxe(player, block)) event.cancel()
    // A locked mod's machine or storage can't be broken yet (stages/world_reveal.js).
    if (paLockedMachine(player, block)) {
      player.setStatusMessage(Text.red("You can't break this yet."))
      event.cancel()
    }
    if (!player.isCreative() && player.mainHandItem.id == 'kubejs:flint_knife' && PA_GRASSES.indexOf(String(block.id)) >= 0
      && block.down.blockState.getFluidState().isEmpty()) { // not a hidden wild rice (grass on water)
      player.damageHeldItem($PaHand.MAIN_HAND, 1)
    }
  }
  if (table) paPlacedTables(event.server).remove(paTableKey(block))
})
