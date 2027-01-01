import {
  DEMO_ACCOUNT,
  emailProblem,
  getAccount,
  nameFromEmail,
  parseAccount,
  passwordProblem,
  signIn,
  signInDemo,
  profilePhotoSrc,
  setProfilePhoto,
  signOut,
  updateAccount,
} from './account';

beforeEach(() => {
  localStorage.clear();
  signOut();
});

describe('demo account', () => {
  it('signs in the fictional demo user in one step', () => {
    expect(getAccount()).toBeNull();
    signInDemo();
    expect(getAccount()).toEqual(DEMO_ACCOUNT);
  });

  it('accepts any email, makes a name from it, and never stores a password', () => {
    const account = signIn({ email: ' rosa.thornbury@example.com ' });
    expect(account).toMatchObject({ name: 'Rosa Thornbury', email: 'rosa.thornbury@example.com' });
    expect(account.userId).toMatch(/^USR\d{5}$/);
    expect(localStorage.getItem('plant-id:account')).not.toMatch(/password/i);
  });

  it('keeps a name that was typed, and lets it be changed', () => {
    signIn({ email: 'b@example.com', name: '  Basil Fenn ' });
    expect(getAccount()?.name).toBe('Basil Fenn');
    updateAccount({ name: 'Basil F.', email: 'basil@example.com' });
    expect(getAccount()).toMatchObject({ name: 'Basil F.', email: 'basil@example.com' });
  });

  it('changes and removes the profile picture', () => {
    signInDemo();
    expect(profilePhotoSrc(getAccount())).toMatch(/avatars\/demo-user\.webp$/);
    setProfilePhoto('data:image/jpeg;base64,eA==');
    expect(profilePhotoSrc(getAccount())).toBe('data:image/jpeg;base64,eA==');
    updateAccount({ name: 'Ivy M.', email: 'ivy@example.com' });
    expect(getAccount()?.photo).toBe('data:image/jpeg;base64,eA==');
    setProfilePhoto(undefined);
    expect(profilePhotoSrc(getAccount())).toBeUndefined();
    // Still removed after a reload.
    expect(profilePhotoSrc(parseAccount(getAccount()))).toBeUndefined();
  });

  it('gives a demo account saved without a picture the demo one, and ignores odd addresses', () => {
    const { photo, ...saved } = DEMO_ACCOUNT;
    expect(parseAccount(saved)?.photo).toBe(photo);
    expect(
      parseAccount({ ...saved, demo: false, photo: 'https://example.com/x.png' }),
    ).not.toHaveProperty('photo');
  });

  it('signs out', () => {
    signInDemo();
    signOut();
    expect(getAccount()).toBeNull();
    expect(localStorage.getItem('plant-id:account')).toBeNull();
  });

  it('ignores a broken saved account', () => {
    expect(parseAccount({ name: 3 })).toBeNull();
    expect(parseAccount('Ivy')).toBeNull();
    expect(parseAccount({ name: 'Ivy', email: 'i@example.com', userId: 'USR1' })).toEqual({
      name: 'Ivy',
      email: 'i@example.com',
      userId: 'USR1',
      demo: false,
    });
  });
});

describe('names and checks', () => {
  it('makes a readable name from an email', () => {
    expect(nameFromEmail('ivy.moss_22@example.com')).toBe('Ivy Moss');
    expect(nameFromEmail('123@example.com')).toBe('Plant lover');
  });

  it('explains what is wrong with an email or a password', () => {
    expect(emailProblem('')).toBe('Enter your email address.');
    expect(emailProblem('ivy@')).toMatch(/like name@example.com/);
    expect(emailProblem(' ivy@example.com ')).toBeUndefined();
    expect(passwordProblem('')).toBe('Enter a password.');
    expect(passwordProblem('short')).toBe('Use at least 8 characters.');
    expect(passwordProblem('long enough')).toBeUndefined();
  });
});
