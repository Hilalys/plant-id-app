import { figmaImage } from '@/lib/images';

/**
 * Profile pictures of the Hub's fictional people: the ones in Hilal's
 * Hub frames, and one of the category covers for someone who shows a plant.
 */
const photos: Readonly<Record<string, string>> = {
  'Rosa Thornbury': 'avatars/esme-barry',
  'Basil Fenn': 'avatars/dereck-wilson',
  'Fern Ashdown': 'avatars/jing-he',
  'Hazel Rootley': 'avatars/shelly-canor',
  'Juniper Vale': 'avatars/succulents',
  'Rowan Greenleaf': 'avatars/jamie-harper',
  'Sage Willowby': 'avatars/george-white',
};

export function personPhoto(name: string): string | undefined {
  const path = photos[name];
  return path && figmaImage(path);
}
