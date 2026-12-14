import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type Modifier,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useRef, type ReactNode } from 'react';
import type { Link } from '../data/userData.ts';
import { getPlatform } from '../domain/platforms.ts';

/** Cards only move up and down. */
const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });

const INSTRUCTIONS =
  'To reorder, press Space or Enter to pick the link up, use the up and down arrow keys to move it, then Space or Enter to drop it, or Escape to cancel.';

/**
 * Drag-and-drop reordering (dnd-kit): mouse, touch and keyboard on each
 * card's handle, with screen reader announcements that name the platform,
 * since the link numbers change as cards move. The announcements go to the
 * page's own live region (`onAnnounce`): dnd-kit's uses role="status",
 * which Orca doesn't read.
 */
export function SortableLinks({
  links,
  onMove,
  onAnnounce,
  children,
}: {
  links: Link[];
  onMove: (from: number, to: number) => void;
  onAnnounce: (message: string) => void;
  children: ReactNode;
}) {
  const sensors = useSensors(
    // A small distance so a click on the handle isn't a drag
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // dnd-kit reports a drag-over for the card's own spot right after pick-up;
  // announce a move only when the spot changes, so "Picked up" isn't replaced
  const lastOver = useRef<UniqueIdentifier | null>(null);

  const indexOf = (id: UniqueIdentifier) => links.findIndex((l) => l.id === id);
  const describe = (id: UniqueIdentifier) => {
    const link = links[indexOf(id)];
    return link ? `${getPlatform(link.platformId).name} link` : 'Link';
  };
  const position = (id: UniqueIdentifier) => `position ${indexOf(id) + 1} of ${links.length}`;

  // Each returns undefined so dnd-kit's own region stays empty
  const say = (message: string) => {
    onAnnounce(message);
    return undefined;
  };

  const announcements: Announcements = {
    onDragStart: ({ active }) => {
      lastOver.current = active.id;
      return say(`Picked up ${describe(active.id)} at ${position(active.id)}.`);
    },
    onDragOver: ({ active, over }) => {
      if (!over || over.id === lastOver.current) return undefined;
      lastOver.current = over.id;
      return say(`${describe(active.id)} moved to ${position(over.id)}.`);
    },
    onDragEnd: ({ active, over }) =>
      say(
        over
          ? `${describe(active.id)} dropped at ${position(over.id)}.`
          : `${describe(active.id)} dropped.`,
      ),
    onDragCancel: ({ active }) =>
      say(`Reordering cancelled. ${describe(active.id)} is back at ${position(active.id)}.`),
  };

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    onMove(indexOf(active.id), indexOf(over.id));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[verticalOnly]}
      accessibility={{ announcements, screenReaderInstructions: { draggable: INSTRUCTIONS } }}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={links.map((l) => l.id)} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}
