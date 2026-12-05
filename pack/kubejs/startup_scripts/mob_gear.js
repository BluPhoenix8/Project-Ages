// 0.9.0 (SevTech's Armoreable Mobs; owner's pick "gentle"): zombies and skeletons wear gear by the age of the player
// nearest to where they appear (the same rule as the mob locks in server_scripts/stages/world_reveal.js).
// Stone Age: nothing (vanilla's random armour and zombie weapons are taken off too). Age I: some leather and a
// wooden or stone sword. Age II: leather, now and then chainmail or iron. Ages III-IV: iron and chainmail.
// Age V on: iron, now and then diamond. Only some mobs get gear, and each piece drops as rarely as vanilla's.
// New spawns only: a mob loaded from disk keeps what it has. A startup script: NeoForge events are hooked here.
const $PaGearJoin = Java.loadClass('net.neoforged.neoforge.event.entity.EntityJoinLevelEvent')
const $PaGearSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot')

var PA_GEAR_ZOMBIES = ['minecraft:zombie', 'minecraft:husk', 'minecraft:zombie_villager']
var PA_GEAR_ARMOUR_ONLY = ['minecraft:drowned', 'minecraft:skeleton', 'minecraft:stray', 'minecraft:bogged']
var PA_GEAR_SPAWNS = ['NATURAL', 'SPAWNER', 'REINFORCEMENT', 'TRIAL_SPAWNER']
var paGearWarned = false
var PA_GEAR_SLOTS = [['HEAD', 'helmet'], ['CHEST', 'chestplate'], ['LEGS', 'leggings'], ['FEET', 'boots']]

// Per age (0-7): chance a mob is geared, armour materials [weight, material], weapons [weight, item].
global.PA_GEAR_TIERS = [
  { chance: 0, armour: [], weapons: [] },
  { chance: 0.2, armour: [[1, 'leather']], weapons: [[1, 'minecraft:wooden_sword'], [1, 'minecraft:stone_sword']] },
  { chance: 0.25, armour: [[70, 'leather'], [25, 'chainmail'], [5, 'iron']], weapons: [[1, 'minecraft:stone_sword'], [1, 'minecraft:iron_shovel']] },
  { chance: 0.3, armour: [[30, 'leather'], [40, 'chainmail'], [30, 'iron']], weapons: [[1, 'minecraft:iron_sword'], [1, 'minecraft:iron_shovel']] },
  { chance: 0.3, armour: [[30, 'leather'], [40, 'chainmail'], [30, 'iron']], weapons: [[1, 'minecraft:iron_sword'], [1, 'minecraft:iron_shovel']] },
  { chance: 0.35, armour: [[30, 'chainmail'], [60, 'iron'], [10, 'diamond']], weapons: [[85, 'minecraft:iron_sword'], [15, 'minecraft:diamond_sword']] },
  { chance: 0.35, armour: [[30, 'chainmail'], [60, 'iron'], [10, 'diamond']], weapons: [[85, 'minecraft:iron_sword'], [15, 'minecraft:diamond_sword']] },
  { chance: 0.35, armour: [[30, 'chainmail'], [60, 'iron'], [10, 'diamond']], weapons: [[85, 'minecraft:iron_sword'], [15, 'minecraft:diamond_sword']] }
]
var PA_GEAR_PIECE = 0.5 // each armour slot of a geared mob
var PA_GEAR_WEAPON = 0.4 // a geared zombie's weapon

function paGearPick(list, rnd) {
  var total = 0
  list.forEach(e => { total += e[0] })
  var r = rnd() * total
  for (var i = 0; i < list.length; i++) {
    r -= list[i][0]
    if (r < 0) return list[i][1]
  }
  return list[list.length - 1][1]
}

// The age (0 Stone Age .. 7) of the player nearest the mob, within 128 blocks; 0 if nobody is near.
global.paGearAge = (level, mob) => {
  var player = level.getNearestPlayer(mob, 128)
  if (!player) return 0
  var age = 0
  global.AGES.forEach((a, i) => { if (player.stages.has(a.stage)) age = i + 1 })
  return age
}

// Dresses a new mob for an age (also used by the self-test). rnd: a function giving 0..1.
global.paGearDress = (mob, age, rnd) => {
  var id = String(mob.type)
  var zombie = PA_GEAR_ZOMBIES.indexOf(id) >= 0
  if (!zombie && PA_GEAR_ARMOUR_ONLY.indexOf(id) < 0) return false
  PA_GEAR_SLOTS.forEach(s => mob.setItemSlot($PaGearSlot[s[0]], Item.empty))
  if (zombie) mob.setItemSlot($PaGearSlot.MAINHAND, Item.empty)
  var tier = global.PA_GEAR_TIERS[Math.max(0, Math.min(age, global.PA_GEAR_TIERS.length - 1))]
  if (tier.chance <= 0 || rnd() >= tier.chance) return true
  PA_GEAR_SLOTS.forEach(s => {
    if (rnd() < PA_GEAR_PIECE) mob.setItemSlot($PaGearSlot[s[0]], Item.of(`minecraft:${paGearPick(tier.armour, rnd)}_${s[1]}`))
  })
  if (zombie && tier.weapons.length && rnd() < PA_GEAR_WEAPON) mob.setItemSlot($PaGearSlot.MAINHAND, Item.of(paGearPick(tier.weapons, rnd)))
  return true
}

NativeEvents.onEvent($PaGearJoin, event => {
  if (event.loadedFromDisk()) return
  var level = event.level
  if (level.isClientSide()) return
  var mob = event.entity
  var id = String(mob.type)
  if (PA_GEAR_ZOMBIES.indexOf(id) < 0 && PA_GEAR_ARMOUR_ONLY.indexOf(id) < 0) return
  var how = null
  try {
    how = mob.getSpawnType()
  } catch (err) {
    if (!paGearWarned) console.error(`Mob gear: can't read how ${id} spawned: ${err}`)
    paGearWarned = true
    return
  }
  if (how == null || PA_GEAR_SPAWNS.indexOf(String(how)) < 0) return
  try {
    global.paGearDress(mob, global.paGearAge(level, mob), () => Math.random())
  } catch (err) {
    console.error(`Mob gear: ${id}: ${err}`)
  }
})
