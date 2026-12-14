import { screen, within } from '@testing-library/react';
import { createAccount } from '../data/auth.ts';
import { saveUserData } from '../data/userData.ts';
import { renderApp } from '../test/renderApp.tsx';

const USER = 'ben@example.com';

beforeEach(async () => {
  localStorage.clear();
  await createAccount(USER, 'password1');
});

const mockup = () => screen.getByTestId('phone-mockup');

it('is hidden from screen readers and empty at first (the drawing has placeholders)', () => {
  renderApp('/');
  expect(mockup()).toHaveAttribute('aria-hidden', 'true');
  expect(mockup()).toBeEmptyDOMElement();
});

it('shows unsaved links as they are added and changed', async () => {
  const { user } = renderApp('/');
  await user.click(screen.getByRole('button', { name: '+ Add new link' }));
  await user.click(screen.getByRole('button', { name: '+ Add new link' }));
  expect(within(mockup()).getByText('GitHub')).toBeInTheDocument();
  expect(within(mockup()).getByText('Frontend Mentor')).toBeInTheDocument();

  await user.click(screen.getAllByRole('combobox', { name: 'Platform' })[0]);
  await user.click(screen.getByRole('option', { name: 'YouTube' }));
  expect(within(mockup()).queryByText('GitHub')).not.toBeInTheDocument();
  expect(within(mockup()).getByText('YouTube')).toBeInTheDocument();
});

it('shows the saved profile name, email and picture', () => {
  saveUserData(USER, {
    links: [],
    profile: {
      firstName: 'Ben',
      lastName: 'Wright',
      email: 'ben@example.com',
      picture: 'data:image/png;base64,AAAA',
    },
  });
  const { container } = renderApp('/');
  expect(within(mockup()).getByText('Ben Wright')).toBeInTheDocument();
  expect(within(mockup()).getByText('ben@example.com')).toBeInTheDocument();
  expect(container.querySelector('.phone__avatar')).toHaveAttribute(
    'src',
    'data:image/png;base64,AAAA',
  );
});
