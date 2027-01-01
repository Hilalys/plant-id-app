import { useState } from 'react';
import { removeGardenEntry, renameGardenEntry, restoreGardenEntry } from '@/lib/storage';
import type { GardenEntry } from '@/lib/storage';

export type GardenNotice = {
  readonly message: string;
  /** Set after a removal, so "Undo" can put it back. */
  readonly removed?: GardenEntry;
  /** The change didn't work. */
  readonly problem?: true;
};

const FAILED = "That change couldn't be saved on this device. Please try again.";

/** Rename, remove and undo for one plant in the Garden, with the note that says what happened. */
export function useGardenActions(commonName: string) {
  const [notice, setNotice] = useState<GardenNotice | null>(null);

  async function rename(entry: GardenEntry, nickname: string) {
    try {
      await renameGardenEntry(entry.id, nickname);
      const name = nickname.trim();
      setNotice({ message: name ? `Renamed to ${name}.` : `Name set back to ${commonName}.` });
    } catch {
      setNotice({ message: FAILED, problem: true });
    }
  }

  async function remove(entry: GardenEntry) {
    try {
      const removed = await removeGardenEntry(entry.id);
      const name = entry.nickname ?? commonName;
      setNotice(removed ? { message: `${name} removed from your Garden.`, removed } : null);
    } catch {
      setNotice({ message: FAILED, problem: true });
    }
  }

  async function undo() {
    const removed = notice?.removed;
    if (!removed) return;
    setNotice(null);
    try {
      await restoreGardenEntry(removed);
    } catch {
      setNotice({ message: FAILED, problem: true });
    }
  }

  return { notice, rename, remove, undo, dismiss: () => setNotice(null) };
}
