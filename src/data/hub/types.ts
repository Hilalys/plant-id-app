import type { HubLabel } from '@/lib/hub';

export interface SampleComment {
  readonly id: string;
  readonly authorName: string;
  readonly text: string;
}

/** A sample Hub post by a fictional person. Written in our own words. */
export interface SamplePost {
  readonly id: string;
  readonly authorName: string;
  readonly labels: readonly HubLabel[];
  readonly text: string;
  /** A plant from `src/data/plants` whose credited photo goes with the post. */
  readonly plantId?: string;
  /** What the photo shows, for screen readers. */
  readonly photoAlt?: string;
  /** Likes from other (fictional) people. */
  readonly likes: number;
  readonly comments: readonly SampleComment[];
  /** "2026-12-18". */
  readonly postedOn: string;
}

export interface BlogSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

export interface BlogPost {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly authorName: string;
  readonly minutes: number;
  /** A plant photo (credited) or one of Hilal's images. */
  readonly image: { readonly plantId: string } | { readonly figmaImage: string };
  readonly sections: readonly BlogSection[];
  /** Plant pages to open from the post. */
  readonly relatedPlants: readonly string[];
  /** A care tool the post mentions. */
  readonly tool?: { readonly to: string; readonly label: string };
}
