// Horse Powered (0.9.0): SevTech's animal power. The whole mod opens in Age I (01_progression.js); its
// generator waits for Age V (power) and flint-to-gunpowder for Age VI (RECIPE_GATES).
// Planks per log, like SevTech: crafting grid 2, chopping block 4, the horse chopper 6.

ServerEvents.recipes(event => {
  global.HORSEPOWERED_REMOVED.forEach(id => event.remove({ output: id }))
  const woods = {
    acacia_log: 'acacia', birch_log: 'birch', cherry_log: 'cherry', crimson_stem: 'crimson', dark_oak_log: 'dark_oak',
    jungle_log: 'jungle', mangrove_log: 'mangrove', oak_log: 'oak', spruce_log: 'spruce', warped_stem: 'warped'
  }
  Object.keys(woods).forEach(log => {
    const wood = woods[log]
    const tag = log.endsWith('_stem') ? `minecraft:${log}s` : `minecraft:${wood}_logs`
    event.remove({ id: `horsepowered:chopping/${log}_to_planks` })
    event.custom({
      type: 'horsepowered:chopping',
      ingredient: { tag: tag },
      result: { count: 6, id: `minecraft:${wood}_planks` },
      time: 1
    }).id(`kubejs:horsepowered/chopping/${log}_to_planks`)
  })
})

RecipeViewerEvents.removeEntriesCompletely('item', event => {
  global.HORSEPOWERED_REMOVED.forEach(id => event.remove(id))
})
