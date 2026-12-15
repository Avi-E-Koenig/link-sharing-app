import { screen } from '@testing-library/react';
import { createAccount, currentUser, logOut } from '../data/auth.ts';
import { renderApp } from '../test/renderApp.tsx';

beforeEach(() => localStorage.clear());

const field = (name: RegExp) => screen.getByLabelText(name);

describe('signed out', () => {
  it('sends the editor URL to the login screen', async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument();
  });

  it('sends the preview URL to the login screen', async () => {
    renderApp('/preview');
    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument();
  });
});

describe('Login', () => {
  beforeEach(async () => {
    await createAccount('ben@example.com', 'password1');
    logOut();
  });

  it('flags empty fields and focuses the first one', async () => {
    const { user } = renderApp('/login');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(field(/email address/i)).toHaveAccessibleDescription("Can't be empty");
    expect(field(/^password/i)).toHaveAccessibleDescription("Can't be empty");
    expect(field(/email address/i)).toHaveAttribute('aria-invalid', 'true');
    expect(field(/email address/i)).toHaveFocus();
  });

  it('clears a field error once the field is fixed', async () => {
    const { user } = renderApp('/login');
    await user.click(screen.getByRole('button', { name: 'Login' }));
    await user.type(field(/email address/i), 'ben@example.com');

    expect(field(/email address/i)).not.toHaveAccessibleDescription("Can't be empty");
    expect(field(/email address/i)).toHaveAttribute('aria-invalid', 'false');
  });

  it('refuses a wrong password', async () => {
    const { user } = renderApp('/login');
    await user.type(field(/email address/i), 'ben@example.com');
    await user.type(field(/^password/i), 'password2');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Please check again')).toBeInTheDocument();
    // Focus moves to the field so a screen reader reads the late error
    expect(field(/^password/i)).toHaveFocus();
    expect(field(/^password/i)).toHaveAccessibleDescription('Please check again');
    expect(currentUser()).toBeNull();
  });

  it('opens the links editor with the right password', async () => {
    const { user } = renderApp('/login');
    await user.type(field(/email address/i), 'ben@example.com');
    await user.type(field(/^password/i), 'password1');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(
      await screen.findByRole('heading', { name: 'Customize your links' }),
    ).toBeInTheDocument();
  });

  it('links to Create account', async () => {
    const { user } = renderApp('/login');
    await user.click(screen.getByRole('link', { name: 'Create account' }));
    expect(screen.getByRole('heading', { name: 'Create account' })).toBeInTheDocument();
  });
});

describe('Create account', () => {
  async function fill(email: string, password: string, confirm: string) {
    const { user } = renderApp('/create-account');
    if (email) await user.type(field(/email address/i), email);
    if (password) await user.type(field(/create password/i), password);
    if (confirm) await user.type(field(/confirm password/i), confirm);
    await user.click(screen.getByRole('button', { name: 'Create new account' }));
    return user;
  }

  it('shows the password rule as a hint', () => {
    renderApp('/create-account');
    expect(field(/create password/i)).toHaveAccessibleDescription(
      'Password must contain at least 8 characters',
    );
  });

  it('flags a short password and a confirmation that differs', async () => {
    await fill('ben@example.com', 'short', 'shorter');
    expect(field(/create password/i)).toHaveAccessibleDescription(
      expect.stringContaining('Please check again'),
    );
    expect(field(/confirm password/i)).toHaveAccessibleDescription('Passwords don’t match');
    expect(field(/create password/i)).toHaveFocus();
  });

  it('flags an email that already has an account', async () => {
    await createAccount('ben@example.com', 'password1');
    logOut();
    await fill('ben@example.com', 'password1', 'password1');
    expect(await screen.findByText('Account already exists')).toBeInTheDocument();
    expect(field(/email address/i)).toHaveFocus();
    expect(field(/email address/i)).toHaveAccessibleDescription('Account already exists');
  });

  it('creates the account and opens the editor', async () => {
    await fill('ben@example.com', 'password1', 'password1');
    expect(
      await screen.findByRole('heading', { name: 'Customize your links' }),
    ).toBeInTheDocument();
    expect(currentUser()).toBe('ben@example.com');
  });
});

describe('signed in', () => {
  it('skips the login screen', async () => {
    await createAccount('ben@example.com', 'password1');
    renderApp('/login');
    expect(
      await screen.findByRole('heading', { name: 'Customize your links' }),
    ).toBeInTheDocument();
  });
});

it('focuses the editor heading after logging in', async () => {
  await createAccount('ann@example.com', 'password1');
  logOut();
  const { user } = renderApp('/login');
  expect(document.title).toBe('Login | devlinks');
  await user.type(field(/email address/i), 'ann@example.com');
  await user.type(field(/^password/i), 'password1');
  await user.click(screen.getByRole('button', { name: 'Login' }));
  expect(await screen.findByRole('heading', { name: 'Customize your links' })).toHaveFocus();
});
