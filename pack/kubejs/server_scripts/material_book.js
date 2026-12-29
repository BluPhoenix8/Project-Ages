// Silent Gear's Material Book (4.2.1.1) opens its screen from the item's use method without asking which
// side is running or who clicked. When someone else in a world you host used it, the server side of that
// use (which runs on your computer) opened the book on your screen (CombatSatyr8169's report, 0.9.2).
// The reader's own game opens the book by itself, so the server side has nothing to do: stop it here.
ItemEvents.rightClicked('silentgear:material_book', event => {
  event.cancel()
})
