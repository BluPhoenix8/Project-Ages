// JEI info pages for items that only come from the pack's own scripts (LootJS drops, right-clicks).
// JEI can't see those, so it showed no way to get them, or only a later recipe: for the Magebloom
// seed it showed just the Enchanting Apparatus, which is itself made from magebloom (Mask_F0X, 0.8.1).
RecipeViewerEvents.addInformation('item', event => {
  event.add('ars_nouveau:magebloom_crop', [
    Text.of('Break the leaves of an archwood tree: sometimes a seed falls out.'),
    Text.of('Archwood trees stand alone across the overworld, with bright purple, red, blue or green leaves.'),
    Text.of('Plant the seed on farmland. Once you have an Enchanting Apparatus, it can make more seeds.')
  ])
  event.add('kubejs:plant_fibre', [
    Text.of('Cut grass or ferns with a Flint Knife.')
  ])
  event.add('kubejs:flint_shard', [
    Text.of('Hold flint and right-click stone or cobblestone to strike shards off it. Sometimes the flint shatters.')
  ])
})
