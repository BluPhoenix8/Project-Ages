// Visual Workbench x FastWorkbench (owner, 0.7.4): the item floating above a crafting table kept showing the
// last thing made after the grid was emptied. Visual Workbench sends the table's contents to players right
// when the grid changes, but FastWorkbench works the result out a moment later, so the new (empty) result
// never reached anyone. Closing the table sends it again. Slot 0 is the result slot; Visual Workbench's
// slotChanged marks its table changed for slots 0-9, which sends the update.
PlayerEvents.inventoryClosed(event => {
  const menu = event.inventoryContainer
  if (!menu || String(menu.getClass().getName()) != 'fuzs.visualworkbench.world.inventory.VisualCraftingMenu') return
  menu.slotChanged(menu, 0, Item.empty)
})
