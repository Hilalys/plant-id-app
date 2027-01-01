import { addRecentSearch, clearRecentSearches, getRecentSearches } from './recentSearches';

beforeEach(() => localStorage.clear());

describe('recent searches', () => {
  it('keeps the newest five, newest first, without repeats', () => {
    for (const query of ['fern', 'palm', 'aloe', 'ivy', 'fig', 'cactus']) addRecentSearch(query);
    addRecentSearch('  PALM ');
    expect(getRecentSearches()).toEqual(['PALM', 'cactus', 'fig', 'ivy', 'aloe']);
  });

  it('ignores empty searches and can be cleared', () => {
    addRecentSearch('   ');
    expect(getRecentSearches()).toEqual([]);
    addRecentSearch('fern');
    clearRecentSearches();
    expect(getRecentSearches()).toEqual([]);
  });

  it('copes with broken or blocked storage', () => {
    localStorage.setItem('plant-id:recent-searches', '{not json');
    expect(getRecentSearches()).toEqual([]);
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;
    // Shown for now, just not remembered.
    expect(addRecentSearch('fern', blocked)).toEqual(['fern']);
    expect(getRecentSearches(blocked)).toEqual([]);
  });
});
