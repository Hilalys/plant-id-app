import { getPlant, plantPhoto } from '@/data/plants';
import { blogPosts, samplePosts } from './index';

const allText = [
  ...samplePosts.flatMap((post) => [post.text, ...post.comments.map((c) => c.text)]),
  ...blogPosts.flatMap((post) => [
    post.title,
    post.summary,
    ...post.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
  ]),
].join('\n');

describe('Hub sample content', () => {
  it('never calls a plant or mushroom safe or edible', () => {
    expect(allText).not.toMatch(/\b(safe to (eat|touch)|edible|non-?toxic|harmless)\b/i);
  });

  it('uses only plants the app knows, each with a credited photo', () => {
    const plantIds = [
      ...samplePosts.flatMap((post) => (post.plantId ? [post.plantId] : [])),
      ...blogPosts.flatMap((post) => [
        ...post.relatedPlants,
        ...('plantId' in post.image ? [post.image.plantId] : []),
      ]),
    ];
    for (const id of plantIds) {
      const plant = getPlant(id);
      expect(plant, id).toBeDefined();
      if (plant) expect(plantPhoto(plant), id).toBeDefined();
    }
  });

  it('describes every post photo for screen readers', () => {
    for (const post of samplePosts) {
      if (post.plantId) expect(post.photoAlt, post.id).toBeTruthy();
    }
  });

  it('has unique ids', () => {
    const ids = [...samplePosts, ...blogPosts].map((post) => post.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
