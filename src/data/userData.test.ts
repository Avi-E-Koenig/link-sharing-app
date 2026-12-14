import { EMPTY_DATA, loadUserData, saveUserData, type UserData } from './userData.ts';

const data: UserData = {
  links: [{ id: 'a', platformId: 'github', url: 'https://github.com/ben' }],
  profile: { firstName: 'Ben', lastName: 'Wright', email: 'ben@example.com', picture: null },
};

beforeEach(() => localStorage.clear());

it('starts empty for a new user', () => {
  expect(loadUserData('ben@example.com')).toEqual(EMPTY_DATA);
});

it('saves and loads each user separately', () => {
  expect(saveUserData('ben@example.com', data)).toBe(true);
  expect(loadUserData('ben@example.com')).toEqual(data);
  expect(loadUserData('ann@example.com')).toEqual(EMPTY_DATA);
});

it.each([
  [
    'a link with an unknown platform',
    { ...data, links: [{ id: 'a', platformId: 'myspace', url: 'x' }] },
  ],
  ['a profile without a first name', { ...data, profile: { ...data.profile, firstName: 1 } }],
  ['no links list', { profile: data.profile }],
])('ignores stored data with %s', (_, stored) => {
  localStorage.setItem('devlinks:data:ben@example.com', JSON.stringify(stored));
  expect(loadUserData('ben@example.com')).toEqual(EMPTY_DATA);
});
