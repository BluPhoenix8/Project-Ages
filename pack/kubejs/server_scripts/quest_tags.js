// Item tags for quests that take "any one" of a mod's items (owner, 2026-11-06: every mod players
// can try should be in the quest book). tools/scripts/gen_quests.py turns a "#tag" task into an FTB
// Filter System smart filter, with the icon and title in its TAG_DISPLAY.

ServerEvents.tags('item', event => {
  // Where quest_tag_items.js (generated) lists what you can make by that quest's age, only those count
  // (owner, 0.6.1 test 2: a trumpet in the Age I instruments quest can't be made yet).
  const lists = typeof PA_QUEST_TAG_ITEMS == 'undefined' ? {} : PA_QUEST_TAG_ITEMS
  const add = (tag, all) => event.add(tag, lists[tag] && lists[tag].length ? lists[tag] : all)
  add('projectages:quest/macaws', /^mcw(roofs|windows|doors|stairs|fences|bridges):/)
  add('projectages:quest/refurbished', /^refurbished_furniture:/)
  add('projectages:quest/instruments', /^immersive_melodies:/)
  event.add('projectages:quest/artifacts', /^artifacts:/) // found, not made: all of them
  add('projectages:quest/sleeping_bags', /^comforts:sleeping_bag_/) // 0.6.0
  add('projectages:quest/suppsquared', /^suppsquared:/) // 0.6.0
  // Found a Colony: a Supply Camp or a Supply Ship both start a colony (owner, 2026-12-08: "There's also a supply
  // ship that people could use if they wanted to use that instead. So, maybe be a little bit more inclusive").
  event.add('projectages:quest/colony_starters', ['minecolonies:supplycampdeployer', 'minecolonies:supplychestdeployer'])
  // Chisels & Bits (0.9.3, Hearth and Home): any of Age II's chisels counts.
  event.add('projectages:quest/metal_chisels', /^chiselsandbits:chisel_(iron|gold|diamond)$/)
  // Star Worm Equestrian (0.9.3, chapter "In the Saddle"): any style or color counts.
  const horse = {
    bridles: /^swem:(western|english|adventure)_bridle(_|$)/,
    blankets: /^swem:(western|english|adventure)_blanket(_|$)/,
    saddles: /^swem:(western|english|adventure)_saddle(_|$)/,
    girth_straps: /^swem:(western|english|adventure)_girth_strap(_|$)/,
    breast_collars: /^swem:(western|english|adventure)_breast_collar(_|$)/,
    leg_wraps: /^swem:(western|english|adventure)_leg_wraps(_|$)/,
    saddle_bags: /^swem:saddle_bag_/,
    halters: /^swcore:halter_/,
    water: /^swcore:trough_water_(full|half|quarter)$/,
    feed: /^swcore:trough_feed_(full|half|quarter)$/,
    stalls: /^swem:([a-z_]+_stall_(horse|care)|pop_up_stall_[a-z_]+)$/
  }
  Object.keys(horse).forEach(k => event.add('projectages:quest/horse_' + k, horse[k]))
})
