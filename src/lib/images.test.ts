/// <reference types="node" />
import { existsSync } from 'node:fs';
import { conditionId, leafConditions } from '@/data/leafConditions';
import { personPhoto, samplePosts } from '@/data/hub';
import { leafProblemPhoto } from './images';

const inPublic = (src: string | undefined) => src !== undefined && existsSync(`public${src}`);

describe('photos that ship with the app', () => {
  it('has one of every leaf problem', () => {
    const missing = leafConditions
      .filter((condition) => !inPublic(leafProblemPhoto(conditionId(condition))))
      .map((condition) => conditionId(condition));
    expect(missing).toEqual([]);
  });

  it('has a profile picture of everyone in the Hub', () => {
    const people = new Set(
      samplePosts.flatMap((post) => [
        post.authorName,
        ...post.comments.map((comment) => comment.authorName),
      ]),
    );
    expect([...people].filter((name) => !inPublic(personPhoto(name)))).toEqual([]);
  });
});
