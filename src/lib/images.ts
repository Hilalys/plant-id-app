/**
 * Web copy of one of Hilal's Figma images: `public/images/<path>.webp`.
 */
export function figmaImage(path: string): string {
  return `${import.meta.env.BASE_URL}images/${path}.webp`;
}

/** A photo of one leaf problem, by its page id (PlantVillage, CC BY-SA 3.0, see CREDITS.md). */
export function leafProblemPhoto(conditionId: string): string {
  return `${import.meta.env.BASE_URL}images/diagnoses/${conditionId}.webp`;
}
