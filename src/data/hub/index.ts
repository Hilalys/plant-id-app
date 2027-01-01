export { blogPosts } from './blog';
export { personPhoto } from './people';
export { samplePosts } from './posts';
export type { BlogPost, BlogSection, SampleComment, SamplePost } from './types';

import { blogPosts } from './blog';

export function getBlogPost(id: string) {
  return blogPosts.find((post) => post.id === id);
}
