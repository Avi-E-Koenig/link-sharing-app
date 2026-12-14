import { act, render, screen } from '@testing-library/react';
import { Toast, TOAST_MS } from './Toast.tsx';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('keeps an empty live region in the page before any message', () => {
  render(<Toast toast={null} onDone={vi.fn()} />);
  expect(screen.getByTestId('toast-region')).toHaveAttribute('aria-live', 'polite');
  expect(screen.getByTestId('toast-region')).toBeEmptyDOMElement();
});

it('shows the message, then asks to be cleared after a while', () => {
  const onDone = vi.fn();
  render(<Toast toast={{ id: 1, kind: 'saved' }} onDone={onDone} />);
  expect(screen.getByText('Your changes have been successfully saved!')).toBeInTheDocument();

  act(() => vi.advanceTimersByTime(TOAST_MS - 1));
  expect(onDone).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1));
  expect(onDone).toHaveBeenCalledOnce();
});

it('restarts the timer for a repeated message', () => {
  const onDone = vi.fn();
  const { rerender } = render(<Toast toast={{ id: 1, kind: 'copied' }} onDone={onDone} />);
  expect(screen.getByText('The link has been copied to your clipboard!')).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(TOAST_MS - 100));
  rerender(<Toast toast={{ id: 2, kind: 'copied' }} onDone={onDone} />);
  act(() => vi.advanceTimersByTime(TOAST_MS - 100));
  expect(onDone).not.toHaveBeenCalled();
});

it('has a message for a failed save', () => {
  render(<Toast toast={{ id: 1, kind: 'save-failed' }} onDone={vi.fn()} />);
  expect(screen.getByText(/couldn’t save/i)).toBeInTheDocument();
});
