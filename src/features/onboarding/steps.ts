import { figmaImage } from '@/lib/images';

export type OnboardingStep = {
  title: string;
  body: string;
  /** Hilal's photo for the card, from her Figma frame. Decorative: the headline carries the message. */
  image: string;
};

/**
 * Four cards, as in Onboarding_1 (no paywall cards). Copy adjusted so it
 * doesn't promise certainty; mushrooms are back with mushroom mode;
 * card 4 is the community card, now that the Hub is built.
 */
export const onboardingSteps: readonly OnboardingStep[] = [
  {
    title: 'Identify Plants and Mushrooms from a Photo',
    body: 'Take a photo to see what it most likely is, and how sure the app is.',
    image: figmaImage('onboarding/onboarding-1'),
  },
  {
    title: 'Keep Your Plants Happy & Healthy',
    body: 'Get care reminders and simple care guides, so your plants thrive, not just survive.',
    image: figmaImage('onboarding/onboarding-2'),
  },
  {
    title: 'Turn Curiosity into Knowledge',
    body: "Found a wild mushroom or a plant you don't know? Snap a photo to learn what it might be.",
    image: figmaImage('onboarding/onboarding-3'),
  },
  {
    title: 'You’re Not Alone in This Jungle',
    body: 'Ask questions, get advice, and share your green journey with a friendly plant-loving community.',
    image: figmaImage('onboarding/onboarding-4'),
  },
];
