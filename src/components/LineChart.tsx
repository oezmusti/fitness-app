import { type PointerEvent, useState } from 'react';
import { useElementWidth } from '../hooks/useElementWidth';
import type { IsoDate } from '../types';
import { formatDate, parseIsoDate } from '../utils/dates';
import { formatNumber } from '../utils/format';

const HEIGHT = 170;
const MARGIN = { left: 38, right: 14, top: 14, bottom: 26 };

export interface ChartPoint {
  date: IsoDate;
  value: number;
  details?: string;
}

const toTime = (point: ChartPoint) => parseIsoDate(point.date).getTime();

/** Rechnet Datum und Wert in Positionen im Bild um. */
function createScales(points: ChartPoint[], width: number) {
  const values = points.map(point => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padding = (max - min || 2) * 0.12;
  const low = min - padding;
  const high = max + padding;

  const times = points.map(toTime);
  const firstTime = Math.min(...times);
  const duration = Math.max(...times) - firstTime || 1;
  const plotWidth = width - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;

  return {
    min,
    max,
    toX: (point: ChartPoint) => MARGIN.left + ((toTime(point) - firstTime) / duration) * plotWidth,
    toY: (value: number) => MARGIN.top + ((high - value) / (high - low)) * plotHeight,
  };
}

interface ChartImageProps {
  points: ChartPoint[];
  selectedPoint: ChartPoint;
  label: string;
  onSelect: (index: number) => void;
}

function ChartImage({ points, selectedPoint, label, onSelect }: ChartImageProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const { min, max, toX, toY } = createScales(points, width);
  const right = width - MARGIN.right;
  const labelDecimals = max - min < 5 ? 1 : 0;

  const selectNearestPoint = (event: PointerEvent<HTMLDivElement>) => {
    const pointerX = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const distances = points.map(point => Math.abs(toX(point) - pointerX));
    onSelect(distances.indexOf(Math.min(...distances)));
  };

  return (
    <div ref={ref} className="chart" onPointerDown={selectNearestPoint} onPointerMove={selectNearestPoint}>
      {width > 0 && (
        <svg role="img" aria-label={label}>
          {[min, (min + max) / 2, max].map((value, index) => (
            <g key={index}>
              <line x1={MARGIN.left} x2={right} y1={toY(value)} y2={toY(value)} />
              <text x="0" y={toY(value) + 4}>
                {formatNumber(value, labelDecimals)}
              </text>
            </g>
          ))}
          <text x={MARGIN.left} y={HEIGHT - 4}>
            {points[0] && formatDate(points[0].date)}
          </text>
          <text x={right} y={HEIGHT - 4} textAnchor="end">
            {formatDate(points.at(-1)?.date ?? selectedPoint.date)}
          </text>
          <polyline points={points.map(point => `${toX(point)},${toY(point.value)}`).join(' ')} />
          <circle r="6" cx={toX(selectedPoint)} cy={toY(selectedPoint.value)} />
        </svg>
      )}
    </div>
  );
}

/** Verlauf als Linie. Mit dem Finger lassen sich einzelne Werte ablesen. */
export function LineChart({ points, unit }: { points: ChartPoint[]; unit: string }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const first = points[0];
  const last = points.at(-1);

  if (!first || !last || points.length < 2) {
    return (
      <p className="muted">
        {first && `Ein Eintrag bisher: ${formatNumber(first.value)} ${unit}. `}
        Ab zwei Einträgen siehst du hier den Verlauf.
      </p>
    );
  }

  const selected = (selectedIndex !== null && points[selectedIndex]) || last;
  return (
    <>
      <p className="chart-readout">
        <b>
          {formatNumber(selected.value)} {unit}
        </b>{' '}
        am {formatDate(selected.date)}
        {selected.details && <br />}
        {selected.details}
      </p>
      <ChartImage
        points={points}
        selectedPoint={selected}
        label={`Verlauf von ${formatNumber(first.value)} bis ${formatNumber(last.value)} ${unit}`}
        onSelect={setSelectedIndex}
      />
    </>
  );
}
