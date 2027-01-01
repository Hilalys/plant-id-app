import type { BlogPost } from './types';

/** Hub blog posts, titled as in Hilal's frame, written in our own words. */
export const blogPosts: readonly BlogPost[] = [
  {
    id: 'easy-plants-for-beginners',
    title: 'Easy Plants for Beginners',
    summary: 'Five forgiving houseplants that cope with a missed watering or a darker corner.',
    authorName: 'Rowan Greenleaf',
    minutes: 3,
    image: { plantId: 'epipremnum-aureum' },
    sections: [
      {
        heading: 'Start with forgiving plants',
        paragraphs: [
          'Some plants tell you what they need and forgive mistakes. Golden pothos droops when it’s thirsty and perks up after a drink. Snake plants and ZZ plants store water, so a forgotten week is no drama.',
          'Spider plants grow fast and make babies you can root in water. Peace lilies flower in modest light and wilt clearly when they want water.',
        ],
      },
      {
        heading: 'Check before you bring one home',
        paragraphs: [
          'Several easy plants are toxic to cats and dogs, and some irritate skin or mouths. Open the plant’s page in the app: the pet and people warnings are on the first tab. A plant without a warning still shouldn’t be chewed.',
        ],
      },
      {
        heading: 'The one habit that matters',
        paragraphs: [
          'Feel the soil before you water. Most beginner plants are lost to too much water, not too little.',
        ],
      },
    ],
    relatedPlants: [
      'epipremnum-aureum',
      'dracaena-trifasciata',
      'zamioculcas-zamiifolia',
      'chlorophytum-comosum',
      'spathiphyllum-wallisii',
    ],
  },
  {
    id: 'when-to-water-plants',
    title: 'When to Water Plants',
    summary: 'Water by the soil, not the calendar. Three quick checks that work for most plants.',
    authorName: 'Basil Fenn',
    minutes: 2,
    image: { figmaImage: 'care-tools/water-calculator-result' },
    sections: [
      {
        heading: 'Feel, lift, look',
        paragraphs: [
          'Push a finger a few centimeters into the soil. Dry? Most leafy plants want water now; succulents can wait until it is dry all the way down.',
          'Lift the pot after a good watering and again a few days later. You’ll soon feel when it is light and ready.',
          'Drooping or wrinkled leaves mean thirst. Yellow lower leaves and soil that stays dark and wet mean too much.',
        ],
      },
      {
        heading: 'Seasons change everything',
        paragraphs: [
          'Plants drink much less in winter, when days are short and growth slows. A weekly habit in summer can drown a plant in December.',
        ],
      },
    ],
    relatedPlants: ['aloe-vera', 'monstera-deliciosa'],
    tool: { to: '/tools/water', label: 'Open the Water calculator' },
  },
  {
    id: 'wild-plant-first-aid',
    title: 'Wild Plant First Aid',
    summary: 'What to do if someone touches, chews or swallows a plant or mushroom.',
    authorName: 'Sage Willowby',
    minutes: 2,
    image: { plantId: 'nerium-oleander' },
    sections: [
      {
        heading: 'If it was swallowed',
        paragraphs: [
          'Call poison control or emergency services straight away, even before any signs start. Some poisons, from mushrooms especially, take hours to show.',
          'Don’t make anyone vomit unless the poison center tells you to. Keep a piece of the plant or mushroom, or a clear photo, to show them.',
        ],
      },
      {
        heading: 'If it touched skin or eyes',
        paragraphs: [
          'Rinse with plenty of clean water. Sap from some plants burns or blisters skin, especially in sunlight; get medical help if it does.',
        ],
      },
      {
        heading: 'Pets',
        paragraphs: [
          'If a pet chews a plant, call your vet or an animal poison line, and bring the plant’s name. The app can help you name it, but never wait to see if a pet seems fine.',
        ],
      },
      {
        heading: 'Never treat with wild plants',
        paragraphs: [
          'Don’t use wild plants as remedies based on an app, a post or this article. Look-alikes can be deadly.',
        ],
      },
    ],
    relatedPlants: ['nerium-oleander'],
  },
];
