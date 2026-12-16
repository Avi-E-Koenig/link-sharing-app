import { screen, within } from '@testing-library/react';
import { createAccount } from '../data/auth.ts';
import { saveUserData, type UserData } from '../data/userData.ts';
import { renderApp } from '../test/renderApp.tsx';

const USER = 'ben@example.com';
const data: UserData = {
  links: [
    { id: 'a', platformId: 'github', url: 'https://github.com/ben' },
    { id: 'b', platformId: 'youtube', url: 'https://youtube.com/@ben' },
  ],
  profile: {
    firstName: 'Ben',
    lastName: 'Wright',
    email: 'ben@example.com',
    picture: 'data:image/png;base64,AAAA',
  },
};

beforeEach(async () => {
  localStorage.clear();
  await createAccount(USER, 'password1');
});

afterEach(() => vi.restoreAllMocks());

it('shows the saved profile and links, opening each in a new tab', () => {
  saveUserData(USER, data);
  renderApp('/preview');

  expect(screen.getByRole('heading', { level: 1, name: 'Ben Wright' })).toBeInTheDocument();
  expect(screen.getByText('ben@example.com')).toBeInTheDocument();
  // Decorative: the name is right under it
  expect(document.querySelector('img[alt=""]')).toHaveAttribute('src', data.profile.picture);
  const links = within(screen.getByRole('list', { name: 'Links' })).getAllByRole('link');
  expect(links.map((l) => l.textContent)).toEqual([
    'GitHub (opens in a new tab)',
    'YouTube (opens in a new tab)',
  ]);
  expect(links[0]).toHaveAttribute('href', 'https://github.com/ben');
  expect(links[0]).toHaveAttribute('target', '_blank');
});

it('shows the unsaved draft, as the phone mockup did, and holds Share until it is saved', async () => {
  saveUserData(USER, data);
  const { user } = renderApp('/profile');
  await user.clear(screen.getByRole('textbox', { name: /first name/i }));
  await user.type(screen.getByRole('textbox', { name: /first name/i }), 'Benjamin');
  await user.click(screen.getByRole('link', { name: 'Preview' }));

  expect(screen.getByRole('heading', { level: 1, name: 'Benjamin Wright' })).toBeInTheDocument();
  const share = screen.getByRole('button', { name: 'Share Link' });
  expect(share).toHaveAttribute('aria-disabled', 'true');
  expect(share).toHaveAccessibleDescription(
    'You have unsaved changes. Save them in the editor to share them.',
  );
  const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
  await user.click(share);
  expect(writeText).not.toHaveBeenCalled();

  await user.click(screen.getByRole('link', { name: 'Back to Editor' }));
  await user.click(screen.getByRole('link', { name: 'Profile Details' }));
  expect(screen.getByRole('textbox', { name: /first name/i })).toHaveValue('Benjamin');
});

it('shows unsaved link changes too', async () => {
  saveUserData(USER, data);
  const { user } = renderApp('/');
  await user.click(screen.getByRole('button', { name: 'Remove link #2' }));
  await user.click(screen.getByRole('link', { name: 'Preview' }));

  const links = within(screen.getByRole('list', { name: 'Links' })).getAllByRole('link');
  expect(links.map((l) => l.textContent)).toEqual(['GitHub (opens in a new tab)']);
  expect(screen.getByText(/you have unsaved changes/i)).toBeInTheDocument();
});

it('says nothing about saving once everything is saved', () => {
  saveUserData(USER, data);
  renderApp('/preview');

  expect(screen.queryByText(/unsaved changes/i)).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Share Link' })).not.toHaveAttribute(
    'aria-disabled',
    'true',
  );
});

it('leaves out the parts that are missing', () => {
  saveUserData(USER, {
    links: data.links,
    profile: { firstName: '', lastName: '', email: '', picture: null },
  });
  renderApp('/preview');

  expect(document.querySelector('main img')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1, name: 'Preview' })).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: /opens in a new tab/ })).toHaveLength(2);
});

it('points back to the editor when nothing is saved yet', () => {
  renderApp('/preview');
  expect(screen.getByText(/nothing to show yet/i)).toBeInTheDocument();
  expect(screen.queryByRole('list', { name: 'Links' })).not.toBeInTheDocument();
});

it('copies the preview URL and says so', async () => {
  saveUserData(USER, data);
  const { user } = renderApp('/preview');
  const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
  await user.click(screen.getByRole('button', { name: 'Share Link' }));

  expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/preview`);
  expect(
    await screen.findByText('The link has been copied to your clipboard!'),
  ).toBeInTheDocument();
});

it('says so when the browser refuses to copy', async () => {
  saveUserData(USER, data);
  const { user } = renderApp('/preview');
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
  await user.click(screen.getByRole('button', { name: 'Share Link' }));

  expect(await screen.findByText(/couldn’t copy the link/i)).toBeInTheDocument();
});
