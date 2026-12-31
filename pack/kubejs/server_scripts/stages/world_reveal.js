// 0.8.0 (SevTech feel; crafting tables joined in the 0.9.0 Stone Age): the world reveals itself one age at a time.
//
// Disguises: until a player's age opens it, a block looks like and mines as a plain stand-in, and takes
// their clicks as the stand-in too, so a disguised crafting table or furnace can't be opened. AStages' ore
// disguise works on any block (proved in the 0.8.0 step 1 self-test). Disguises go by block type, not by
// who placed it: a veteran's bookshelf looks like planks to a newcomer (owner accepted that for plain blocks).
// Machines and blocks with an inventory are not disguised (owner: a newcomer breaking a friend's machine
// for stone would be a pain), except the vanilla furnaces: their contents still drop.
// Also here: mob locks, the Nether and End locks, and animals' bones (chest loot by age: stages/loot_ages.js).

const $PaRevealLocks = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')
const $PaRevealHolder = Java.loadClass('com.alessandro.astages.api.holder.AHolder')
const $PaRevealSpawn = Java.loadClass('net.minecraft.world.entity.MobSpawnType')
const $PaRevealBlocks = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').BLOCK
const $PaRevealEntities = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ENTITY_TYPE
const $PaRevealRL = Java.loadClass('net.minecraft.resources.ResourceLocation')

var PA_TERRACOTTA = ['minecraft:terracotta'].concat(['white', 'orange', 'magenta', 'light_blue', 'yellow', 'lime', 'pink',
  'gray', 'light_gray', 'cyan', 'purple', 'blue', 'brown', 'green', 'red', 'black'].map(c => `minecraft:${c}_terracotta`))

// Crafting tables (0.9.0: the Stone Age has the crafting stump instead): the vanilla one and Visual Workbench's
// copies of it (it swaps placed tables for its own).
var PA_TABLES = []
$PaRevealBlocks.keySet().forEach(id => {
  var s = String(id)
  if ((s.startsWith('minecraft:') || s.startsWith('visualworkbench:')) && s.endsWith('crafting_table')) PA_TABLES.push(s)
})

