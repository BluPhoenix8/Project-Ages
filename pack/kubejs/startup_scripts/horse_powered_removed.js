// Horse Powered (0.9.0, SevTech's animal power) brings its own Chopping Block: the Stone Age already has
// one (an axe, four planks per log), so Horse Powered's leaves the pack. server_scripts/horse_powered.js
// removes its recipe and JEI entry; here it leaves the creative tab too.
global.HORSEPOWERED_REMOVED = ['horsepowered:chopping_block']

StartupEvents.modifyCreativeTab('horsepowered:main', event => {
  global.HORSEPOWERED_REMOVED.forEach(id => event.remove(id))
})
