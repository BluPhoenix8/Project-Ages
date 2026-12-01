// Visual Workbench x FastWorkbench (owner, 0.7.4 and again on 0.8.0 live): the item floating above a crafting
// table kept showing the last thing made after the grid was emptied.
// - Visual Workbench sends the table's contents to players right when the grid changes, but FastWorkbench works
//   the result out a tick later, so the new result never reached anyone.
// - Worse, the table saves its result. FastWorkbench only replaces a result when the recipe changes, so a table
//   with an empty grid and an old saved result (no recipe before, no recipe now) kept it forever, even after
//   opening and closing it.
// So a few ticks after a table is opened or closed (FastWorkbench's update has run by then), the table's saved
// result is set to what the grid really makes (nothing for an empty grid or no recipe), and the table is sent to
// players again. Slot 0 is the menu's result slot, slots 1-9 the grid.
const PA_VW_MENU = 'fuzs.visualworkbench.world.inventory.VisualCraftingMenu'

// KubeJS hides getClass(), so the menu's class is read from its name: a menu prints as "<class>@<hash>"
// (the 0.7.4 version called getClass() and failed on every closed inventory, so it never ran).
function paIsVwMenu(menu) {
  return String(menu).indexOf(PA_VW_MENU + '@') == 0
}

function paVwResync(server, menu) {
  server.scheduleInTicks(3, () => {
    try {
      var paVwGridEmpty = true
      for (var paVwI = 1; paVwI <= 9; paVwI++) {
        if (!menu.getSlot(paVwI).getItem().isEmpty()) { paVwGridEmpty = false; break }
      }
      var paVwResult = menu.getSlot(0)
      // No recipe in use (FastWorkbench sets one whenever the grid makes something) also means nothing to show.
      var paVwNoRecipe = false
      try { paVwNoRecipe = paVwResult.container.getRecipeUsed() == null } catch (e) { }
      var paVwShow = (paVwGridEmpty || paVwNoRecipe) ? Item.empty : paVwResult.getItem().copy()
      // The table keeps its own saved result (what floats above it), apart from the menu's: set it from the menu,
      // then setChanged() sends the table to players.
      menu.access.execute((paVwLevel, paVwPos) => {
        var paVwTable = paVwLevel.getBlockEntity(paVwPos)
        if (!paVwTable || !paVwTable.getResultItems) return
        paVwTable.getResultItems().set(0, paVwShow)
        paVwTable.setChanged()
      })
    } catch (e) {
      console.warn(`[visual_workbench_sync] ${e}`)
    }
  })
}

PlayerEvents.inventoryOpened(event => {
  var menu = event.inventoryContainer
  if (menu && paIsVwMenu(menu)) paVwResync(event.server, menu)
})

PlayerEvents.inventoryClosed(event => {
  var menu = event.inventoryContainer
  if (menu && paIsVwMenu(menu)) paVwResync(event.server, menu)
})
