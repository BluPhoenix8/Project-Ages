// 0.8.0 (SevTech feel): blocks that exist only as disguises (server_scripts/stages/world_reveal.js).
// Never placed in the world, no item.

StartupEvents.registry('block', event => {
  // What a block of iron, gold, diamond, coal or redstone looks like before Age II: stone that can't be
  // broken yet, so a newcomer can't mine a friend's metal blocks (or a ruined portal's gold) as stone.
  event.create('hidden_stone')
    .displayName('Stone')
    .noItem()
    .soundType('stone')
    .unbreakable()
    .modelGenerator(m => m.parent('minecraft:block/stone'))
})
