import { createLocalStore } from './localStore';

const parseCount = (raw: unknown) => (typeof raw === 'number' ? raw : 0);

beforeEach(() => localStorage.clear());

describe('createLocalStore', () => {
  it('saves, reads back, updates and resets a value', () => {
    const store = createLocalStore('test:count', parseCount, 0);
    expect(store.get()).toBe(0);
    store.set(2);
    store.update((n) => n + 1);
    expect(store.get()).toBe(3);
    expect(localStorage.getItem('test:count')).toBe('3');
    expect(createLocalStore('test:count', parseCount, 0).get()).toBe(3);
    store.reset();
    expect(store.get()).toBe(0);
    expect(localStorage.getItem('test:count')).toBeNull();
  });

  it('tells subscribers about changes', () => {
    const store = createLocalStore('test:count', parseCount, 0);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.set(1);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    store.set(2);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('falls back on broken data and keeps working when storage is blocked', () => {
    localStorage.setItem('test:count', '{not json');
    expect(createLocalStore('test:count', parseCount, 7).get()).toBe(7);

    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;
    const store = createLocalStore('test:count', parseCount, 0, () => blocked);
    store.set(5);
    expect(store.get()).toBe(5);
    store.reset();
    expect(store.get()).toBe(0);
  });
});
