import { figureOutlines } from '../data/muscleFigure';
import { getMuscleLoads, SUPPORTING, TRAINED_DIRECTLY } from '../domain/exercises';
import type { Muscle } from '../types';

type Side = 'front' | 'back';

const SIDES: { side: Side; label: string; left: number }[] = [
  { side: 'front', label: 'Vorderseite', left: 0 },
  { side: 'back', label: 'Rückseite', left: 724 },
];

/** Welche Fläche der Figur zu einem Muskel gehört. side begrenzt auf eine Seite. */
const FIGURE_PARTS: Record<Muscle, { part: string; side?: Side }> = {
  Brust: { part: 'chest' },
  Rücken: { part: 'upper-back' },
  Nacken: { part: 'trapezius' },
  'Unterer Rücken': { part: 'lower-back' },
  'Vordere Schulter': { part: 'deltoids', side: 'front' },
  'Seitliche Schulter': { part: 'deltoids' },
  'Hintere Schulter': { part: 'deltoids', side: 'back' },
  Bizeps: { part: 'biceps' },
  Trizeps: { part: 'triceps' },
  Unterarme: { part: 'forearm' },
  Bauch: { part: 'abs' },
  'Seitlicher Bauch': { part: 'obliques' },
  Po: { part: 'gluteal' },
  'Beine vorn': { part: 'quadriceps' },
  'Beine hinten': { part: 'hamstring' },
  Innenschenkel: { part: 'adductors' },
  Waden: { part: 'calves' },
};

/** Stärkste Belastung je Muskel über alle Übungen */
function getHighestLoads(exerciseNames: string[]): Map<Muscle, number> {
  const loads = new Map<Muscle, number>();
  for (const [muscle, load] of exerciseNames.flatMap(getMuscleLoads)) {
    loads.set(muscle, Math.max(loads.get(muscle) ?? 0, load));
  }
  return loads;
}

function getPartClass(loads: Map<Muscle, number>, side: Side, part: string): string | undefined {
  const partLoads = [...loads]
    .filter(([muscle]) => {
      const figurePart = FIGURE_PARTS[muscle];
      return figurePart.part === part && (!figurePart.side || figurePart.side === side);
    })
    .map(([, load]) => load);
  if (partLoads.includes(TRAINED_DIRECTLY)) return 'direct';
  return partLoads.length ? 'supporting' : undefined;
}

function LegendEntry({ type, title, muscles }: { type: string; title: string; muscles: Muscle[] }) {
  if (!muscles.length) return null;
  return (
    <>
      <p>
        <i className={type} />
        <b>{title}</b>
      </p>
      <p className="muted">{muscles.join(', ')}</p>
    </>
  );
}

/** Körper von vorn und hinten mit den Muskeln, die diese Übungen trainieren */
export const MuscleFigure = ({ exerciseNames }: { exerciseNames: string[] }) => (
  <MuscleLoadFigure loads={getHighestLoads(exerciseNames)} emptyText="Noch keine Übung gewählt." />
);

interface MuscleLoadFigureProps {
  loads: Map<Muscle, number>;
  /** Steht neben der Figur, solange kein Muskel markiert ist. */
  emptyText: string;
}

/** Dieselbe Figur für einzeln gewählte Muskeln */
export function MuscleLoadFigure({ loads, emptyText }: MuscleLoadFigureProps) {
  const getMusclesWithLoad = (load: number) =>
    [...loads].filter(entry => entry[1] === load).map(([muscle]) => muscle);

  return (
    <div className="muscle-figure">
      {SIDES.map(({ side, label, left }) => (
        <svg key={side} viewBox={`${left} 90 724 1330`} role="img" aria-label={label}>
          {figureOutlines[side].map(({ part, path }, index) => (
            <path key={index} className={getPartClass(loads, side, part)} d={path} />
          ))}
        </svg>
      ))}
      <div>
        {loads.size === 0 && <p className="muted">{emptyText}</p>}
        <LegendEntry type="direct" title="Direkt" muscles={getMusclesWithLoad(TRAINED_DIRECTLY)} />
        <LegendEntry type="supporting" title="Unterstützt" muscles={getMusclesWithLoad(SUPPORTING)} />
      </div>
    </div>
  );
}
