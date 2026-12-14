import { screen, within } from '@testing-library/react';
import { createAccount } from '../data/auth.ts';
import { loadUserData, saveUserData, type Link } from '../data/userData.ts';
import { EMPTY_PROFILE } from '../data/userData.ts';
import { renderApp } from '../test/renderApp.tsx';

const USER = 'ben@example.com';

beforeEach(async () => {
  localStorage.clear();
  await createAccount(USER, 'password1');
});

function seed(links: Link[]) {
  saveUserData(USER, { links, profile: EMPTY_PROFILE });
}

const cards = () => screen.queryAllByRole('listitem', { name: /^Link #\d+$/ });
const card = (n: number) => screen.getByRole('listitem', { name: `Link #${n}` });
const urlField = (n: number) => within(card(n)).getByRole('textbox', { name: 'Link' });
const platform = (n: number) => within(card(n)).getByRole('combobox', { name: 'Platform' });
const save = () => screen.getByRole('button', { name: 'Save' });

it('starts empty, with Save disabled', () => {
  renderApp('/');
  expect(screen.getByRole('heading', { name: 'Let’s get you started' })).toBeInTheDocument();
  expect(cards()).toHaveLength(0);
  expect(save()).toHaveAttribute('aria-disabled', 'true');
});

it('adds links on unused platforms and focuses the new one', async () => {
  const { user } = renderApp('/');
  await user.click(screen.getByRole('button', { name: '+ Add new link' }));
  await user.click(screen.getByRole('button', { name: '+ Add new link' }));

  expect(cards()).toHaveLength(2);
  expect(screen.queryByRole('heading', { name: 'Let’s get you started' })).not.toBeInTheDocument();
  expect(platform(1)).toHaveTextContent('GitHub');
  expect(platform(2)).toHaveTextContent('Frontend Mentor');
  expect(platform(2)).toHaveFocus();
  expect(urlField(2)).toHaveAttribute(
    'placeholder',
    'e.g. https://www.frontendmentor.io/profile/johnappleseed',
  );
  expect(save()).toHaveAttribute('aria-disabled', 'false');
});

it('flags empty and wrong URLs on Save, focuses the first, and stores nothing', async () => {
  const { user } = renderApp('/');
  await user.click(screen.getByRole('button', { name: '+ Add new link' }));
  await user.click(screen.getByRole('button', { name: '+ Add new link' }));
  await user.type(urlField(2), 'https://github.com/ben');
  await user.click(save());

  expect(urlField(1)).toHaveAccessibleDescription("Can't be empty");
  expect(urlField(2)).toHaveAccessibleDescription('Please check the URL');
  expect(urlField(1)).toHaveFocus();
  expect(loadUserData(USER).links).toEqual([]);

  await user.type(urlField(1), 'https://github.com/ben');
  expect(urlField(1)).not.toHaveAccessibleDescription("Can't be empty");
});

it('saves valid links and disables Save until the next change', async () => {
  const { user } = renderApp('/');
  await user.click(screen.getByRole('button', { name: '+ Add new link' }));
  await user.type(urlField(1), 'https://github.com/ben');
  await user.click(save());

  expect(loadUserData(USER).links).toEqual([
    expect.objectContaining({ platformId: 'github', url: 'https://github.com/ben' }),
  ]);
  expect(save()).toHaveAttribute('aria-disabled', 'true');
  expect(screen.getByText('Your changes have been successfully saved!')).toBeInTheDocument();
});

it('tells the user when the browser refuses to store the links', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError');
  });
  const { user } = renderApp('/');
  await user.click(screen.getByRole('button', { name: '+ Add new link' }));
  await user.type(urlField(1), 'https://github.com/ben');
  await user.click(save());

  expect(screen.getByText(/couldn’t save/i)).toBeInTheDocument();
  expect(save()).toHaveAttribute('aria-disabled', 'false');
  vi.restoreAllMocks();
});

it('re-checks a URL against a newly chosen platform', async () => {
  seed([{ id: 'a', platformId: 'github', url: 'https://github.com/ben' }]);
  const { user } = renderApp('/');
  await user.click(platform(1));
  await user.click(screen.getByRole('option', { name: 'YouTube' }));
  await user.click(save());

  expect(urlField(1)).toHaveAccessibleDescription('Please check the URL');
  expect(loadUserData(USER).links[0].platformId).toBe('github');
});

