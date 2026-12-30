/** Symbole als Linien in einem Raster von 24 × 24 */
const ICON_PATHS = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 104 0 2 2 0 10-4 0M6 17a2 2 0 104 0 2 2 0 10-4 0',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  dumbbell: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',
  food: 'M7 3v7a2 2 0 004 0V3M9 12v9M17 3c-2 1-3 4-3 8h3v10',
  play: 'M8 5l11 7-11 7z',
  dice: 'M4 7h3.5l8 10H20M4 17h3.5l2.4-3M13.1 10l2.4-3H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5',
  minus: 'M5 12h14',
  chart: 'M4 19V5M4 19h16M8 15l4-5 3 3 5-7',
  swap: 'M4 8h14l-4-4M20 16H6l4 4',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 9v6M12 9v6M16 9v6',
  phone: 'M8 3h8a1 1 0 011 1v16a1 1 0 01-1 1H8a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2',
  grip: 'M5 9h14M5 15h14',
  share: 'M12 15V4M8 8l4-4 4 4M8 11H5v9h14v-9h-3',
} as const;

export type IconName = keyof typeof ICON_PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}