// [blocks, what they look like until then, the age that opens them]
var PA_DISGUISES = [
  [PA_TABLES, 'minecraft:oak_planks', 'age_1'],
  // Not the Bloomery (blast furnace): a disguise also changes the item's icon, and the Bloomery is the Stone Age's
  // goal, so the quest book and JEI show it as itself (owner, 0.9.0 test 3). A village one won't open before Age I
  // and breaks into cobblestone for a Stone Age player (below), so building your own stays the way in.
  [['minecraft:furnace', 'minecraft:smoker'], 'minecraft:cobblestone', 'age_1'],
  [PA_TERRACOTTA, 'minecraft:red_sandstone', 'age_1'],
  [['minecraft:bookshelf'], 'minecraft:oak_planks', 'age_2'],
  [['minecraft:coal_block', 'minecraft:iron_block', 'minecraft:gold_block', 'minecraft:redstone_block',
    'minecraft:diamond_block'], 'kubejs:hidden_stone', 'age_2'],

  // The natural world (0.8.0 test 5, owner: marble still said "Unfamiliar Block"): every block a later age's mod
  // generates by itself in the Overworld or the Nether (tools/scripts/check_world_reveal.py lists them) looks like,
  // and mines as, the plain block nearest to it. Blocks only found in a world that opens at their age (the Aether,
  // the Twilight Forest, the Otherside, the planets) and the blocks of mods' structures aren't disguised.
  // Age I: Meadow's trees, stone and flowers, the wild crops, flax and cocoons.
  [['meadow:pine_log'], 'minecraft:spruce_log', 'age_1'],
  [['meadow:pine_sapling', 'meadow:yellow_pine_sapling'], 'minecraft:spruce_sapling', 'age_1'],
  [['meadow:pine_leaves', 'meadow:yellow_pine_leaves'], 'minecraft:spruce_leaves', 'age_1'],
  [['meadow:alpine_birch_log'], 'minecraft:birch_log', 'age_1'],
  [['meadow:alpine_birch_sapling'], 'minecraft:birch_sapling', 'age_1'],
  [['meadow:alpine_birch_leaves'], 'minecraft:birch_leaves', 'age_1'],
  [['meadow:limestone'], 'minecraft:stone', 'age_1'],
  [['meadow:cobbled_limestone'], 'minecraft:cobblestone', 'age_1'],
  [['meadow:mossy_cobbled_limestone'], 'minecraft:mossy_cobblestone', 'age_1'],
  [['meadow:limestone_slab'], 'minecraft:cobblestone_slab', 'age_1'],
  [['meadow:alpine_poppy'], 'minecraft:poppy', 'age_1'],
  [['meadow:delphinium', 'meadow:enzian'], 'minecraft:cornflower', 'age_1'],
  [['meadow:fire_lily'], 'minecraft:orange_tulip', 'age_1'],
  [['meadow:saxifrage'], 'minecraft:oxeye_daisy', 'age_1'],
  [['meadow:small_fir'], 'minecraft:fern', 'age_1'],
  [['meadow:eriophorum', 'meadow:tall_eriophorum', 'silentgear:wild_flax_plant', 'silentgear:wild_fluffy_plant',
    'supplementaries:wild_flax', 'farmersdelight:wild_cabbages', 'farmersdelight:wild_onions',
    'farmersdelight:wild_carrots', 'farmersdelight:wild_potatoes', 'farmersdelight:wild_beetroots',
    'farmersdelight:wild_tomatoes', 'farm_and_charm:wild_barley', 'farm_and_charm:wild_beetroots',
    'farm_and_charm:wild_carrots', 'farm_and_charm:wild_corn', 'farm_and_charm:wild_emmer', 'farm_and_charm:wild_lettuce',
    'farm_and_charm:wild_nettle', 'farm_and_charm:wild_oat', 'farm_and_charm:wild_onions', 'farm_and_charm:wild_potatoes',
    'farm_and_charm:wild_ribwort', 'farm_and_charm:wild_strawberries', 'farm_and_charm:wild_tomatoes'],
    'minecraft:short_grass', 'age_1'],
  [['farmersdelight:wild_rice'], 'minecraft:seagrass', 'age_1'],
  [['farmersdelight:sandy_shrub'], 'minecraft:dead_bush', 'age_1'],
  [['farmersdelight:brown_mushroom_colony'], 'minecraft:brown_mushroom', 'age_1'],
  [['farmersdelight:red_mushroom_colony'], 'minecraft:red_mushroom', 'age_1'],
  [['crittersandcompanions:silk_cocoon'], 'minecraft:cobweb', 'age_1'],
  // Age II: Astral Sorcery's marble and flowers, Ars Nouveau's berry bushes.
  [['astralsorcery:marble_raw'], 'minecraft:calcite', 'age_2'],
  [['astralsorcery:glimmer_amaranth'], 'minecraft:allium', 'age_2'],
  [['ars_nouveau:sourceberry_bush'], 'minecraft:sweet_berry_bush', 'age_2'],
  // Age III: Eidolon's illwood trees.
  [['eidolon_repraised:illwood_log'], 'minecraft:dark_oak_log', 'age_3'],
  [['eidolon_repraised:illwood_sapling'], 'minecraft:dark_oak_sapling', 'age_3'],
  [['eidolon_repraised:illwood_leaves'], 'minecraft:dark_oak_leaves', 'age_3'],
  // Age IV: Create's stone layers, Productive Bees' nests (as the block they're made of).
  [['create:asurine', 'create:crimsite', 'create:limestone', 'create:ochrum', 'create:veridium'], 'minecraft:tuff', 'age_4'],
  [['create:scoria', 'create:scorchia'], 'minecraft:smooth_basalt', 'age_4'],
  [['productivebees:oak_wood_nest'], 'minecraft:oak_log', 'age_4'],
  [['productivebees:birch_wood_nest'], 'minecraft:birch_log', 'age_4'],
  [['productivebees:spruce_wood_nest'], 'minecraft:spruce_log', 'age_4'],
  [['productivebees:jungle_wood_nest'], 'minecraft:jungle_log', 'age_4'],
  [['productivebees:acacia_wood_nest'], 'minecraft:acacia_log', 'age_4'],
  [['productivebees:dark_oak_wood_nest'], 'minecraft:dark_oak_log', 'age_4'],
  [['productivebees:cherry_wood_nest'], 'minecraft:cherry_log', 'age_4'],
  [['productivebees:mangrove_wood_nest'], 'minecraft:mangrove_log', 'age_4'],
  [['productivebees:coarse_dirt_nest'], 'minecraft:coarse_dirt', 'age_4'],
  [['productivebees:gravel_nest'], 'minecraft:gravel', 'age_4'],
  [['productivebees:sand_nest'], 'minecraft:sand', 'age_4'],
  [['productivebees:stone_nest', 'productivebees:bumble_bee_nest'], 'minecraft:stone', 'age_4'],
  [['productivebees:snow_nest'], 'minecraft:snow_block', 'age_4'],
  [['productivebees:slimy_nest'], 'minecraft:mud', 'age_4'],
  [['productivebees:sugar_cane_nest'], 'minecraft:bamboo_block', 'age_4'],
  [['productivebees:crimson_bee_nest'], 'minecraft:crimson_stem', 'age_4'],
  [['productivebees:warped_bee_nest'], 'minecraft:warped_stem', 'age_4'],
  [['productivebees:glowstone_nest'], 'minecraft:glowstone', 'age_4'],
  [['productivebees:nether_brick_nest'], 'minecraft:nether_bricks', 'age_4'],
  [['productivebees:nether_quartz_nest'], 'minecraft:netherrack', 'age_4'],
  [['productivebees:soul_sand_nest'], 'minecraft:soul_sand', 'age_4'],
  // Age V: Create: New Age's ores, Occultism's iesnium and otherworld trees, Mystical Agriculture's soulstone.
  [['create_new_age:thorium_ore', 'create_new_age:magnetite_block'], 'minecraft:stone', 'age_5'],
  [['occultism:iesnium_ore_natural'], 'minecraft:netherrack', 'age_5'],
  [['occultism:otherworld_log_natural', 'occultism:otherworld_log'], 'minecraft:oak_log', 'age_5'],
  [['occultism:otherworld_sapling_natural', 'occultism:otherworld_sapling'], 'minecraft:oak_sapling', 'age_5'],
  [['occultism:otherworld_leaves_natural', 'occultism:otherworld_leaves'], 'minecraft:oak_leaves', 'age_5'],
  [['mysticalagriculture:soulstone'], 'minecraft:blackstone', 'age_5'],
  // Age VI: Mekanism's salt.
  [['mekanism:block_salt'], 'minecraft:sand', 'age_6'],
]
var PA_DRY_LOOKS = Block.getBlock('minecraft:short_grass')
var paDisguised = 0
PA_DISGUISES.forEach(d => {
  var looks = Block.getBlock(d[1])
  d[0].forEach(id => {
    var block = Block.getBlock(id)
    if (String(Block.getId(block)) != id) return // a mod that's gone
    AStages.addRestrictionForOre(`reveal/${d[2]}/${id.replace(':', '/')}`, d[2], block.defaultBlockState(), looks.defaultBlockState())
      .matchAllBlockStates()
      .affectPlayerActions()
      .setChanged()
    paDisguised++
    // A stand-in that holds water (seagrass) only fits the states that do. Wild rice's upper half stands in dry air: as
    // seagrass, Sodium drew water of no height there and the game crashed next to a slab or a path (ShadowsEternal,
    // 0.9.3.1). Dry states look like short grass (air can't be broken; age0.js: no fibre from grass on water). A rule
    // for one exact state comes before matchAllBlockStates.
    if (looks.defaultBlockState().getFluidState().isEmpty()) return
    var dry = 0
    block.getStateDefinition().getPossibleStates().forEach(state => {
      if (!state.getFluidState().isEmpty()) return
      AStages.addRestrictionForOre(`reveal/${d[2]}/${id.replace(':', '/')}/dry_${dry++}`, d[2], state, PA_DRY_LOOKS.defaultBlockState())
    })
  })
})
console.info(`World reveal: ${paDisguised} disguised blocks (tables: ${PA_TABLES.join(', ')})`)

