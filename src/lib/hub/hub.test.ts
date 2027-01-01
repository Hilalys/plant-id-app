import {
  addComment,
  addPost,
  clearHub,
  deleteComment,
  deletePost,
  getHub,
  HubStorageFullError,
  isMyPost,
  parseHubState,
  toggleLike,
  toggleSave,
} from './hub';

beforeEach(() => {
  localStorage.clear();
  clearHub();
});

describe('Hub activity on this device', () => {
  it('likes and saves a post, and undoes it with a second tap', () => {
    toggleLike('p1', 10);
    toggleSave('p1', 20);
    expect(getHub()).toMatchObject({ liked: { p1: 10 }, saved: { p1: 20 } });
    toggleLike('p1');
    toggleSave('p1');
    expect(getHub()).toMatchObject({ liked: {}, saved: {} });
  });

  it('adds and deletes comments, trimmed and kept short', () => {
    const comment = addComment({ postId: 'p1', authorName: 'Ivy Moss', text: '  Lovely!  ' }, 5);
    expect(comment).toMatchObject({ postId: 'p1', text: 'Lovely!', createdAt: 5 });
    expect(
      addComment({ postId: 'p1', authorName: 'Ivy', text: 'x'.repeat(400) }).text,
    ).toHaveLength(300);
    deleteComment(comment.id);
    expect(getHub().comments).toHaveLength(1);
  });

  it('keeps your own posts newest first, and deleting one removes its activity', () => {
    const first = addPost({ authorName: 'Ivy Moss', text: 'First', labels: ['tips'] }, 1);
    const second = addPost({ authorName: 'Ivy Moss', text: ' Second ', labels: [] }, 2);
    expect(isMyPost(first.id)).toBe(true);
    expect(getHub().posts.map((post) => post.text)).toEqual(['Second', 'First']);

    toggleLike(second.id);
    addComment({ postId: second.id, authorName: 'Ivy Moss', text: 'Me again' });
    deletePost(second.id);
    expect(getHub()).toMatchObject({ liked: {}, comments: [] });
    expect(getHub().posts).toHaveLength(1);
  });

  it('says so when the device has no room for a post', () => {
    const full = {
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError');
      },
    } as unknown as Storage;
    expect(() => addPost({ authorName: 'Ivy', text: 'Hi', labels: [] }, 1, full)).toThrow(
      HubStorageFullError,
    );
    expect(getHub().posts).toEqual([]);
  });

  it('forgets everything with clearHub', () => {
    toggleLike('p1');
    addPost({ authorName: 'Ivy', text: 'Hi', labels: [] });
    clearHub();
    expect(getHub()).toEqual({ liked: {}, saved: {}, comments: [], posts: [] });
    expect(localStorage.getItem('plant-id:hub')).toBeNull();
  });

  it('reads back only well-formed data', () => {
    expect(
      parseHubState({
        liked: { a: 1, b: 'x' },
        comments: [{ id: 'c' }],
        posts: [
          {
            id: 'mine-1',
            authorName: 'Ivy',
            text: 'Hi',
            labels: ['tips', 'nope'],
            photo: 'javascript:alert(1)',
            createdAt: 1,
          },
        ],
      }),
    ).toEqual({
      liked: { a: 1 },
      saved: {},
      comments: [],
      posts: [
        {
          id: 'mine-1',
          authorName: 'Ivy',
          text: 'Hi',
          labels: ['tips'],
          photo: undefined,
          createdAt: 1,
        },
      ],
    });
    expect(parseHubState(null)).toEqual({ liked: {}, saved: {}, comments: [], posts: [] });
  });
});
