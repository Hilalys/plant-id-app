import { fullName, nameMatch } from './plantNames';

describe('plant names on result screens', () => {
  it('uses the common name and keeps the scientific one when we know the plant', () => {
    const match = nameMatch('Epipremnum aureum');
    expect(match.name).toBe('Golden pothos');
    expect(match.scientificName).toBe('Epipremnum aureum');
    expect(match.plant?.id).toBe('epipremnum-aureum');
    expect(fullName('Epipremnum aureum')).toBe('Golden pothos (Epipremnum aureum)');
  });

  it('falls back to the model’s name for plants without care notes', () => {
    expect(nameMatch('Abies alba')).toEqual({
      name: 'Abies alba',
      scientificName: undefined,
      plant: undefined,
    });
    expect(fullName('Abies alba')).toBe('Abies alba');
  });
});
