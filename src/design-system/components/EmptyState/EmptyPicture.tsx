import { figmaImage } from '@/lib/images';
import styles from './EmptyState.module.css';

/** The potted plant is a cut-out; the other two are photos in a circle. */
const pictures = {
  plant: { path: 'search/no-results', className: styles.picture },
  leaf: { path: 'categories/diseases', className: styles.roundPicture },
  mushroom: { path: 'categories/mushrooms', className: styles.roundPicture },
} as const;

export type EmptyPictureName = keyof typeof pictures;

/** Hilal's picture for a screen with nothing to show. Decorative: the text next to it says it all. */
export function EmptyPicture({ name = 'plant' }: { name?: EmptyPictureName }) {
  const { path, className } = pictures[name];
  return <img src={figmaImage(path)} alt="" className={className} decoding="async" />;
}
