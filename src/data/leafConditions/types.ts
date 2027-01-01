/** What causes a leaf condition, in the words the result uses. */
export type ConditionCause = 'fungus' | 'water-mould' | 'bacteria' | 'virus' | 'pest';

/** How much harm it usually does, shown as a colored dot and a word (Figma's Issues tab). */
export type Severity = 'mild' | 'moderate' | 'severe';

/**
 * One problem the Diagnose model knows (a PlantVillage label that isn't
 * "healthy"), written in our own words. No treatment doses: the steps are
 * things anyone can do, and point to local advice for anything stronger.
 */
export interface LeafCondition {
  /** The model's label, e.g. "Tomato___Early_blight". */
  readonly label: string;
  /** "Early blight". */
  readonly name: string;
  /** The crop the model saw it on, in everyday words: "Tomato", "Bell pepper". */
  readonly crop: string;
  readonly cause: ConditionCause;
  readonly severity: Severity;
  /** What it looks like on a leaf, to check against the photo. */
  readonly signs: string;
  /** What to do, most useful first. */
  readonly steps: readonly string[];
}
