import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { PLATFORMS, getPlatform } from '../domain/platforms.ts';
import './PlatformSelect.scss';

type Props = { label: string; value: string; onChange: (platformId: string) => void };

const TYPEAHEAD_MS = 500;

/**
 * A select-only combobox (WAI-ARIA APG pattern), because a native <select>
 * can't show the platform icons the design puts in each option. Focus stays
 * on the combobox; aria-activedescendant points at the active option.
 */
export function PlatformSelect({ label, value, onChange }: Props) {
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const optionId = (platformId: string) => `${id}-option-${platformId}`;

  const comboRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const typed = useRef({ text: '', at: 0 });

  const selectedIndex = PLATFORMS.findIndex((p) => p.id === value);
  const selected = getPlatform(value);

  // Fixed position, so the scrolling links list can't clip it: under the field,
  // or above it when there's no room below
  useLayoutEffect(() => {
    const list = listRef.current;
    const combo = comboRef.current;
    if (!open || !list || !combo) return;

    function place() {
      if (!list || !combo) return;
      const box = combo.getBoundingClientRect();
      const height = list.offsetHeight;
      const below = window.innerHeight - box.bottom;
      const top = below < height && box.top > below ? box.top - height : box.bottom;
      Object.assign(list.style, {
        top: `${top}px`,
        left: `${box.left}px`,
        width: `${box.width}px`,
      });
    }

    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open]);

  // Keep the active option visible when the arrow keys move past the scroll edge
  useEffect(() => {
    if (!open) return;
    listRef.current?.children[active]?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active]);

  function openList(index = selectedIndex) {
    setActive(index);
    setOpen(true);
  }

  function pick(index: number) {
    setOpen(false);
    const platform = PLATFORMS[index];
    if (platform.id !== value) onChange(platform.id);
  }

  /** Index of the next platform whose name starts with the typed letters. */
  function matchTyped(key: string, from: number): number {
    const now = Date.now();
    const text = now - typed.current.at > TYPEAHEAD_MS ? key : typed.current.text + key;
    typed.current = { text, at: now };
    const lower = text.toLowerCase();
    // A fresh single letter searches after the current option, so repeating it cycles
    const start = text.length === 1 ? from + 1 : from;
    const order = [...PLATFORMS.slice(start), ...PLATFORMS.slice(0, start)];
    const match = order.find((p) => p.name.toLowerCase().startsWith(lower));
    return match ? PLATFORMS.indexOf(match) : from;
  }

  function handleKeyDown(event: KeyboardEvent) {
    const last = PLATFORMS.length - 1;
    const { key } = event;

    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(key)) {
        event.preventDefault();
        if (key === 'Home') openList(0);
        else if (key === 'End') openList(last);
        else openList();
      } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        openList(matchTyped(key, selectedIndex));
      }
      return;
    }

    switch (key) {
      case 'ArrowDown':
        event.preventDefault();
        setActive((i) => Math.min(i + 1, last));
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (event.altKey) pick(active);
        else setActive((i) => Math.max(i - 1, 0));
        break;
      case 'Home':
        event.preventDefault();
        setActive(0);
        break;
      case 'End':
        event.preventDefault();
        setActive(last);
        break;
      case 'PageDown':
        event.preventDefault();
        setActive((i) => Math.min(i + 10, last));
        break;
      case 'PageUp':
        event.preventDefault();
        setActive((i) => Math.max(i - 10, 0));
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        pick(active);
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        break;
      case 'Tab':
        pick(active);
        break;
      default:
        if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          setActive(matchTyped(key, active));
        }
    }
  }

  return (
    <div className="platform-select">
      <span
        className="platform-select__label"
        id={labelId}
        onClick={() => comboRef.current?.focus()}
      >
        {label}
      </span>
      <div
        ref={comboRef}
        className="platform-select__combobox"
        role="combobox"
        tabIndex={0}
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-expanded={open}
        aria-activedescendant={open ? optionId(PLATFORMS[active].id) : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        onBlur={() => setOpen(false)}
      >
        <img className="platform-select__icon" src={`/images/${selected.icon}`} alt="" />
        <span className="platform-select__value">{selected.name}</span>
      </div>
      {/* Always in the page (hidden when closed) so aria-controls points at it */}
      <ul
        ref={listRef}
        className="platform-select__list"
        id={listId}
        hidden={!open}
        role="listbox"
        aria-labelledby={labelId}
        tabIndex={-1}
        // Keep focus on the combobox while the mouse picks an option
        onMouseDown={(e) => e.preventDefault()}
      >
        {PLATFORMS.map((platform, index) => (
          <li
            key={platform.id}
            id={optionId(platform.id)}
            className={[
              'platform-select__option',
              index === active && 'platform-select__option--active',
            ]
              .filter(Boolean)
              .join(' ')}
            role="option"
            aria-selected={platform.id === value}
            onClick={() => pick(index)}
            onMouseMove={() => setActive(index)}
          >
            <span
              className="platform-select__option-icon"
              style={{ '--icon': `url('/images/${platform.icon}')` } as CSSProperties}
            />
            {platform.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
