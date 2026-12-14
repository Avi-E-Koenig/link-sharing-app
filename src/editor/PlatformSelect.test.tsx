import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PLATFORMS } from '../domain/platforms.ts';
import { PlatformSelect } from './PlatformSelect.tsx';

function setup(value = 'github') {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<PlatformSelect label="Platform" value={value} onChange={onChange} />);
  const combobox = screen.getByRole('combobox', { name: 'Platform' });
  return { user, onChange, combobox };
}

beforeEach(() => vi.resetAllMocks());
afterEach(() => vi.restoreAllMocks());

it('shows the chosen platform, closed', () => {
  const { combobox } = setup('youtube');
  expect(combobox).toHaveTextContent('YouTube');
  expect(combobox).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

it('opens on click with every platform, the chosen one selected', async () => {
  const { user, combobox } = setup('youtube');
  await user.click(combobox);

  expect(combobox).toHaveAttribute('aria-expanded', 'true');
  const options = screen.getAllByRole('option');
  expect(options.map((o) => o.textContent)).toEqual(PLATFORMS.map((p) => p.name));
  expect(screen.getByRole('option', { name: 'YouTube' })).toHaveAttribute('aria-selected', 'true');
  expect(combobox).toHaveFocus();
});

it('picks an option with the mouse and closes', async () => {
  const { user, onChange, combobox } = setup();
  await user.click(combobox);
  await user.click(screen.getByRole('option', { name: 'LinkedIn' }));

  expect(onChange).toHaveBeenCalledWith('linkedin');
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  expect(combobox).toHaveFocus();
});

it('moves the active option with the arrow keys and picks it with Enter', async () => {
  const { user, onChange, combobox } = setup('github');
  combobox.focus();
  await user.keyboard('{ArrowDown}');
  expect(combobox).toHaveAttribute('aria-expanded', 'true');
  expect(combobox).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option', { name: 'GitHub' }).id,
  );

  await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');
  expect(combobox).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option', { name: 'Frontend Mentor' }).id,
  );

  await user.keyboard('{Enter}');
  expect(onChange).toHaveBeenCalledWith('frontend-mentor');
  expect(combobox).toHaveAttribute('aria-expanded', 'false');
});

it('jumps with Home, End and typed letters', async () => {
  const { user, combobox } = setup();
  combobox.focus();
  await user.keyboard('{ArrowDown}{End}');
  expect(combobox).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option', { name: 'Stack Overflow' }).id,
  );
  await user.keyboard('{Home}');
  expect(combobox).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option', { name: 'GitHub' }).id,
  );
  await user.keyboard('co');
  expect(combobox).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option', { name: 'Codewars' }).id,
  );
});

it('opens on Space, then Space picks the active option', async () => {
  const { user, onChange, combobox } = setup();
  combobox.focus();
  await user.keyboard(' ');
  expect(combobox).toHaveAttribute('aria-expanded', 'true');
  await user.keyboard('{ArrowDown} ');
  expect(onChange).toHaveBeenCalledWith('frontend-mentor');
});

it('closes on Escape without changing the platform', async () => {
  const { user, onChange, combobox } = setup();
  combobox.focus();
  await user.keyboard('{ArrowDown}{ArrowDown}{Escape}');
  expect(combobox).toHaveAttribute('aria-expanded', 'false');
  expect(onChange).not.toHaveBeenCalled();
});

it('picks the active option when Tab leaves', async () => {
  const { user, onChange, combobox } = setup();
  combobox.focus();
  await user.keyboard('{ArrowDown}{ArrowDown}');
  await user.tab();
  expect(onChange).toHaveBeenCalledWith('frontend-mentor');
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

it('closes without a change when clicking elsewhere', async () => {
  const { user, onChange, combobox } = setup();
  await user.click(combobox);
  await user.click(document.body);
  expect(combobox).toHaveAttribute('aria-expanded', 'false');
  expect(onChange).not.toHaveBeenCalled();
});

it('focuses the combobox from its label', async () => {
  const { user, combobox } = setup();
  await user.click(screen.getByText('Platform'));
  expect(combobox).toHaveFocus();
});

it('does not report a change when the current platform is picked again', async () => {
  const { user, onChange, combobox } = setup('github');
  await user.click(combobox);
  await user.click(screen.getByRole('option', { name: 'GitHub' }));
  expect(onChange).not.toHaveBeenCalled();
});

it('cycles through platforms starting with the same letter when it is typed again', async () => {
  // Each key press counts as a fresh search (more than the type-ahead pause apart)
  let now = 0;
  vi.spyOn(Date, 'now').mockImplementation(() => (now += 1000));
  const { user, combobox } = setup();
  combobox.focus();
  await user.keyboard('{ArrowDown}c');
  expect(combobox).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option', { name: 'Codewars' }).id,
  );
  await user.keyboard('c');
  expect(combobox).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option', { name: 'Codepen' }).id,
  );
});
