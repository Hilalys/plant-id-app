import type { PestId, PropagationId, Tip } from './types';

export const propagation: Record<PropagationId, Tip> = {
  stem: {
    label: 'Stem cuttings',
    text: 'Cut a healthy piece just below a leaf joint, remove the lowest leaves, and root it in water or moist soil.',
  },
  'woody-stem': {
    label: 'Woody cuttings',
    text: 'In summer, cut 10 cm from a shoot that is just turning firm. Root it in gritty, moist soil in the shade.',
  },
  leaf: {
    label: 'Leaf cuttings',
    text: 'Take a whole, healthy leaf, let the cut dry, and set it on or in barely moist soil until it roots.',
  },
  division: {
    label: 'Division',
    text: 'In spring, lift the plant and split the clump into pieces that each have roots and shoots.',
  },
  offsets: {
    label: 'Offsets',
    text: 'Small new plants grow around the base. Separate one when it has a few roots of its own.',
  },
  seed: {
    label: 'Seed',
    text: 'Sow in fresh, moist seed soil, in a bright place, and keep it evenly moist until it sprouts.',
  },
  layering: {
    label: 'Layering',
    text: 'Pin a low stem onto moist soil. Cut it free once it has roots of its own.',
  },
  'air-layering': {
    label: 'Air layering',
    text: 'Nick a stem, wrap the spot in damp moss and film, and cut below it when you see roots.',
  },
  spores: {
    label: 'Spores',
    text: 'Dust ripe spores from the underside of a frond onto damp, clean soil under a lid. It takes months.',
  },
  runners: {
    label: 'Runners',
    text: 'Long stems root where they touch the soil. Cut a rooted piece free and plant it.',
  },
  plantlets: {
    label: 'Baby plants',
    text: 'It grows small plants on its stems or leaves. Pin one onto moist soil until it roots, then cut it free.',
  },
  rhizome: {
    label: 'Rhizome pieces',
    text: 'Cut a piece of the creeping stem with roots and leaves on it, and pin it on top of moist soil.',
  },
  tubers: {
    label: 'Tubers',
    text: 'Plant healthy tubers from a garden shop. Each one grows into a new plant.',
  },
  sets: {
    label: 'Sets',
    text: 'Push small bulbs, called sets, into loose soil in spring with the tip just showing.',
  },
  grafting: {
    label: 'Grafting',
    text: 'It is joined onto the roots of a stronger plant, a job for growers. Buying a young plant is easier.',
  },
  suckers: {
    label: 'Suckers',
    text: 'New shoots come up from the roots. Dig one out with roots in late autumn and replant it.',
  },
};

export const pests: Record<PestId, Tip> = {
  'spider-mites': {
    label: 'Spider mites',
    text: 'Fine webs and pale dots, mostly in dry air. Rinse the leaves well, undersides too, and repeat weekly.',
  },
  mealybugs: {
    label: 'Mealybugs',
    text: 'White, cotton-like tufts where leaves meet the stem. Dab them with a cotton bud dipped in rubbing alcohol.',
  },
  scale: {
    label: 'Scale insects',
    text: 'Small brown bumps that don’t move, and sticky leaves. Scrape them off, then wipe with soapy water.',
  },
  aphids: {
    label: 'Aphids',
    text: 'Small green or black insects crowded on young shoots. Wash them off with a jet of water.',
  },
  thrips: {
    label: 'Thrips',
    text: 'Silvery streaks with tiny black specks. Cut off the worst leaves and hang a blue or yellow sticky trap.',
  },
  'fungus-gnats': {
    label: 'Fungus gnats',
    text: 'Tiny flies around the pot mean the soil stays too wet. Let the top dry out and use sticky traps.',
  },
  whitefly: {
    label: 'Whitefly',
    text: 'A cloud of tiny white flies when you touch the plant. Use yellow sticky traps and rinse the undersides.',
  },
  slugs: {
    label: 'Slugs and snails',
    text: 'Ragged holes and shiny trails. Pick them off in the evening, and water in the morning instead.',
  },
  'vine-weevil': {
    label: 'Vine weevils',
    text: 'Notched leaf edges, and wilting from grubs at the roots. Pick off the beetles at night and check the soil.',
  },
  caterpillars: {
    label: 'Caterpillars',
    text: 'Large holes and dark droppings. Pick them off by hand, or cover young plants with fine net.',
  },
  'flea-beetles': {
    label: 'Flea beetles',
    text: 'Many tiny round holes in young leaves. Keep the soil moist and cover seedlings with fine net.',
  },
  'root-flies': {
    label: 'Root flies',
    text: 'Grubs tunnel into the roots or bulb. Cover the bed with fine net from the day you sow.',
  },
  'leaf-miners': {
    label: 'Leaf miners',
    text: 'Pale, winding tracks inside the leaves. Pick off and bin the marked leaves.',
  },
  beetles: {
    label: 'Leaf beetles',
    text: 'Striped or shiny beetles and their grubs strip the leaves. Pick them off by hand, morning and evening.',
  },
};