// Mobs that wait for an age. AStages checks the player nearest to where the mob would appear: next to a
// Stone Age player no skeleton spawns, next to their Age III friend it can. Spawn eggs and commands still work.
var PA_MOB_LOCKS = [
  [['minecraft:skeleton', 'minecraft:stray', 'minecraft:bogged'], 'age_1'],
  [['minecraft:enderman'], 'age_2'],
]
var PA_LOCKED_SPAWNS = ['NATURAL', 'CHUNK_GENERATION', 'SPAWNER', 'STRUCTURE', 'PATROL', 'TRIGGERED', 'JOCKEY', 'EVENT',
  'REINFORCEMENT', 'TRIAL_SPAWNER', 'MOB_SUMMONED'].map(t => $PaRevealSpawn[t])
PA_MOB_LOCKS.forEach(m => {
  m[0].forEach(id => {
    AStages.addRestrictionForMob(`reveal/${m[1]}/mob/${id.replace(':', '/')}`, m[1], id)
      .restrictSpawnType(PA_LOCKED_SPAWNS)
  })
})

// Owner, after seeing what a Stone Age night brings: what attacks from afar or from the air waits for Age I like
// the skeletons (witches, the illagers and their ravagers, phantoms), and a mod's monsters wait for that mod's age
// (global.MOD_GATES: Ars Nouveau's wilden II, Eidolon's and Iron's Spells' III, Cataclysm's VII). PA_MOD_MONSTERS is
// every monster those mods spawn in the Overworld, from its biomes and structures; the self-test checks none is
// missing. These stop new spawns only. A lock also removes a mob whose chunk loads next to a younger player
// (NeoForge saves how each mob spawned), so mobs a structure places when it's built (a mansion's illagers,
// Cataclysm's bosses) are left out, or a newcomer walking past would delete them for good.
var PA_LATER_MOBS = ['minecraft:witch', 'minecraft:pillager', 'minecraft:vindicator', 'minecraft:evoker',
  'minecraft:illusioner', 'minecraft:ravager', 'minecraft:phantom']
