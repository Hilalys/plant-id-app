import { DIAGNOSE_CROPS } from '@/data/leafConditions';
import type { ModelKind } from '@/lib/model';

export type ScanModeId = 'multiple' | 'identify' | 'mushroom' | 'diagnose';

export type ScanMode = {
  readonly id: ScanModeId;
  readonly label: string;
  readonly available: boolean;
  /** Which on-device model answers in this mode. */
  readonly model: ModelKind;
  /** What the screen asks you to point at: "plant" or "mushroom". */
  readonly subject: string;
  /** The screen's (visually hidden) title in this mode. */
  readonly heading: string;
  /** Under the frame: how to take a good photo for this mode, and what it can't do. */
  readonly hint: string;
};

/**
 * Figma order: Multiple, Identify, Diagnose, with Mushroom added before
 * Diagnose (a mode of its own, so a plant photo is never forced into a
 * mushroom answer). Each mode turns on with its result screens.
 */
export const scanModes: readonly ScanMode[] = [
  {
    id: 'multiple',
    label: 'Multiple',
    available: true,
    model: 'plant',
    subject: 'plant',
    heading: 'Identify a plant from several photos',
    hint: 'Take up to 3 photos of the same plant: a leaf, a flower, the whole plant.',
  },
  {
    id: 'identify',
    label: 'Identify',
    available: true,
    model: 'plant',
    subject: 'plant',
    heading: 'Identify a plant',
    hint: '',
  },
  {
    id: 'mushroom',
    label: 'Mushroom',
    available: true,
    model: 'mushroom',
    subject: 'mushroom',
    heading: 'Identify a mushroom',
    hint: 'Show the cap, the underside and the stem. Never touch or eat a mushroom based on this app.',
  },
  {
    id: 'diagnose',
    label: 'Diagnose',
    available: true,
    model: 'disease',
    subject: 'plant',
    heading: "Check a plant's health",
    hint: `This check knows only ${DIAGNOSE_CROPS.length} garden crops, not houseplants: ${DIAGNOSE_CROPS.join(', ')}. Fill the frame with one leaf that shows the problem.`,
  },
];

export const DEFAULT_MODE: ScanModeId = 'identify';

/** The mode named in the address, if it exists and works; otherwise Identify. */
export function findMode(id: string | null | undefined): ScanMode {
  return (
    scanModes.find((mode) => mode.id === id && mode.available) ??
    scanModes.find((mode) => mode.id === DEFAULT_MODE) ??
    (scanModes[0] as ScanMode)
  );
}
