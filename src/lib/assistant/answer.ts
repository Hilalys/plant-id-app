import { conditionId, conditionTitle, leafConditions } from '@/data/leafConditions';
import type { LeafCondition } from '@/data/leafConditions';
import { mushrooms } from '@/data/mushrooms';
import type { Mushroom } from '@/data/mushrooms';
import { plants } from '@/data/plants';
import type { Plant } from '@/data/plants';

/**
 * The AI Bot demo's answers. No model and no server: questions are
 * matched to the app's own plant, mushroom and leaf-problem notes on the
 * device. It never calls a plant or mushroom edible or safe to eat.
 */
export type AnswerBlock =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'list'; readonly title: string; readonly items: readonly string[] }
  | { readonly kind: 'warning'; readonly text: string };

export interface Answer {
  readonly blocks: readonly AnswerBlock[];
  readonly links: ReadonlyArray<{ readonly to: string; readonly label: string }>;
}

export const SUGGESTED_QUESTIONS = [
  'Is this plant toxic?',
  'Is this mushroom edible?',
  'What’s wrong with my plant?',
] as const;

export const NEVER_EAT =
  'Never eat, touch or give a pet any plant or mushroom based on this app or this chat. Some deadly mushrooms look ordinary. If someone may have eaten one, call poison control or emergency services right away.';

const has = (text: string, words: readonly string[]) => words.some((word) => text.includes(word));

const EAT_WORDS = ['edible', 'eat', 'eating', 'safe to', 'cook', 'taste', 'forage', 'tea'];
const TOXIC_WORDS = ['toxic', 'poison', 'pet', 'cat', 'dog', 'kid', 'child', 'baby', 'harm'];
const PROBLEM_WORDS = [
  'wrong',
  'yellow',
  'brown',
  'spot',
  'dying',
  'sick',
  'droop',
  'wilt',
  'disease',
  'blight',
  'mould',
  'mold',
  'pest',
];
const LIGHT_WORDS = ['light', 'sun', 'shade', 'window', 'dark'];
const WATER_WORDS = ['water', 'watering', 'thirsty', 'dry', 'soggy'];

function normalise(text: string): string {
  return ` ${text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9× ]+/g, ' ')} `;
}

/** The longest plant name found in the question ("monstera", "golden pothos"). */
export function findPlant(question: string): Plant | undefined {
  const text = normalise(question);
  let best: { plant: Plant; length: number } | undefined;
  for (const plant of plants) {
    const names = [plant.commonName, plant.scientificName, ...plant.otherNames];
    // The first word of a scientific name alone ("monstera") counts too.
    const genus = plant.scientificName.split(' ')[0];
    if (genus && genus.length > 4) names.push(genus);
    for (const name of names) {
      const key = normalise(name).trim();
      if (key.length > 2 && text.includes(` ${key} `) && key.length > (best?.length ?? 0)) {
        best = { plant, length: key.length };
      }
    }
  }
  return best?.plant;
}

export function findMushroom(question: string): Mushroom | undefined {
  const text = normalise(question);
  return mushrooms.find((mushroom) =>
    [mushroom.commonName, mushroom.scientificName].some((name) =>
      text.includes(` ${normalise(name).trim()} `),
    ),
  );
}

export function findConditions(question: string): LeafCondition[] {
  const text = normalise(question);
  return leafConditions.filter(
    (condition) =>
      text.includes(` ${normalise(condition.name).trim()} `) &&
      text.includes(` ${normalise(condition.crop).trim()}`),
  );
}

const plantLink = (plant: Plant) => ({
  to: `/plants/${plant.id}`,
  label: `${plant.commonName} page`,
});

function toxicityAnswer(plant: Plant): Answer {
  const { pets, people } = plant.toxicity;
  return {
    blocks: [
      { kind: 'text', text: `Here’s what the app’s notes say about ${plant.commonName}:` },
      { kind: 'list', title: 'Pets', items: [pets.text] },
      { kind: 'list', title: 'People', items: [people.text] },
      {
        kind: 'warning',
        text: 'A missing warning doesn’t make a plant safe. Keep plants away from pets and children, and call a vet or poison center if one is chewed.',
      },
    ],
    links: [plantLink(plant)],
  };
}

function careAnswer(plant: Plant, focus: 'light' | 'water' | 'all'): Answer {
  const items: AnswerBlock[] = [];
  if (focus !== 'water') items.push({ kind: 'list', title: 'Light', items: [plant.light.text] });
  if (focus !== 'light') items.push({ kind: 'list', title: 'Water', items: [plant.water.text] });
  if (focus === 'all') {
    items.push({ kind: 'list', title: 'Humidity', items: [plant.humidity.text] });
  }
  return {
    blocks: [
      {
        kind: 'text',
        text:
          focus === 'all'
            ? `${plant.commonName} (${plant.scientificName}): ${plant.summary}`
            : `Here’s a simple care guide for ${plant.commonName}:`,
      },
      ...items,
    ],
    links: [plantLink(plant), { to: '/tools/water', label: 'Water calculator' }],
  };
}

