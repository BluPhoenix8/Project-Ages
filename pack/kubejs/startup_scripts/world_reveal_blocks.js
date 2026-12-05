// 0.8.0 (SevTech feel): blocks that exist only as disguises (server_scripts/stages/world_reveal.js).
// Never placed in the world. They have an item only because a locked block's icon (an Unfamiliar Item in the
// inventory, the creative tabs or a quest) is drawn as its disguise's item: without one the redstone, coal, iron,
// gold and diamond blocks showed a purple-and-black square (owner, 0.9.0 test 2). The item is in no tab and not in
// JEI (below and server_scripts/stages/world_reveal.js).

StartupEvents.registry('block', event => {
  // What a block of iron, gold, diamond, coal or redstone looks like before Age II: stone that can't be
  // broken yet, so a newcomer can't mine a friend's metal blocks (or a ruined portal's gold) as stone.
  event.create('hidden_stone')
    .displayName('Stone')
    .soundType('stone')
    .unbreakable()
    .modelGenerator(m => m.parent('minecraft:block/stone'))
})

// The disguise's item stays out of the creative tabs.
StartupEvents.modifyCreativeTab('kubejs:tab', event => {
  event.remove('kubejs:hidden_stone')
})