var PA_MOD_MONSTERS = ['ars_nouveau:wilden_stalker', 'ars_nouveau:wilden_hunter', 'ars_nouveau:wilden_guardian',
  'eidolon_repraised:wraith', 'eidolon_repraised:zombie_brute', 'eidolon_repraised:giant_skeleton',
  'irons_spellbooks:necromancer', 'irons_spellbooks:catacombs_zombie',
  'cataclysm:koboleton', 'cataclysm:deepling', 'cataclysm:deepling_angler', 'cataclysm:deepling_brute',
  'cataclysm:deepling_priest', 'cataclysm:deepling_warlock', 'cataclysm:coral_golem', 'cataclysm:amethyst_crab']
var PA_NEW_SPAWNS = ['NATURAL', 'SPAWNER', 'PATROL', 'TRIGGERED', 'JOCKEY', 'EVENT', 'REINFORCEMENT', 'TRIAL_SPAWNER',
  'MOB_SUMMONED'].map(t => $PaRevealSpawn[t])
function paModGate(mod) {
  var gate = null
  Object.keys(global.MOD_GATES).forEach(s => { if (global.MOD_GATES[s].indexOf(mod) >= 0) gate = s })
  return gate
}
var paMobLocks = 0
PA_LATER_MOBS.map(id => [id, 'age_1']).concat(PA_MOD_MONSTERS.map(id => [id, paModGate(id.split(':')[0])])).forEach(m => {
  if (!m[1] || !$PaRevealEntities.containsKey($PaRevealRL.parse(m[0]))) {
    console.warn(`World reveal: no lock for ${m[0]} (its mod isn't in the pack or has no age)`)
    return
  }
  AStages.addRestrictionForMob(`reveal/${m[1]}/mob/${m[0].replace(':', '/')}`, m[1], m[0]).restrictSpawnType(PA_NEW_SPAWNS)
  paMobLocks++
})
console.info(`World reveal: ${paMobLocks} more mob locks (Age I attackers, modded monsters by their mod's age)`)

