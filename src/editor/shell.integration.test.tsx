import { screen, within } from '@testing-library/react';
import { createAccount, currentUser, logOut } from '../data/auth.ts';
import { renderApp } from '../test/renderApp.tsx';

beforeEach(async () => {
  localStorage.clear();
  await createAccount('ben@example.com', 'password1');
});

const nav = () => screen.getByRole('navigation', { name: 'Editor' });

it('opens on the links tab, marked as the current page', () => {
  renderApp('/');
  expect(screen.getByRole('heading', { name: 'Customize your links' })).toBeInTheDocument();
  expect(within(nav()).getByRole('link', { name: 'Links' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  expect(within(nav()).getByRole('link', { name: 'Profile Details' })).not.toHaveAttribute(
    'aria-current',
  );
});

it('switches to the profile tab and back', async () => {
  const { user } = renderApp('/');
  await user.click(within(nav()).getByRole('link', { name: 'Profile Details' }));
  expect(screen.getByRole('heading', { name: 'Profile Details' })).toBeInTheDocument();
  expect(within(nav()).getByRole('link', { name: 'Profile Details' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await user.click(within(nav()).getByRole('link', { name: 'Links' }));
  expect(screen.getByRole('heading', { name: 'Customize your links' })).toBeInTheDocument();
});

it('links to the preview page', async () => {
  const { user } = renderApp('/');
  await user.click(screen.getByRole('link', { name: 'Preview' }));
  expect(screen.queryByRole('navigation', { name: 'Editor' })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Back to Editor' })).toBeInTheDocument();
});

it('sends a signed-out visitor of the profile tab to the login screen', () => {
  logOut();
  renderApp('/profile');
  expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
});

it('logs out to the login screen', async () => {
  const { user } = renderApp('/');
  await user.click(screen.getByRole('button', { name: 'Log out' }));
  expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
  expect(currentUser()).toBeNull();
});

it('moves focus to the new page heading and names the page after a link', async () => {
  const { user } = renderApp('/');
  expect(document.title).toBe('Customize your links | devlinks');
  expect(screen.getByRole('heading', { level: 1 })).not.toHaveFocus();

  await user.click(within(nav()).getByRole('link', { name: 'Profile Details' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Profile Details' })).toHaveFocus();
  expect(document.title).toBe('Profile Details | devlinks');

  await user.click(screen.getByRole('link', { name: 'Preview' }));
  expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  expect(document.title).toBe('Preview | devlinks');
});