it('removes a link, announces it and renumbers the rest', async () => {
  seed([
    { id: 'a', platformId: 'github', url: 'https://github.com/ben' },
    { id: 'b', platformId: 'youtube', url: 'https://youtube.com/@ben' },
  ]);
  const { user } = renderApp('/');
  await user.click(within(card(1)).getByRole('button', { name: 'Remove link #1' }));

  expect(cards()).toHaveLength(1);
  expect(platform(1)).toHaveTextContent('YouTube');
  expect(platform(1)).toHaveFocus();
  expect(screen.getByText('Link #1 removed')).toBeInTheDocument();
});

it('saves an emptied list', async () => {
  seed([{ id: 'a', platformId: 'github', url: 'https://github.com/ben' }]);
  const { user } = renderApp('/');
  await user.click(screen.getByRole('button', { name: 'Remove link #1' }));
  expect(screen.getByRole('button', { name: '+ Add new link' })).toHaveFocus();
  await user.click(save());

  expect(loadUserData(USER).links).toEqual([]);
});

it('keeps the links draft when switching tabs', async () => {
  const { user } = renderApp('/');
  await user.click(screen.getByRole('button', { name: '+ Add new link' }));
  await user.type(urlField(1), 'https://github.com/ben');
  await user.click(screen.getByRole('link', { name: 'Profile Details' }));
  await user.click(screen.getByRole('link', { name: 'Links' }));

  expect(urlField(1)).toHaveValue('https://github.com/ben');
});

it('gives each card a named drag handle with keyboard instructions', () => {
  seed([
    { id: 'a', platformId: 'github', url: 'https://github.com/ben' },
    { id: 'b', platformId: 'youtube', url: 'https://youtube.com/@ben' },
  ]);
  renderApp('/');
  const handle = within(card(2)).getByRole('application', { name: 'Reorder link #2' });
  expect(handle).toHaveAccessibleDescription(/press Space or Enter to pick the link up/);
});

it('keeps focus on Save after saving, and ignores Save while nothing changed', async () => {
  seed([{ id: 'a', platformId: 'github', url: 'https://github.com/ben' }]);
  const { user } = renderApp('/');
  await user.click(save());
  expect(screen.queryByText(/successfully saved/)).not.toBeInTheDocument();

  await user.type(urlField(1), '2');
  await user.click(save());
  expect(save()).toHaveFocus();
  expect(save()).toHaveAttribute('aria-disabled', 'true');
});

describe('Move up / Move down buttons', () => {
  beforeEach(() =>
    seed([
      { id: 'a', platformId: 'github', url: 'https://github.com/ben' },
      { id: 'b', platformId: 'youtube', url: 'https://youtube.com/@ben' },
      { id: 'c', platformId: 'twitch', url: 'https://twitch.tv/ben' },
    ]),
  );

  const platforms = () =>
    cards().map((c) => within(c).getByRole('combobox', { name: 'Platform' }).textContent);

  it('moves a link down, keeps focus on the button and announces the new position', async () => {
    const { user } = renderApp('/');
    const down = within(card(1)).getByRole('button', { name: 'Move link #1 down' });
    await user.click(down);

    expect(platforms()).toEqual(['YouTube', 'GitHub', 'Twitch']);
    expect(down).toHaveFocus();
    expect(down).toHaveAccessibleName('Move link #2 down');
    expect(screen.getByText('GitHub link moved to position 2 of 3.')).toBeInTheDocument();
  });

  it('moves a link up', async () => {
    const { user } = renderApp('/');
    await user.click(within(card(3)).getByRole('button', { name: 'Move link #3 up' }));
    expect(platforms()).toEqual(['GitHub', 'Twitch', 'YouTube']);
  });

  it('turns off the moves that would leave the list', async () => {
    const { user } = renderApp('/');
    const up = within(card(1)).getByRole('button', { name: 'Move link #1 up' });
    expect(up).toHaveAttribute('aria-disabled', 'true');
    expect(within(card(3)).getByRole('button', { name: 'Move link #3 down' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await user.click(up);
    expect(platforms()).toEqual(['GitHub', 'YouTube', 'Twitch']);
    expect(screen.queryByText(/moved to position/)).not.toBeInTheDocument();
  });

  it('announces a keyboard pick-up in the page live region', async () => {
    const { user } = renderApp('/');
    screen.getByRole('application', { name: 'Reorder link #1' }).focus();
    await user.keyboard(' ');
    expect(screen.getByText('Picked up GitHub link at position 1 of 3.')).toBeInTheDocument();
  });
});
