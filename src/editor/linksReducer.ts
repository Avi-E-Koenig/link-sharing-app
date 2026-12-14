// The links being edited (a draft until Save). Pure, so every change is unit-tested.
import { PLATFORMS } from '../domain/platforms.ts';
import type { Link } from '../data/userData.ts';

export type LinksState = Link[];

export type LinksAction =
  | { type: 'add' }
  | { type: 'remove'; id: string }
  | { type: 'setPlatform'; id: string; platformId: string }
  | { type: 'setUrl'; id: string; url: string }
  | { type: 'move'; from: number; to: number }
  | { type: 'reset'; links: Link[] };

/** A new empty link on the first platform the list doesn't use yet. */
export function newLink(links: LinksState): Link {
  const used = new Set(links.map((l) => l.platformId));
  const platform = PLATFORMS.find((p) => !used.has(p.id)) ?? PLATFORMS[0];
  return { id: crypto.randomUUID(), platformId: platform.id, url: '' };
}

function update(links: LinksState, id: string, change: Partial<Link>): LinksState {
  return links.map((link) => (link.id === id ? { ...link, ...change } : link));
}

export function linksReducer(links: LinksState, action: LinksAction): LinksState {
  switch (action.type) {
    case 'add':
      return [...links, newLink(links)];
    case 'remove':
      return links.filter((link) => link.id !== action.id);
    case 'setPlatform':
      return update(links, action.id, { platformId: action.platformId });
    case 'setUrl':
      return update(links, action.id, { url: action.url });
    case 'move': {
      const { from, to } = action;
      if (from < 0 || to < 0 || from >= links.length || to >= links.length) return links;
      const next = [...links];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    }
    case 'reset':
      return action.links;
  }
}
