import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react';
import { classNames } from '../utils/dom';
import { ExerciseThumbnail } from './ExerciseImage';
import { Icon } from './Icon';

interface Drag {
  fromIndex: number;
  toIndex: number;
  startY: number;
  offset: number;
  rowHeight: number;
}

/** Um wie viel eine Zeile verschoben erscheint, solange eine andere gezogen wird */
function getRowOffset(index: number, drag: Drag | null): number {
  if (!drag) return 0;
  const { fromIndex, toIndex, offset, rowHeight } = drag;
  if (index === fromIndex) return offset;
  if (index > fromIndex && index <= toIndex) return -rowHeight;
  if (index < fromIndex && index >= toIndex) return rowHeight;
  return 0;
}

interface ReorderListProps {
  exerciseNames: string[];
  onMove: (fromIndex: number, toIndex: number) => void;
}

/** Übungen am Griff rechts in eine andere Reihenfolge ziehen, mit Tastatur über die Pfeiltasten */
export function ReorderList({ exerciseNames, onMove }: ReorderListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const lastIndex = exerciseNames.length - 1;
  const limitIndex = (index: number) => Math.min(lastIndex, Math.max(0, index));

  const startDrag = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const rowHeight = event.currentTarget.parentElement?.offsetHeight ?? 1;
    setDrag({ fromIndex: index, toIndex: index, startY: event.clientY, offset: 0, rowHeight });
  };
  const continueDrag = ({ clientY }: PointerEvent) => {
    if (!drag) return;
    const offset = clientY - drag.startY;
    setDrag({ ...drag, offset, toIndex: limitIndex(drag.fromIndex + Math.round(offset / drag.rowHeight)) });
  };
  const finishDrag = () => {
    if (drag && drag.toIndex !== drag.fromIndex) onMove(drag.fromIndex, drag.toIndex);
    setDrag(null);
  };

  const moveWithKeyboard = (event: KeyboardEvent, index: number) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const newIndex = limitIndex(index + step);
    if (newIndex === index) return;
    onMove(index, newIndex);
    listRef.current?.querySelectorAll('button')[newIndex]?.focus();
  };

  return (
    <div ref={listRef} className={classNames('list reorder-list', drag !== null && 'is-dragging')}>
      {exerciseNames.map((name, index) => (
        <div
          key={index}
          className={classNames('row', index === drag?.fromIndex && 'dragged')}
          style={{ transform: `translateY(${getRowOffset(index, drag)}px)` }}
        >
          <ExerciseThumbnail name={name} />
          <div className="ellipsis">{name}</div>
          <button
            type="button"
            className="icon-button drag-handle"
            aria-label={`${name} verschieben, Platz ${index + 1} von ${exerciseNames.length}`}
            onPointerDown={event => startDrag(event, index)}
            onPointerMove={continueDrag}
            onPointerUp={finishDrag}
            onPointerCancel={() => setDrag(null)}
            onKeyDown={event => moveWithKeyboard(event, index)}
          >
            <Icon name="grip" />
          </button>
        </div>
      ))}
    </div>
  );
}
