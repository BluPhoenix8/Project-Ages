// Warp stones never wear out and rest for a minute between uses instead, and warps cost no XP (owner, 2026-12-26).
// This writes those settings into config/waystones-common.toml once, when that file has no warp stone cooldown yet, and
// leaves everything else in it alone (the pack ships no copy of the file, so a server keeps its own changes). To change
// them later, edit the 60 (seconds), enableDurability or enableCosts there, not here.
const $PaBalm = Java.loadClass('net.blay09.mods.balm.api.Balm')
const $PaWaystonesConfig = Java.loadClass('net.blay09.mods.waystones.config.WaystonesConfigData')
const PA_WARP_STONE_RULE = '[source_is_warp_stone] add_cooldown(warp_stone, 60)'

$PaBalm.getConfig().updateLocalConfig($PaWaystonesConfig, config => {
  var rules = config.teleports.warpRequirements
  if (rules.stream().anyMatch(rule => String(rule).indexOf('add_cooldown(warp_stone') >= 0)) return
  var next = Utils.newList()
  next.addAll(rules)
  next.add(PA_WARP_STONE_RULE)
  config.teleports.warpRequirements = next
  config.teleports.enableDurability = false
  config.teleports.enableCosts = false
  console.info('Warp stones: no wear, 60 second cooldown, free warps (set in waystones-common.toml)')
})

// What the running server uses now, for the log.
const $PaWaystonesActive = Java.loadClass('net.blay09.mods.waystones.config.WaystonesConfig')
const paWarps = $PaWaystonesActive.getActive().teleports
console.info('Warps in use: wear ' + paWarps.enableDurability + ', XP cost ' + paWarps.enableCosts + ', cooldowns ' + paWarps.enableCooldowns + ', rules ' + paWarps.warpRequirements)
