import { getPreferences, setPreference } from './preferences';

describe('preferences', () => {
  it('starts with notifications on and English, and remembers a change', () => {
    expect(getPreferences()).toEqual({
      notifications: true,
      autosavePhotos: false,
      downloadLibrary: false,
      language: 'en',
    });
    setPreference('notifications', false);
    expect(getPreferences().notifications).toBe(false);
    expect(JSON.parse(localStorage.getItem('plant-id:preferences') ?? '{}')).toMatchObject({
      notifications: false,
    });
    setPreference('notifications', true);
  });
});
