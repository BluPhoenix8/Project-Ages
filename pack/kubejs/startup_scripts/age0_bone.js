// 0.8.0 (SevTech feel): bone tools, a club and a spear: the Stone Age's better tools, made on the crafting
// stump. Bones come from animals (server_scripts/stages/world_reveal.js): skeletons don't spawn before Age I.
// The bone tier mines like wood (stone and coal, not iron) and lasts longer than flint.

ItemEvents.toolTierRegistry(event => {
  event.add('bone', tier => {
    tier.uses = 45
    tier.speed = 3.0
    tier.attackDamageBonus = 1.0
    tier.incorrectBlocksForDropsTag = 'minecraft:incorrect_for_wooden_tool'
    tier.enchantmentValue = 10
    tier.repairIngredient = 'minecraft:bone'
  })
})

StartupEvents.registry('item', event => {
  event.create('bone_pickaxe', 'pickaxe').displayName('Bone Pickaxe').tier('bone')
  event.create('bone_shovel', 'shovel').displayName('Bone Shovel').tier('bone')
  event.create('bone_axe', 'axe').displayName('Bone Axe').tier('bone').tag('minecraft:axes')
  // The club hits hard and slowly; the spear hits a little less, faster.
  event.create('bone_club', 'sword').displayName('Bone Club').tier('bone').attackDamageBaseline(5.0).speedBaseline(-3.2)
  event.create('bone_spear', 'sword').displayName('Bone Spear').tier('bone').attackDamageBaseline(3.5).speedBaseline(-2.6)
})
