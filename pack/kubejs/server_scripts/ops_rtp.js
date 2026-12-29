// Operators have no /rtp cooldown; everyone else keeps the one in config/ftbessentials.snbt (owner, 2026-12-26).
// FTB Essentials only reads per-player cooldowns from FTB Ranks or LuckPerms, which the pack doesn't have. So when an
// operator types /rtp, its cooldown setting is 0 for that one command, and back to normal right after. Every other
// player's /rtp puts the normal value back first. /rtp still notes the time, so someone who stops being an operator
// waits out the rest of the cooldown. Nothing is written to the config file.
const $PaRtpConfig = Java.loadClass('dev.ftb.mods.ftbessentials.config.FTBEConfig')
const paRtp = { normal: -1 }

function paRtpSetting() {
  return $PaRtpConfig.RTP.config.get().stream().filter(v => String(v.key) == 'cooldown').findFirst().get()
}

function paRtpNormal() {
  if (paRtp.normal < 0) return
  paRtpSetting().set(paRtp.normal)
  paRtp.normal = -1
}

ServerEvents.command('rtp', event => {
  paRtpNormal()
  var player = event.parseResults.context.source.player
  if (!player || !player.hasPermissions(2)) return
  paRtp.normal = paRtpSetting().get()
  paRtpSetting().set(0)
  event.server.scheduleInTicks(1, () => paRtpNormal())
})
