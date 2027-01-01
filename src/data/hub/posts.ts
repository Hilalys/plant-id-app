import type { SamplePost } from './types';

/**
 * Sample Hub posts. The people are fictional, with plant names so
 * nobody mistakes them for real users; the photos are the app's credited
 * plant photos. Care talk only: no post says a plant is safe, or edible.
 */
export const samplePosts: readonly SamplePost[] = [
  {
    id: 'kalanchoe-blooming',
    authorName: 'Rosa Thornbury',
    labels: [],
    text: 'Look who finally decided to show up! My kalanchoe is starting to bloom again after a whole winter of short days on the windowsill.',
    plantId: 'kalanchoe-blossfeldiana',
    photoAlt: 'A kalanchoe with clusters of small red flowers',
    likes: 2048,
    postedOn: '2026-12-18',
    comments: [
      {
        id: 'c1',
        authorName: 'Basil Fenn',
        text: 'What a color! Did you water less in autumn?',
      },
      {
        id: 'c2',
        authorName: 'Rosa Thornbury',
        text: 'A little less, and it had long dark nights in a spare room. It seems to like that.',
      },
    ],
  },
  {
    id: 'drainage-hole',
    authorName: 'Basil Fenn',
    labels: ['tips'],
    text: 'If your planter lacks a drainage hole, rotting is inevitable! A small but important detail: keep the plant in a plastic nursery pot inside the pretty one, and empty the outer pot after watering.',
    likes: 91,
    postedOn: '2026-12-17',
    comments: [
      {
        id: 'c1',
        authorName: 'Hazel Rootley',
        text: 'Learned this the hard way with my first peace lily.',
      },
    ],
  },
  {
    id: 'yellow-leaves',
    authorName: 'Fern Ashdown',
    labels: ['qa', 'help'],
    text: 'Why are these leaves turning yellow? It sits in the shade and I water it once a week. Any ideas?',
    plantId: 'monstera-deliciosa',
    photoAlt: 'A monstera with large split leaves',
    likes: 273,
    postedOn: '2026-12-16',
    comments: [
      {
        id: 'c1',
        authorName: 'Hazel Rootley',
        text: 'In shade, once a week can be too much. Let the top few centimeters dry out before you water again.',
      },
      {
        id: 'c2',
        authorName: 'Rowan Greenleaf',
        text: 'Check the roots too. Soft, dark roots mean the soil has stayed wet for too long.',
      },
    ],
  },
  {
    id: 'geranium-first-bloom',
    authorName: 'Hazel Rootley',
    labels: [],
    text: 'My geranium bloomed for the first time this morning. Three months of patience and a sunny windowsill!',
    plantId: 'pelargonium-x-hortorum',
    photoAlt: 'A geranium with round clusters of flowers',
    likes: 92,
    postedOn: '2026-12-15',
    comments: [],
  },
  {
    id: 'succulents-summer',
    authorName: 'Juniper Vale',
    labels: ['qa'],
    text: 'Is it okay to water succulents every week in summer?',
    likes: 86,
    postedOn: '2026-12-14',
    comments: [
      {
        id: 'c1',
        authorName: 'Basil Fenn',
        text: 'Only if the soil is completely dry by then. In a hot, bright spot it might be; in a cool room, much less often.',
      },
    ],
  },
  {
    id: 'repot-one-size',
    authorName: 'Rowan Greenleaf',
    labels: ['tips'],
    text: 'Repot in spring, when roots start circling the pot. Go up just one size: a pot that is too big stays wet for too long.',
    likes: 154,
    postedOn: '2026-12-12',
    comments: [],
  },
  {
    id: 'new-kitten',
    authorName: 'Sage Willowby',
    labels: ['qa', 'help'],
    text: 'New kitten in the house! How do I find out which of my plants to move out of reach?',
    likes: 64,
    postedOn: '2026-12-11',
    comments: [
      {
        id: 'c1',
        authorName: 'Fern Ashdown',
        text: 'Open each plant’s page in the app: the pet warning is on the first tab. A plant without a warning still isn’t a snack, so keep them all out of reach if you can.',
      },
      {
        id: 'c2',
        authorName: 'Juniper Vale',
        text: 'And if a pet chews something, call your vet straight away, even if it seems fine.',
      },
    ],
  },
  {
    id: 'pinch-basil',
    authorName: 'Fern Ashdown',
    labels: ['tips'],
    text: 'Pinch the tips of basil just above a pair of leaves. It grows bushy instead of tall and floppy.',
    plantId: 'ocimum-basilicum',
    photoAlt: 'A basil plant with bright green leaves',
    likes: 312,
    postedOn: '2026-12-10',
    comments: [],
  },
];