function mushroomAnswer(mushroom: Mushroom | undefined): Answer {
  const blocks: AnswerBlock[] = [{ kind: 'warning', text: NEVER_EAT }];
  if (mushroom) {
    blocks.push({
      kind: 'text',
      text: `${mushroom.commonName} (${mushroom.scientificName}): ${mushroom.dangerText}`,
    });
  } else {
    blocks.push({
      kind: 'text',
      text: 'No app, photo or chat can tell whether a wild mushroom is safe. The mushroom scan names possible matches only, as a starting point, and lists dangerous look-alikes.',
    });
  }
  return {
    blocks,
    links: mushroom
      ? [{ to: `/mushrooms/${mushroom.id}`, label: `${mushroom.commonName} page` }]
      : [{ to: '/categories/mushrooms', label: 'Mushrooms the app knows' }],
  };
}

function problemAnswer(conditions: readonly LeafCondition[], plant: Plant | undefined): Answer {
  if (conditions[0]) {
    const condition = conditions[0];
    return {
      blocks: [
        { kind: 'text', text: `${conditionTitle(condition)}: ${condition.signs}` },
        { kind: 'list', title: 'What to do', items: condition.steps },
      ],
      links: [{ to: `/diagnoses/${conditionId(condition)}`, label: conditionTitle(condition) }],
    };
  }
  return {
    blocks: [
      {
        kind: 'text',
        text: 'Most leaf trouble comes from watering. A few quick checks:',
      },
      {
        kind: 'list',
        title: 'Look for',
        items: [
          'Yellow lower leaves and soil that stays wet: too much water. Let the top few centimeters dry before watering again.',
          'Crispy brown edges or drooping in dry soil: too little water, or very dry air.',
          'Pale, stretched growth: too little light. Pale, scorched patches: too much direct sun.',
          'Spots, powder or tiny insects under the leaves: a disease or pests. Check the leaf with Diagnose.',
        ],
      },
      ...(plant
        ? [
            {
              kind: 'list' as const,
              title: `${plant.commonName} likes`,
              items: [plant.light.text, plant.water.text],
            },
          ]
        : []),
    ],
    links: [
      { to: '/scan?mode=diagnose', label: 'Check a leaf with Diagnose' },
      { to: '/diagnoses', label: 'Leaf problems' },
      ...(plant ? [plantLink(plant)] : []),
    ],
  };
}

const askWhich = (example: string): Answer => ({
  blocks: [
    {
      kind: 'text',
      text: `Which plant? Name it in your question, for example “${example}”. Or scan it: its page shows the warnings on the first tab.`,
    },
  ],
  links: [{ to: '/scan', label: 'Scan a plant' }],
});

/** Answers a question from the app's own notes. */
export function answerQuestion(question: string): Answer {
  const text = normalise(question);
  const plant = findPlant(question);
  const mushroom = findMushroom(question);
  const conditions = findConditions(question);

  // Edibility first, whatever else was asked: never a yes.
  if (has(text, ['mushroom', 'fungus', 'fungi', 'toadstool']) || mushroom) {
    if (has(text, EAT_WORDS) || has(text, TOXIC_WORDS) || mushroom) return mushroomAnswer(mushroom);
  }
  if (has(text, EAT_WORDS)) {
    return {
      blocks: [
        { kind: 'warning', text: NEVER_EAT },
        ...(plant ? toxicityAnswer(plant).blocks.slice(1, 3) : []),
      ],
      links: plant ? [plantLink(plant)] : [],
    };
  }
  if (conditions.length > 0 || has(text, PROBLEM_WORDS)) return problemAnswer(conditions, plant);
  if (has(text, TOXIC_WORDS))
    return plant ? toxicityAnswer(plant) : askWhich('Is monstera toxic to cats?');
  if (plant && has(text, LIGHT_WORDS) && has(text, WATER_WORDS)) return careAnswer(plant, 'all');
  if (plant && has(text, LIGHT_WORDS)) return careAnswer(plant, 'light');
  if (plant && has(text, WATER_WORDS)) return careAnswer(plant, 'water');
  if (plant) return careAnswer(plant, 'all');
  return {
    blocks: [
      {
        kind: 'text',
        text: 'I’m a demo that answers from this app’s own notes: care for its 168 plants, pet and people warnings, the mushrooms it knows and 26 leaf problems. Try naming a plant, like “How much light does a snake plant need?”',
      },
    ],
    links: [{ to: '/search', label: 'Search plants' }],
  };
}

/** The answer as plain text, for the history list and screen readers. */
export function answerText(answer: Answer): string {
  return answer.blocks
    .map((block) =>
      block.kind === 'list' ? `${block.title}: ${block.items.join(' ')}` : block.text,
    )
    .join(' ');
}
