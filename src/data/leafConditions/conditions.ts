import type { LeafCondition } from './types';

// Steps several conditions share, so the advice reads the same everywhere.
const REMOVE_LEAVES =
  'Pick off the worst leaves and put them in the bin, not the compost, so the problem doesn’t come back next year.';
const DRY_LEAVES =
  'Water the soil, not the leaves, and in the morning, so leaves dry quickly. Wet leaves let it spread.';
const AIR_FLOW =
  'Give plants room and trim crowded growth so air moves between them and leaves dry faster.';
const CLEAR_DEBRIS = 'Clear fallen leaves and old plant parts at the end of the season.';
const ROTATE =
  'Next year, grow this crop (and its relatives) in a different spot for two or three years.';
const ASK_LOCAL =
  'If it keeps spreading, ask a local garden center or extension service which treatments are allowed where you live.';
const CLEAN_TOOLS = 'Wash your hands and wipe tools after touching sick plants.';

/** The 26 problems in labels.txt, in the model's order. Our own words. */
export const leafConditions: readonly LeafCondition[] = [
  {
    label: 'Apple___Apple_scab',
    name: 'Apple scab',
    crop: 'Apple',
    cause: 'fungus',
    severity: 'moderate',
    signs:
      'Olive-green to brown, velvety spots on the leaves that turn dark and corky; leaves may yellow and drop early.',
    steps: [REMOVE_LEAVES, CLEAR_DEBRIS, AIR_FLOW, ASK_LOCAL],
  },
  {
    label: 'Apple___Black_rot',
    name: 'Black rot',
    crop: 'Apple',
    cause: 'fungus',
    severity: 'moderate',
    signs:
      'Small purple specks that grow into brown spots with a purple edge, often with rings like a frog’s eye.',
    steps: [
      'Cut out dead branches and any shrivelled fruit left on the tree, where the fungus waits for spring.',
      REMOVE_LEAVES,
      ASK_LOCAL,
    ],
  },
  {
    label: 'Apple___Cedar_apple_rust',
    name: 'Cedar apple rust',
    crop: 'Apple',
    cause: 'fungus',
    severity: 'mild',
    signs:
      'Bright yellow-orange spots on top of the leaves, with small tufts or cups underneath later in summer.',
    steps: [
      'The fungus spends half its life on nearby junipers (red cedars). Look for brown galls on them and cut those off in late winter.',
      REMOVE_LEAVES,
      'When planting new apples, choose a variety that resists rust.',
    ],
  },
  {
    label: 'Cherry_(including_sour)___Powdery_mildew',
    name: 'Powdery mildew',
    crop: 'Cherry',
    cause: 'fungus',
    severity: 'mild',
    signs: 'A white, flour-like coating on young leaves; leaves may curl, pucker or turn pale.',
    steps: [AIR_FLOW, REMOVE_LEAVES, 'Go easy on fertilizer: soft new growth is where it starts.'],
  },
  {
    label: 'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot',
    name: 'Gray leaf spot',
    crop: 'Corn',
    cause: 'fungus',
    severity: 'moderate',
    signs:
      'Long, narrow, gray to tan patches with straight sides that run between the leaf veins, starting on lower leaves.',
    steps: [CLEAR_DEBRIS, ROTATE, 'Choose a resistant variety next time.'],
  },
  {
    label: 'Corn_(maize)___Common_rust_',
    name: 'Common rust',
    crop: 'Corn',
    cause: 'fungus',
    severity: 'mild',
    signs:
      'Small, raised, cinnamon-brown pustules on both sides of the leaf that leave a rusty powder on your finger.',
    steps: [
      'It’s common and often mild. Keep an eye on whether it reaches the top leaves.',
      'Choose a resistant variety next time.',
      ASK_LOCAL,
    ],
  },
  {
    label: 'Corn_(maize)___Northern_Leaf_Blight',
    name: 'Northern leaf blight',
    crop: 'Corn',
    cause: 'fungus',
    severity: 'moderate',
    signs: 'Long, cigar-shaped, gray-green to tan patches, often 3 to 15 cm long.',
    steps: [CLEAR_DEBRIS, ROTATE, 'Choose a resistant variety next time.'],
  },
  {
    label: 'Grape___Black_rot',
    name: 'Black rot',
    crop: 'Grape',
    cause: 'fungus',
    severity: 'severe',
    signs:
      'Round, reddish-brown spots with a dark edge and tiny black dots inside; grapes later shrivel into hard black “mummies”.',
    steps: [
      'Remove shrivelled grapes from the vine and the ground: they carry it to next year.',
      AIR_FLOW,
      ASK_LOCAL,
    ],
  },
  {
    label: 'Grape___Esca_(Black_Measles)',
    name: 'Esca (black measles)',
    crop: 'Grape',
    cause: 'fungus',
    severity: 'severe',
    signs:
      'Yellow or red stripes between the veins that dry to brown, making a “tiger stripe” pattern; grapes may get dark spots.',
    steps: [
      'It lives inside the wood, so leaves only show the symptoms. Cut out dead wood in dry weather.',
      CLEAN_TOOLS,
      ASK_LOCAL,
    ],
  },
  {
    label: 'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)',
    name: 'Leaf blight',
    crop: 'Grape',
    cause: 'fungus',
    severity: 'mild',
    signs: 'Irregular dark red-brown spots that join into dry patches, mostly on older leaves.',
    steps: [REMOVE_LEAVES, AIR_FLOW, CLEAR_DEBRIS],
  },
  {
    label: 'Orange___Haunglongbing_(Citrus_greening)',
    name: 'Citrus greening',
    crop: 'Orange',
    cause: 'bacteria',
    severity: 'severe',
    signs:
      'Blotchy yellow patches that aren’t the same on both halves of the leaf; fruit stays small, green and lopsided.',
    steps: [
      'There is no cure, and tiny insects (psyllids) spread it to other trees.',
      'In many places you must report it. Contact your local plant health or agriculture office before moving the tree or its cuttings.',
    ],
  },
  {
    label: 'Peach___Bacterial_spot',
    name: 'Bacterial spot',
    crop: 'Peach',
    cause: 'bacteria',
    severity: 'moderate',
    signs:
      'Small, angular, purple-brown spots that fall out and leave holes, so leaves look shot through.',
    steps: [
      'Keep the tree growing steadily with regular watering; stressed trees suffer more.',
      'Choose a resistant variety next time.',
      ASK_LOCAL,
    ],
  },
  {
    label: 'Pepper,_bell___Bacterial_spot',
    name: 'Bacterial spot',
    crop: 'Bell pepper',
    cause: 'bacteria',
    severity: 'moderate',
    signs:
      'Small, water-soaked spots that turn brown with a yellow ring; leaves may yellow and fall.',
    steps: [REMOVE_LEAVES, DRY_LEAVES, CLEAN_TOOLS, ROTATE],
  },
  {
    label: 'Potato___Early_blight',
    name: 'Early blight',
    crop: 'Potato',
    cause: 'fungus',
    severity: 'moderate',
    signs: 'Brown spots with rings like a target, starting on the oldest, lowest leaves.',
    steps: [REMOVE_LEAVES, DRY_LEAVES, ROTATE],
  },
  {
    label: 'Potato___Late_blight',
    name: 'Late blight',
    crop: 'Potato',
    cause: 'water-mould',
    severity: 'severe',
    signs:
      'Dark, wet-looking patches that spread fast in damp weather, sometimes with white fuzz underneath.',
    steps: [
      'Act quickly: it can spread through a garden in days. Remove affected plants and bag them.',
      'Don’t compost them or keep potatoes from them for planting.',
      DRY_LEAVES,
      ASK_LOCAL,
    ],
  },
  {
    label: 'Squash___Powdery_mildew',
    name: 'Powdery mildew',
    crop: 'Squash',
    cause: 'fungus',
    severity: 'mild',
    signs: 'White, powdery patches on the leaves that spread until whole leaves look dusted.',
    steps: [AIR_FLOW, REMOVE_LEAVES, 'Choose a resistant variety next time.'],
  },
  {
    label: 'Strawberry___Leaf_scorch',
    name: 'Leaf scorch',
    crop: 'Strawberry',
    cause: 'fungus',
    severity: 'mild',
    signs:
      'Many small purple spots that grow together until the leaf looks dry and burnt at the edges.',
    steps: [REMOVE_LEAVES, DRY_LEAVES, 'Replant in a fresh spot every few years.'],
  },
  {
    label: 'Tomato___Bacterial_spot',
    name: 'Bacterial spot',
    crop: 'Tomato',
    cause: 'bacteria',
    severity: 'moderate',
    signs: 'Small, dark, greasy-looking spots, sometimes with a yellow edge.',
    steps: [REMOVE_LEAVES, DRY_LEAVES, CLEAN_TOOLS, ROTATE],
  },
  {
    label: 'Tomato___Early_blight',
    name: 'Early blight',
    crop: 'Tomato',
    cause: 'fungus',
    severity: 'moderate',
    signs: 'Brown spots with rings like a target and a yellow edge, starting on the lowest leaves.',
    steps: [
      REMOVE_LEAVES,
      'Mulch the soil so rain doesn’t splash it onto the leaves.',
      DRY_LEAVES,
      ROTATE,
    ],
  },
  {
    label: 'Tomato___Late_blight',
    name: 'Late blight',
    crop: 'Tomato',
    cause: 'water-mould',
    severity: 'severe',
    signs:
      'Large, dark, wet-looking patches that spread fast in damp weather, sometimes with white fuzz underneath.',
    steps: [
      'Act quickly: it can spread through a garden in days. Remove affected plants and bag them.',
      DRY_LEAVES,
      ASK_LOCAL,
    ],
  },
  {
    label: 'Tomato___Leaf_Mold',
    name: 'Leaf mold',
    crop: 'Tomato',
    cause: 'fungus',
    severity: 'mild',
    signs:
      'Pale yellow patches on top of the leaf with olive-green to gray fuzz underneath; common in greenhouses.',
    steps: [
      'Lower the humidity: open vents or doors and space plants out.',
      REMOVE_LEAVES,
      DRY_LEAVES,
    ],
  },
  {
    label: 'Tomato___Septoria_leaf_spot',
    name: 'Septoria leaf spot',
    crop: 'Tomato',
    cause: 'fungus',
    severity: 'moderate',
    signs:
      'Many small, round spots with a gray center and dark edge, starting on the lower leaves.',
    steps: [REMOVE_LEAVES, DRY_LEAVES, CLEAR_DEBRIS, ROTATE],
  },
  {
    label: 'Tomato___Spider_mites Two-spotted_spider_mite',
    name: 'Spider mites',
    crop: 'Tomato',
    cause: 'pest',
    severity: 'moderate',
    signs:
      'Fine yellow or white speckles on the leaves, and sometimes thin webbing underneath, in hot, dry weather.',
    steps: [
      'Look under the leaves with a magnifier: the mites are tiny dots that move.',
      'Rinse the undersides of the leaves with water; mites dislike damp.',
      REMOVE_LEAVES,
    ],
  },
  {
    label: 'Tomato___Target_Spot',
    name: 'Target spot',
    crop: 'Tomato',
    cause: 'fungus',
    severity: 'moderate',
    signs: 'Brown spots with faint rings and a light center, which can grow and join together.',
    steps: [REMOVE_LEAVES, AIR_FLOW, DRY_LEAVES],
  },
  {
    label: 'Tomato___Tomato_Yellow_Leaf_Curl_Virus',
    name: 'Yellow leaf curl virus',
    crop: 'Tomato',
    cause: 'virus',
    severity: 'severe',
    signs:
      'New leaves that are small, yellow at the edges and curled upward; the plant stays short.',
    steps: [
      'There is no cure. Remove the plant so whiteflies don’t carry the virus to others.',
      'Check the undersides of other plants’ leaves for whiteflies.',
      'Choose a resistant variety next time.',
    ],
  },
  {
    label: 'Tomato___Tomato_mosaic_virus',
    name: 'Mosaic virus',
    crop: 'Tomato',
    cause: 'virus',
    severity: 'severe',
    signs: 'Leaves mottled light and dark green like a mosaic, sometimes curled or narrow.',
    steps: [
      'There is no cure. Remove the plant and bag it.',
      'It spreads on hands and tools. ' + CLEAN_TOOLS,
      'Choose a resistant variety next time.',
    ],
  },
];
