import { screen, within } from '@testing-library/react';
import { createAccount } from '../data/auth.ts';
import { EMPTY_PROFILE, loadUserData, saveUserData } from '../data/userData.ts';
import { renderApp } from '../test/renderApp.tsx';

const USER = 'ben@example.com';

/** jsdom can't decode images: a stand-in that "loads" with a given size. */
function fakeImage(width: number, height: number) {
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = width;
      naturalHeight = height;
      onload: (() => void) | null = null;
      set src(_: string) {
        queueMicrotask(() => this.onload?.());
      }
    },
  );
}

beforeEach(async () => {
  localStorage.clear();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  URL.createObjectURL = vi.fn(() => 'blob:me');
  URL.revokeObjectURL = vi.fn();
  await createAccount(USER, 'password1');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const field = (name: RegExp) => screen.getByRole('textbox', { name });
const save = () => screen.getByRole('button', { name: 'Save' });
const picture = () => screen.getByLabelText(/profile picture/i);
const mockup = () => screen.getByTestId('phone-mockup');

it('marks first and last name as required and the email as optional', () => {
  renderApp('/profile');
  expect(field(/first name/i)).toBeRequired();
  expect(field(/last name/i)).toBeRequired();
  expect(field(/email/i)).not.toBeRequired();
});

it('flags missing names on Save, focuses the first, and stores nothing', async () => {
  const { user } = renderApp('/profile');
  await user.type(field(/email/i), 'ben@example');
  await user.click(save());

  expect(field(/first name/i)).toHaveAccessibleDescription("Can't be empty");
  expect(field(/last name/i)).toHaveAccessibleDescription("Can't be empty");
  expect(field(/email/i)).toHaveAccessibleDescription('Please check again');
  expect(field(/first name/i)).toHaveFocus();
  expect(loadUserData(USER).profile).toEqual(EMPTY_PROFILE);
});

it('saves the details, shows them in the mockup and confirms', async () => {
  const { user } = renderApp('/profile');
  await user.type(field(/first name/i), 'Ben');
  expect(within(mockup()).getByText('Ben')).toBeInTheDocument();
  await user.type(field(/last name/i), 'Wright');
  await user.click(save());

  expect(loadUserData(USER).profile).toMatchObject({ firstName: 'Ben', lastName: 'Wright' });
  expect(screen.getByText('Your changes have been successfully saved!')).toBeInTheDocument();
  expect(save()).toHaveAttribute('aria-disabled', 'true');
});

it('uploads a picture, shows it, and saves it with the profile', async () => {
  fakeImage(800, 800);
  const { user } = renderApp('/profile');
  await user.upload(picture(), new File(['png'], 'me.png', { type: 'image/png' }));

  expect(await screen.findByText('Change Image')).toBeInTheDocument();
  // Decorative (alt="") inside the aria-hidden mockup, so no role to query by
  expect(mockup().querySelector('img')?.getAttribute('src')).toMatch(/^data:image\/png/);

  await user.type(field(/first name/i), 'Ben');
  await user.type(field(/last name/i), 'Wright');
  await user.click(save());
  expect(loadUserData(USER).profile.picture).toMatch(/^data:image\/png/);
});

it('refuses a picture over 1024px and says why', async () => {
  fakeImage(2000, 1000);
  const { user } = renderApp('/profile');
  await user.upload(picture(), new File(['png'], 'big.png', { type: 'image/png' }));

  expect(await screen.findByText('Image must be below 1024x1024px')).toBeInTheDocument();
  expect(picture()).toHaveAccessibleDescription(/Image must be below 1024x1024px/);
  expect(screen.queryByText('Change Image')).not.toBeInTheDocument();
});

it('starts from the saved profile', () => {
  saveUserData(USER, {
    links: [],
    profile: { firstName: 'Ben', lastName: 'Wright', email: 'ben@example.com', picture: null },
  });
  renderApp('/profile');
  expect(field(/first name/i)).toHaveValue('Ben');
  expect(field(/email/i)).toHaveValue('ben@example.com');
  expect(save()).toHaveAttribute('aria-disabled', 'true');
});
