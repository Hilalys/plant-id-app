import { searchPlants } from './searchPlants';

const names = (query: string) => searchPlants(query).map((plant) => plant.commonName);

describe('searchPlants', () => {
  it('finds plants by common, other and scientific names', () => {
    expect(names('pothos')).toContain('Golden pothos');
    expect(names('Epipremnum')).toEqual(['Golden pothos']);
    expect(names('MONSTERA')).toEqual(['Monstera', 'Swiss cheese vine']);
  });

  it('puts names that start with the search first', () => {
    expect(names('rubber')).toEqual(['Rubber plant', 'Baby rubber plant']);
  });

  it('matches every word in any order, ignoring accents and quote styles', () => {
    expect(names('fern nest')).toEqual(['Bird’s nest fern', 'Japanese bird’s nest fern']);
    expect(names("florist's")).toEqual(['Florist’s cyclamen', 'Indian azalea']);
  });

  it('returns nothing for an empty or unknown search', () => {
    expect(names('  ')).toEqual([]);
    expect(names('cactus tree xyz')).toEqual([]);
  });
});
