import { LineChart } from '../../components/LineChart';
import type { WeightEntry } from '../../types';

export const WeightChart = ({ weights }: { weights: WeightEntry[] }) => (
  <div className="panel">
    <LineChart points={weights.map(({ date, kg }) => ({ date, value: kg }))} unit="kg" />
  </div>
);
