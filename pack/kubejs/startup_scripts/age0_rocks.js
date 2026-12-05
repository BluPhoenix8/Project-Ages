// 0.8.0 (SevTech feel): rocks lie on the ground again. Break one (it's instant) to get a Rock: the crafting
// stump's hammer and a Stone Age ingredient. They generate on natural ground in new chunks
// (data/projectages/worldgen/*/loose_rock.json, neoforge/biome_modifier/loose_rocks.json), and gravel drops the
// odd one too, for land explored before 0.8.0 (server_scripts/age0.js).

// A loose rock drops a Rock: KubeJS gives a block without an item no loot table, so its drops are set here.
const $PaRockDrops = Java.loadClass('dev.latvian.mods.kubejs.block.drop.BlockDrops')

StartupEvents.registry('item', event => {
  event.create('rock').displayName('Rock') // texture: No Tree Punching's loose rock (MIT, tools/scripts/make_textures.py)
})

StartupEvents.registry('block', event => {
  event.create('loose_rock')
    .displayName('Rock')
    .noItem()
    .drops(() => $PaRockDrops.createDefault(Item.of('kubejs:rock')))
    .soundType('stone')
    .hardness(0)
    .noCollision()
    .notSolid()
    .box(4, 0, 4, 12, 4, 12) // the rock cluster is up to 4 pixels tall (0.8.0 test 2 model)
    .modelGenerator(m => m.parent('kubejs:block/pa_loose_rock')) // assets/kubejs/models/block/pa_loose_rock.json
})