// The Nether and the End wait for their ages even if a portal gets built early. Each opens on a key stage the
// player gets with the age, or if they had already been there before 0.8.0 (live worlds: an Age I player's
// Nether base stays theirs).
var PA_DIMENSION_KEYS = [
  { dim: 'minecraft:the_nether', key: 'nether_open', age: 'age_3', been: 'minecraft:story/enter_the_nether', text: 'The Nether opens at Age III' },
  { dim: 'minecraft:the_end', key: 'end_open', age: 'age_5', been: 'minecraft:story/enter_the_end', text: 'The End opens at Age V' },
]
PA_DIMENSION_KEYS.forEach(d => {
  AStages.addRestrictionForDimension(`reveal/dim/${d.key}`, d.key, d.dim).enterMessage(dim => Text.red(d.text))
})

function paBeenThere(player, advancement) {
  try { return player.isAdvancementDone(advancement) } catch (err) { return false }
}

// Gives or takes each key to match (testers move between ages with /pa age); how many changed.
function paRevealDimensionKeys(player) {
  var changed = 0
  PA_DIMENSION_KEYS.forEach(d => {
    var should = AStages.playerHasStage(player, d.age) || paBeenThere(player, d.been)
    var has = AStages.playerHasStage(player, d.key)
    if (should && !has) { AStages.addStageToPlayer(player, d.key, false, false, false); changed++ }
    else if (!should && has) { AStages.removeStageFromPlayer(player, d.key, false, false, false); changed++ }
  })
  return changed
}

PlayerEvents.loggedIn(event => {
  try { paRevealDimensionKeys(event.player) } catch (err) { console.error('Dimension keys: ' + err) }
})

PlayerEvents.tick(event => {
  if (event.player.tickCount % 40 != 20) return
  try { paRevealDimensionKeys(event.player) } catch (err) { }
})

// Machines and storage from a locked mod (anything with a block entity whose item the player can't use yet)
// look normal but can't be opened or broken. Plain locked blocks stay breakable (0.4.41: a structure's framed
// planks) or are disguised above. The break check is in age0.js's one block-break handler.
function paLockedMachine(player, block) {
  return !!player && !player.isFake() && !player.isCreative() && paMachineLockedFor(player, block)
}

function paMachineLockedFor(player, block) {
  if (!block.entity) return false
  // The block's own item: some blocks have none by their id (Visual Workbench's tables are
  // visualworkbench:minecraft/crafting_table, and Item.of failed on every right-click, 0.8.0 live).
  var stack = block.blockState.block.asItem().getDefaultInstance()
  if (stack.isEmpty()) return false
  return !!$PaRevealLocks.ITEM_INSTANCE.getRestriction($PaRevealHolder.serverAndPlayer(player), stack)
}

BlockEvents.rightClicked(event => {
  if (!paLockedMachine(event.player, event.block)) return
  // A bee nest that looks like stone: flint strikes shards off it (age0.js). The game tries the other hand right after.
  if (paJustStruck(event.player) || (event.player.mainHandItem.id === 'minecraft:flint' && paKnaps(event.player, event.block))) return
  event.player.setStatusMessage(Text.red("You don't know how to use this yet."))
  event.cancel()
})

// Chest loot by the opener's age lives in stages/loot_ages.js (0.7.4 brought it to 0.7.x too, with Apotheosis'
// bonus-stat gear left out below Age VI).
// Skeletons don't spawn before Age I, so animals drop the odd bone (bone meal; the 0.9.0 bone tools): every wild
// animal, modded ones too, in Project Ages: Core (AnimalBones, 0.9.0 test 3; this was a vanilla-only list).

// A Bloomery broken by a Stone Age player (a village armorer's) gives cobblestone, not a Bloomery: having one opens
// Age I, and the Stone Age's way there is building your own on the stump.
LootJS.modifiers(event => {
  event.addBlockModifier('minecraft:blast_furnace')
    .matchPlayerCustom(player => !AStages.playerHasStage(player, 'age_1'))
    .removeLoot('minecraft:blast_furnace')
    .addLoot('minecraft:cobblestone')
})

// The disguise block's item (startup_scripts/world_reveal_blocks.js: it only gives locked metal blocks an icon) stays
// out of JEI.
RecipeViewerEvents.removeEntriesCompletely('item', event => {
  event.remove('kubejs:hidden_stone')
})
