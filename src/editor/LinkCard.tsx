import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { forwardRef, useId } from 'react';
import { TextField } from '../components/TextField.tsx';
import type { Link } from '../data/userData.ts';
import { getPlatform } from '../domain/platforms.ts';
import { PlatformSelect } from './PlatformSelect.tsx';
import './LinkCard.scss';

type Props = {
  link: Link;
  number: number;
  error: string | null;
  onPlatformChange: (platformId: string) => void;
  onUrlChange: (url: string) => void;
  onRemove: () => void;
  /** how many links there are, to turn off the moves past either end */
  total: number;
  /** -1 moves the link up one place, 1 down */
  onStep: (step: -1 | 1) => void;
};

/**
 * One link being edited: drag handle, platform, URL and a Remove button.
 * Must sit inside SortableLinks, which handles the reordering.
 */
export const LinkCard = forwardRef<HTMLInputElement, Props>(function LinkCard(
  { link, number, error, onPlatformChange, onUrlChange, onRemove, total, onStep },
  urlRef,
) {
  const headingId = useId();
  const platform = getPlatform(link.platformId);
  // role="application": screen readers switch to focus mode on it, so the
  // arrow keys reach the drag instead of moving the reading cursor
  const sortable = useSortable({ id: link.id, attributes: { role: 'application' } });

  return (
    <li
      ref={sortable.setNodeRef}
      className={['link-card', sortable.isDragging && 'link-card--dragging']
        .filter(Boolean)
        .join(' ')}
      style={{
        transform: CSS.Translate.toString(sortable.transform),
        transition: sortable.transition,
      }}
      aria-labelledby={headingId}
      data-link-id={link.id}
    >
      <div className="link-card__header">
        <div
          ref={sortable.setActivatorNodeRef}
          className="link-card__handle"
          {...sortable.attributes}
          {...sortable.listeners}
          aria-label={`Reorder link #${number}`}
        >
          <img src="/images/icon-drag-and-drop.svg" alt="" width="12" height="6" />
        </div>
        <h2 className="link-card__title" id={headingId}>
          Link #{number}
        </h2>
        {/* Always shown: the single-pointer alternative to dragging (WCAG
            2.5.7), and screen readers in browse mode keep the arrow keys, so
            the keyboard drag alone doesn't work for them */}
        <span className="link-card__steps">
          {([-1, 1] as const).map((step) => {
            const off = step === -1 ? number === 1 : number === total;
            return (
              <button
                key={step}
                className="link-card__step"
                type="button"
                aria-disabled={off}
                // the visible word is part of the name (WCAG 2.5.3)
                aria-label={`Move link #${number} ${step === -1 ? 'up' : 'down'}`}
                onClick={() => !off && onStep(step)}
              >
                {step === -1 ? 'Up' : 'Down'}
              </button>
            );
          })}
        </span>
        <button
          className="link-card__remove"
          type="button"
          aria-label={`Remove link #${number}`}
          onClick={onRemove}
        >
          Remove
        </button>
      </div>
      <PlatformSelect label="Platform" value={link.platformId} onChange={onPlatformChange} />
      <TextField
        ref={urlRef}
        label="Link"
        icon="icon-link.svg"
        type="url"
        inputMode="url"
        autoComplete="url"
        spellCheck={false}
        placeholder={`e.g. ${platform.example}`}
        value={link.url}
        onChange={(e) => onUrlChange(e.target.value)}
        error={error}
      />
    </li>
  );
});
