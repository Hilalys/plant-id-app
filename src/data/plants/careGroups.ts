import type { CareGroup, CareGroupId } from './types';

/*
 * What plants of one kind have in common: soil, feeding, repotting,
 * upkeep and usual problems. Each plant adds its own numbers and facts in
 * profiles.ts. General advice in our own words.
 */

const FEED_GROWING_SEASON = 'Monthly, spring to summer';
const WINTER_REST =
  'Stop in autumn and winter, when it grows slowly: feed the roots can’t use builds up as salt in the soil.';

export const careGroups: Record<CareGroupId, CareGroup> = {
  aroid: {
    temperature: [18, 27],
    warmth: 'Below about 13 °C the leaves suffer, so keep it off cold windowsills in winter.',
    soil: {
      label: 'Loose and chunky',
      text: 'Mix potting soil with bark and perlite, so water runs through and air reaches the roots.',
    },
    feeding: {
      label: FEED_GROWING_SEASON,
      text: `Give a balanced liquid feed at half strength about once a month from spring to late summer. ${WINTER_REST}`,
    },
    repotting: {
      label: 'Every 1–2 years',
      text: 'Move it up one pot size in spring, when roots circle the pot or grow out of the holes.',
    },
    upkeep:
      'Cut long stems just above a leaf to keep it full. Wipe dust off the leaves with a damp cloth, and turn the pot now and then.',
    problems:
      'Yellow, soft leaves usually mean wet roots. Brown, crispy edges mean dry air or dry soil.',
  },
  foliage: {
    temperature: [18, 26],
    warmth: 'It dislikes cold drafts and sudden changes; below about 13 °C the leaves suffer.',
    soil: {
      label: 'Light, holds moisture',
      text: 'Use potting soil with some perlite, so it stays moist without getting heavy.',
    },
    feeding: {
      label: FEED_GROWING_SEASON,
      text: `Give a balanced liquid feed at half strength about once a month from spring to late summer. ${WINTER_REST}`,
    },
    repotting: {
      label: 'Every 1–2 years',
      text: 'Repot in spring when roots fill the pot. One size larger is enough: a pot that is too big stays wet.',
    },
    upkeep: 'Trim off brown or yellow leaves at the base, and turn the pot so all sides get light.',
    problems:
      'Crispy edges mean dry air or hard water. Drooping with wet soil means the roots are rotting.',
  },
  'woody-indoor': {
    temperature: [16, 27],
    warmth: 'Keep it in one place, away from radiators, doors and cold drafts.',
    soil: {
      label: 'Free-draining',
      text: 'Use potting soil with a third of perlite or bark, in a pot heavy enough not to tip over.',
    },
    feeding: {
      label: FEED_GROWING_SEASON,
      text: `Give a balanced liquid feed about once a month from spring to late summer. ${WINTER_REST}`,
    },
    repotting: {
      label: 'Every 2–3 years',
      text: 'Repot in spring. When the plant is too big to move, replace the top 5 cm of soil instead.',
    },
    upkeep:
      'Cut stems back in spring to control the height; new shoots grow just below the cut. Dust the leaves so they catch more light.',
    problems:
      'Sudden leaf drop usually follows a move, a draft or uneven watering. Keep conditions steady and it recovers.',
  },
  palm: {
    temperature: [18, 27],
    warmth: 'Below about 13 °C growth stops, and cold drafts brown the leaves.',
    soil: {
      label: 'Rich, drains well',
      text: 'Use potting soil with some sand or perlite. Palms rot when their roots stand in water.',
    },
    feeding: {
      label: FEED_GROWING_SEASON,
      text: `Use a palm or balanced liquid feed about once a month from spring to late summer. ${WINTER_REST}`,
    },
    repotting: {
      label: 'Every 2–3 years',
      text: 'Palms like a snug pot and dislike having their roots disturbed. Repot in spring, only when it is packed.',
    },
    upkeep:
      'Cut off fronds only when they are fully brown. Never cut the growing tip: that stem won’t grow again.',
    problems: 'Brown tips mean dry air, dry soil or salt from too much feed.',
  },
  'indoor-fern': {
    temperature: [16, 24],
    warmth: 'Keep it away from radiators and hot, dry rooms.',
    soil: {
      label: 'Airy, stays moist',
      text: 'Use a peat-free mix with fine bark or coir, which holds water but never packs down.',
    },
    feeding: {
      label: 'Monthly at half strength',
      text: `Ferns burn easily. Give half-strength liquid feed about once a month from spring to late summer. ${WINTER_REST}`,
    },
    repotting: {
      label: 'Every 2 years',
      text: 'Repot in spring at the same depth, without covering the point the fronds grow from.',
    },
    upkeep: 'Cut old, brown fronds at the base to make room for new ones.',
    problems: 'Crispy fronds mean the air or the soil got too dry. Trim them; new ones follow.',
  },
  'garden-fern': {
    warmth: 'Shelter it from drying wind and hot afternoon sun.',
    soil: {
      label: 'Moist, full of leaf mold',
      text: 'Dig in plenty of compost or leaf mold. Woodland soil that never bakes dry is ideal.',
    },
    feeding: {
      label: 'Compost once a year',
      text: 'Spread a layer of compost or leaf mold around it in spring. It rarely needs anything else.',
    },
    repotting: {
      label: 'In pots: every 2–3 years',
      text: 'In the ground it can stay put for many years. In a pot, move it to fresh soil in spring.',
    },
    upkeep: 'Cut away the tired old fronds in late winter, just before the new ones uncurl.',
    problems:
      'It has few troubles in damp shade. Scorched, brown fronds mean too much sun or too little water.',
  },
  succulent: {
    temperature: [15, 27],
    warmth:
      'A cooler, dry rest in winter suits it, but keep it above about 10 °C and away from frost.',
    soil: {
      label: 'Gritty, dries fast',
      text: 'Use cactus soil, or mix potting soil half and half with perlite or coarse grit. The pot needs a hole.',
    },
    feeding: {
      label: 'Once or twice a year',
      text: 'It lives on little. Give a weak cactus feed once in spring and once in summer, and none in winter.',
    },
    repotting: {
      label: 'Every 2–3 years',
      text: 'Repot in spring into dry soil, then wait about a week before watering so damaged roots can heal.',
    },
    upkeep:
      'Pull off dried leaves at the base, where pests hide, and turn the pot for even growth.',
    problems:
      'Mushy, see-through leaves mean too much water. A stretched, pale plant is asking for more light.',
  },
  'desert-cactus': {
    temperature: [18, 32],
    warmth: 'A cool, dry winter at about 10 °C helps it flower. Keep it away from frost.',
    soil: {
      label: 'Gritty, dries fast',
      text: 'Use cactus soil with extra grit or perlite, in a pot with a hole that is only a little wider than the plant.',
    },
    feeding: {
      label: '2–3 times each summer',
      text: 'Give a cactus feed two or three times between spring and late summer, and none in winter.',
    },
    repotting: {
      label: 'Every 2–4 years',
      text: 'Repot in spring with thick gloves or folded paper. Wait about a week before watering again.',
    },
    upkeep: 'Brush off dust with a soft brush, and turn the pot a little every few weeks.',
    problems:
      'A soft or brown base is rot from too much water. Corky brown patches low down are normal with age.',
  },
  'forest-cactus': {
    temperature: [15, 24],
    warmth: 'Cool nights in autumn, at about 12 to 15 °C, help it form buds.',
    soil: {
      label: 'Airy, drains well',
      text: 'Mix potting soil with bark and perlite. In the wild it grows on trees, not in sand.',
    },
    feeding: {
      label: FEED_GROWING_SEASON,
      text: 'Give a balanced feed at half strength once a month from spring to late summer. Stop before the buds form.',
    },
    repotting: {
      label: 'Every 3–4 years',
      text: 'It flowers best in a snug pot. Repot after flowering, only when it is packed with roots.',
    },
    upkeep:
      'Twist off a segment or two from each stem after flowering, so it branches and stays full.',
    problems:
      'Buds drop when the plant is moved, chilled or left dry. Limp segments mean dry or rotting roots.',
  },
  'waxy-vine': {
    temperature: [16, 27],
    warmth: 'A slightly cooler, drier winter helps it flower; keep it above about 10 °C.',
    soil: {
      label: 'Very airy',
      text: 'Mix potting soil with plenty of bark and perlite, so the roots dry quickly.',
    },
    feeding: {
      label: FEED_GROWING_SEASON,
      text: `Give a liquid feed at half strength once a month from spring to late summer. ${WINTER_REST}`,
    },
    repotting: {
      label: 'Every 3–4 years',
      text: 'It likes a snug pot, and flowers better in one. Repot only when it dries out within a day or two.',
    },
    upkeep:
      'Leave the long bare stems and old flower stalks: leaves and new flowers grow from them.',
    problems: 'Wrinkled leaves mean dry or damaged roots. Check the soil before you water more.',
  },
  'indoor-flower': {
    temperature: [16, 24],
    warmth: 'Steady warmth keeps it growing; cold drafts and hot radiators make buds drop.',
    soil: {
      label: 'Light, drains well',
      text: 'Use fresh potting soil with some perlite, so it stays lightly moist and never soggy.',
    },
    feeding: {
      label: 'Every 2 weeks in flower',
      text: `Give a feed for flowering plants every two weeks while it grows and blooms. ${WINTER_REST}`,
    },
    repotting: {
      label: 'Every 1–2 years',
      text: 'Repot after flowering into fresh soil. A slightly snug pot gives more flowers.',
    },
    upkeep: 'Pinch off faded flowers, so the plant puts its strength into new buds.',
    problems: 'Few flowers usually means too little light. Gray, fuzzy mold means damp, still air.',
  },
  'soft-herb': {
    warmth: 'It grows best in mild weather; heat makes it flower and stop making leaves.',
    soil: {
      label: 'Rich and moist',
      text: 'Use fresh potting soil or garden soil with compost, deep enough for the roots.',
    },
    feeding: {
      label: 'Lightly, every 3–4 weeks',
      text: 'In a pot, give a weak liquid feed every three to four weeks while it grows. Too much makes soft leaves with little scent.',
    },
    repotting: {
      label: 'Fresh soil every spring',
      text: 'Give plants that live for years fresh soil each spring. Sow the short-lived ones again instead.',
    },
    upkeep: 'Pick often, from the top, and pinch off flower buds to keep new leaves coming.',
    problems: 'Tall, thin stems mean too little light. Yellow leaves mean soggy or worn-out soil.',
  },
  'dry-herb': {
    warmth: 'It loves heat and sun. Cold together with wet soil does more harm than cold alone.',
    soil: {
      label: 'Poor and gritty',
      text: 'Mix potting soil with a third of grit or sand. Rich, wet soil makes it weak and short-lived.',
    },
    feeding: {
      label: 'Once in spring',
      text: 'One light feed in spring is enough. Too much makes soft growth with less scent.',
    },
    repotting: {
      label: 'In pots: every 2 years',
      text: 'Repot in spring in a clay pot, which lets the soil dry faster.',
    },
    upkeep:
      'Trim it lightly after flowering to keep it bushy. Don’t cut into old, bare wood, which may not grow back.',
    problems: 'Gray, limp shoots usually mean wet roots. Move it to a drier, sunnier spot.',
  },
  'fruiting-crop': {
    temperature: [18, 28],
    warmth: 'Plant it out only when frost is over and nights stay above about 10 °C.',
    soil: {
      label: 'Rich and deep',
      text: 'Dig in plenty of compost, or use a large pot of fresh potting soil that holds moisture.',
    },
    feeding: {
      label: 'Weekly once it fruits',
      text: 'Start with compost in the soil. From the first small fruits, give a tomato feed about once a week.',
    },
    repotting: {
      label: 'Not needed: one season',
      text: 'Move seedlings into a bigger pot once, then into their final place. Start with new plants next year.',
    },
    upkeep: 'Tie stems to a support as they grow, and pick ripe fruit often so more follows.',
    problems:
      'Flowers that drop mean cold, heat or dry soil. White, dusty leaves are mildew: give more air and water the soil, not the leaves.',
  },
  'cool-crop': {
    temperature: [10, 22],
    warmth: 'It likes cool weather. Summer heat makes it bolt or turn tough.',
    soil: {
      label: 'Fine, loose, moist',
      text: 'Rake the soil until it is loose and free of stones, and mix in old compost.',
    },
    feeding: {
      label: 'Compost before sowing',
      text: 'Old compost dug in before sowing is usually enough. Feed once halfway if growth slows.',
    },
    repotting: {
      label: 'Not needed: one season',
      text: 'Sow it where it will grow, and thin the seedlings so each one has room.',
    },
    upkeep:
      'Pull weeds while they are small, and sow a little every few weeks for a longer harvest.',
    problems:
      'A plant that shoots up to flower was too hot or too dry. Sow again when it is cooler.',
  },
  'soft-fruit': {
    warmth: 'It needs a cold winter to flower well in spring.',
    soil: {
      label: 'Rich, drains well',
      text: 'Dig in compost before planting, and cover the soil with mulch to keep it moist.',
    },
    feeding: {
      label: 'Once in early spring',
      text: 'Give a feed for fruit plants in early spring, and a layer of compost over the roots.',
    },
    repotting: {
      label: 'In pots: every 2–3 years',
      text: 'In the ground it stays put. In a pot, give it fresh soil in late winter.',
    },
    upkeep:
      'Remove old, tired stems each year so young ones get light, and use a net to keep birds off.',
    problems:
      'Gray, fuzzy fruit is mold from damp, still air. Pick it off and give the plants more space.',
  },
  groundcover: {
    warmth: 'Once its roots are settled it copes with normal winters outdoors.',
    soil: {
      label: 'Normal garden soil',
      text: 'Any soil that doesn’t dry out for long will do. Loosen it and add compost before planting.',
    },
    feeding: {
      label: 'Compost once a year',
      text: 'A thin layer of compost in spring is enough.',
    },
    repotting: {
      label: 'In pots: every 2 years',
      text: 'In the ground, lift and divide it every few years when the middle gets bare.',
    },
    upkeep: 'Trim it after flowering, and cut runners that spread further than you want.',
    problems:
      'Bare patches mean too much shade, drought or foot traffic. Fill them with rooted pieces from the edge.',
  },
  'dry-groundcover': {
    warmth: 'It loves full sun. Wet soil in winter is a bigger danger than the cold.',
    soil: {
      label: 'Poor, drains fast',
      text: 'Choose a sunny slope, wall or gravel bed. Mix grit into heavy soil.',
    },
    feeding: {
      label: 'Hardly ever',
      text: 'It does best in lean soil. Feed makes it soft and shortens its life.',
    },
    repotting: {
      label: 'In pots: every 2–3 years',
      text: 'Use a shallow, wide pot with a hole and gritty soil.',
    },
    upkeep: 'Shear it lightly after flowering, which keeps the mat dense.',
    problems: 'Brown, mushy patches mean the soil stays too wet. Cut them out and add grit.',
  },
  shrub: {
    warmth: 'Plant it in autumn or spring, so the roots settle before frost or heat.',
    soil: {
      label: 'Fertile, drains well',
      text: 'Dig a wide hole, mix in compost and cover the soil with mulch.',
    },
    feeding: {
      label: 'Once in spring',
      text: 'Give a slow-release feed and a layer of compost in early spring.',
    },
    repotting: {
      label: 'In pots: every 2–3 years',
      text: 'In the ground it stays put. In a large pot, repot in early spring, or replace the top layer of soil.',
    },
    upkeep:
      'Cut out dead and crossing branches. Prune spring bloomers right after flowering and summer bloomers in early spring.',
    problems: 'No flowers often means it was pruned at the wrong time or stands in too much shade.',
  },
  'acid-shrub': {
    warmth: 'Shelter the buds from frost and from hard morning sun after a cold night.',
    soil: {
      label: 'Acidic, moist',
      text: 'Use soil for azaleas or rhododendrons. In chalky soil the leaves turn yellow, so grow it in a pot there.',
    },
    feeding: {
      label: 'Twice, spring to summer',
      text: 'Give a feed for acid-loving plants in spring and again after flowering. Water with rain water if yours is hard.',
    },
    repotting: {
      label: 'In pots: every 2–3 years',
      text: 'Repot after flowering in fresh acidic soil. The roots are shallow, so don’t plant it deeper than before.',
    },
    upkeep:
      'Snap off faded flowers and shape it lightly right after flowering, before new buds form.',
    problems: 'Yellow leaves with green veins mean the soil is not acidic enough.',
  },
  tree: {
    warmth: 'Young trees need shelter from strong wind and late frost.',
    soil: {
      label: 'Deep, drains well',
      text: 'Loosen a wide area before planting, and keep the base of the trunk level with the soil.',
    },
    feeding: {
      label: 'Compost in spring',
      text: 'Young trees like a ring of compost in spring, kept a hand’s width from the trunk. Old ones rarely need any.',
    },
    repotting: {
      label: 'In pots: every 2–3 years',
      text: 'In the ground it stays put. Young or bonsai trees in pots need fresh soil in early spring.',
    },
    upkeep:
      'Water a new tree deeply through its first two summers. Prune lightly, and only when it needs shaping.',
    problems: 'Brown leaf edges in summer usually mean drought or hot wind.',
  },
  'pot-tree': {
    warmth: 'Spend the summer outdoors and the winter in a bright, cool, frost-free place.',
    soil: {
      label: 'Drains very well',
      text: 'Use soil for citrus or Mediterranean plants, with a layer of grit, in a pot with a hole.',
    },
    feeding: {
      label: 'Every 2 weeks in summer',
      text: 'Give a citrus or balanced feed every two weeks from spring to late summer, and little in winter.',
    },
    repotting: {
      label: 'Every 2–3 years',
      text: 'Repot in early spring, one size larger. Refresh the top layer of soil in the years between.',
    },
    upkeep: 'Shape it in early spring, and remove shoots that grow from below the main branches.',
    problems: 'Leaf drop in winter means warm, dry air with too little light, or wet roots.',
  },
};
