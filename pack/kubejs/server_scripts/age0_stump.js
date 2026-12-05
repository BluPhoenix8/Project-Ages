// 0.8.0 (SevTech feel): what the crafting stump and the clay kiln make (Project Ages: Core reads its recipes
// from here). The stump is two logs in the 2x2 grid; set items on its top, one per square, and hit it five
// times with a rock. Its recipes are written like a crafting table's and show in JEI.

ServerEvents.tags('item', event => {
  // What strikes the stump: the rock (it never breaks).
  event.add('projectages_core:stump_hammers', 'kubejs:rock')
})

ServerEvents.recipes(event => {
  // A chopping block on a log, as SevTech's Work Stump (owner, 0.9.0 test 1: "as normal as possible").
  event.shaped('projectages_core:crafting_stump', ['C', 'L'], { C: 'kubejs:chopping_block', L: '#minecraft:logs' }).id('kubejs:age0/crafting_stump')

  function stump(id, pattern, key, result, count) {
    event.custom({
      type: 'projectages_core:stump',
      pattern: pattern,
      key: key,
      result: { id: result, count: count || 1 }
    }).id(`kubejs:stump/${id}`)
  }
  const STICK = { item: 'minecraft:stick' }
  const BONE = { item: 'minecraft:bone' }
  const CLAY = { item: 'minecraft:clay_ball' }

  // Fire: the campfire, which is placed unlit (fire sticks are two sticks in any grid, age0.js).
  // Sticks from planks (the 2x2 grid can't make them before Age I).
  stump('sticks', ['P', 'P'], { P: { tag: 'minecraft:planks' } }, 'minecraft:stick', 4)
  // Paper on the stump (three sugar cane in a row needs a 3-wide grid): with leather in the 2x2 grid it makes a book,
  // so a lost Chronicle of Ages (book + flint shard) or quest book (book + andesite) can be made again in the Stone
  // Age (owner, 0.9.0 test 3: "how do you get books in Age 0?").
  stump('paper', ['SSS'], { S: { item: 'minecraft:sugar_cane' } }, 'minecraft:paper', 3)
  event.remove({ id: 'kubejs:age0/fire_pit' })
  stump('campfire', [' S ', 'SFS', 'LLL'], { S: STICK, F: { item: 'minecraft:flint' }, L: { tag: 'minecraft:logs' } }, 'minecraft:campfire')
  // Bone tools and weapons (bones: animals drop the odd one before Age I).
  stump('bone_pickaxe', ['BBB', ' S ', ' S '], { B: BONE, S: STICK }, 'kubejs:bone_pickaxe')
  stump('bone_axe', ['BB', 'BS', ' S'], { B: BONE, S: STICK }, 'kubejs:bone_axe')
  stump('bone_shovel', ['B', 'S', 'S'], { B: BONE, S: STICK }, 'kubejs:bone_shovel')
  stump('bone_club', ['B', 'L', 'S'], { B: BONE, L: { tag: 'minecraft:logs' }, S: STICK }, 'kubejs:bone_club')
  stump('bone_spear', ['  B', ' S ', 'S  '], { B: BONE, S: STICK }, 'kubejs:bone_spear')
  // Clay: the kiln (a rock for its base). It fires clay into bricks, and bricks build the Bloomery.
  stump('clay_kiln', ['C C', 'CRC', 'CCC'], { C: CLAY, R: { item: 'kubejs:rock' } }, 'projectages_core:clay_kiln')

  function kiln(id, input, result, time, ns) {
    var ingredient = input.startsWith('#') ? { tag: input.substring(1) } : { item: input }
    event.custom({ type: 'projectages_core:kiln', ingredient: ingredient, result: { id: result, count: 1 }, time: time })
      .id(`${ns || 'kubejs'}:kiln/${id}`)
  }
  // Clay balls fire into bricks: the Stone Age's last step (the plan, 0.8.0: "your first clay fired in a kiln opens
  // Age I"; owner, test 1: the clay pot it fired before had no use). The furnace takes over from Age I.
  kiln('brick', 'minecraft:clay_ball', 'minecraft:brick', 200)
  // More for the kiln to do (owner, 0.9.0 test 2, as SevTech's kiln did): flint from gravel in the Stone Age; from
  // Age I (the "pakiln" recipes, stages/mod_gates.js) charcoal from logs, terracotta, and the clay bucket.
  kiln('flint', 'minecraft:gravel', 'minecraft:flint', 200)
  kiln('charcoal', '#minecraft:logs_that_burn', 'minecraft:charcoal', 300, 'pakiln')
  kiln('terracotta', 'minecraft:clay', 'minecraft:terracotta', 300, 'pakiln')
  kiln('clay_bucket', 'ceramicbucket:unfired_clay_bucket', 'ceramicbucket:ceramic_bucket', 300, 'pakiln')
  // The Stone Age ends with the Bloomery, Age I's ore furnace, built on the stump from fired bricks and rocks (owner,
  // 0.9.0 test 1: the brick alone had no use; SevTech ended its Stone Age with the Melter, a brick-built machine).
  // "gate": the stump makes it although the Bloomery is an Age I item; having it opens Age I (gen_quests.py).
  event.custom({
    type: 'projectages_core:stump',
    pattern: ['BRB', 'R R', 'BRB'],
    key: { B: { item: 'minecraft:brick' }, R: { item: 'kubejs:rock' } },
    result: { id: 'minecraft:blast_furnace', count: 1 },
    gate: true
  }).id('kubejs:stump/bloomery')
})
