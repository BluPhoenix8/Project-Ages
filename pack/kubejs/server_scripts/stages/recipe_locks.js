// priority: -100
// Locked items can't be crafted. AStages' item locks (mod_gates.js) stop carrying, using and
// placing, but not the crafting grid: a Stone Age player saw Farmer's Delight's flint knife as an
// "Unfamiliar Item" result (owner report, 0.4.40). So every crafting recipe whose result is locked
// is locked until the same age. Runs after every other script's recipes (priority -100), so the
// pack's own recipes are included too.
// 0.9.3: the same for the vanilla stations AStages watches (stonecutter, furnaces, campfire, smithing table). Before,
// a stonecutter at Age I turned plain stone, copper and logs into Create, Twilight Forest and Iron's Spellbooks blocks.

const $PaRecipeLocks = Java.loadClass('com.alessandro.astages.api.util.ARestrictionUtils')
const $PaRecipeType = Java.loadClass('net.minecraft.world.item.crafting.RecipeType')
const $PaRecipeList = Java.loadClass('java.util.ArrayList')
const $PaRecipeId = Java.loadClass('net.minecraft.resources.ResourceLocation')

// The age an item unlocks in, or null if it's never locked (the same rules as mod_gates.js).
function paLockStage(id) {
  let stage = null
  Object.keys(global.EARLY_ITEMS).forEach(s => { if (global.EARLY_ITEMS[s].indexOf(id) >= 0) stage = s })
  if (stage) return stage == 'age_0' ? null : stage
  Object.keys(global.LATE_ITEMS).forEach(s => { if (global.LATE_ITEMS[s].indexOf(id) >= 0) stage = s })
  if (stage) return stage
  const mod = id.split(':')[0]
  Object.keys(global.MOD_GATES).forEach(s => { if (global.MOD_GATES[s].indexOf(mod) >= 0) stage = s })
  return stage
}

// The recipe types AStages checks at their stations, by the name used in the restriction id.
var PA_LOCKED_TYPES = {
  crafting: $PaRecipeType.CRAFTING, stonecutting: $PaRecipeType.STONECUTTING, smelting: $PaRecipeType.SMELTING,
  blasting: $PaRecipeType.BLASTING, smoking: $PaRecipeType.SMOKING, campfire: $PaRecipeType.CAMPFIRE_COOKING,
  smithing: $PaRecipeType.SMITHING
}
function paLockedTypeName(type) {
  var found = null
  Object.keys(PA_LOCKED_TYPES).forEach(k => { if (PA_LOCKED_TYPES[k] == type) found = k })
  return found
}

ServerEvents.recipes(event => {
  const byStage = {}
  let unreadable = 0
  event.forEachRecipe({}, recipe => {
    // (var: KubeJS's Rhino rejects const and let here on the second call, "redeclaration of var".)
    var original, result, stage, typeName, key
    try {
      original = recipe.getOriginalRecipe()
      if (!original) return
      typeName = paLockedTypeName(original.getType())
      if (!typeName) return
      result = recipe.getOriginalRecipeResult()
      if (!result || result.isEmpty()) return
      stage = paLockStage(String(result.id))
      if (!stage) return
      key = stage + '|' + typeName
      if (!byStage[key]) byStage[key] = new $PaRecipeList()
      byStage[key].add($PaRecipeId.parse(String(recipe.getId())))
    } catch (e) {
      unreadable++ // a recipe KubeJS can't read back; its result stays as its mod made it
      if (unreadable == 1) console.info(`Recipe locks: first unreadable ${recipe.getId()}: ${e}`)
    }
  })
  if (unreadable) console.info(`Recipe locks: ${unreadable} recipes couldn't be read`)
  // Recipes locked by their own id, whatever they make (global.RECIPE_GATES, 01_progression.js).
  Object.keys(global.RECIPE_GATES || {}).forEach(stage => {
    global.RECIPE_GATES[stage].forEach(id => {
      var key = stage + '|crafting'
      if (!byStage[key]) byStage[key] = new $PaRecipeList()
      byStage[key].add($PaRecipeId.parse(id))
    })
  })
  Object.keys(byStage).forEach(key => {
    var stage = key.split('|')[0], typeName = key.split('|')[1]
    $PaRecipeLocks.addRestrictionForRecipe(`gate/${stage}/${typeName}`, stage, PA_LOCKED_TYPES[typeName], byStage[key])
    console.info(`Recipe locks: ${byStage[key].size()} ${typeName} recipes wait for ${stage}`)
  })
})
