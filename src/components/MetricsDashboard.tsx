import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SimulationResult } from '../types/scheduler';

type MetricsDashboardProps = {
  results: SimulationResult[];
};

const chartMetrics = [
  { key: 'avgWait', name: 'Avg wait', color: '#80d8ea' },
  { key: 'avgTurnaround', name: 'Avg turnaround', color: '#a994ff' },
  { key: 'avgResponse', name: 'Avg response', color: '#69ddb1' },
] as const;

const tableMetrics = [
  ...chartMetrics,
  { key: 'throughput', name: 'Throughput', color: '#ffbd7a' },
  { key: 'fairnessIndex', name: 'Jain fairness', color: '#ff86a7' },
] as const;

export function MetricsDashboard({ results }: MetricsDashboardProps) {
  const best = {
    avgWait: Math.min(...results.map(({ summary }) => summary.avgWait)),
    avgTurnaround: Math.min(...results.map(({ summary }) => summary.avgTurnaround)),
    avgResponse: Math.min(...results.map(({ summary }) => summary.avgResponse)),
    throughput: Math.max(...results.map(({ summary }) => summary.throughput)),
    fairnessIndex: Math.max(...results.map(({ summary }) => summary.fairnessIndex)),
  };
  const chartData = results.map(({ policyId, summary }) => ({
    policy: policyId,
    avgWait: summary.avgWait,
    avgTurnaround: summary.avgTurnaround,
    avgResponse: summary.avgResponse,
  }));
  const winners = (metric: keyof typeof best, direction: 'min' | 'max') => {
    const values = results.map(({ summary }) => summary[metric]);
    if (values.length === 0 || values.every((value) => value === values[0])) return [];
    const bestValue = direction === 'min'
      ? Math.min(...values)
      : Math.max(...values);
    return results
      .filter(({ summary }) => summary[metric] === bestValue)
      .map(({ policyId }) => policyId);
  };
  const metricLabel = (metric: keyof typeof best, direction: 'min' | 'max') => {
    const names = winners(metric, direction);
    if (names.length === 0) {
      const values = results.map(({ summary }) => summary[metric]);
      if (values.length > 0 && values.every((value) => value === values[0])) return 'All tie';
    }
    return names.length > 0 ? names.join(' · ') : '—';
  };
  const kpis = [
    { label: 'Best average wait', value: metricLabel('avgWait', 'min'), detail: `${best.avgWait.toFixed(2)} time units` },
    { label: 'Best average turnaround', value: metricLabel('avgTurnaround', 'min'), detail: `${best.avgTurnaround.toFixed(2)} time units` },
    { label: 'Best response', value: metricLabel('avgResponse', 'min'), detail: `${best.avgResponse.toFixed(2)} time units` },
    { label: 'Highest throughput', value: metricLabel('throughput', 'max'), detail: `${best.throughput.toFixed(3)} jobs / unit` },
    { label: 'Fairest policy', value: metricLabel('fairnessIndex', 'max'), detail: `${best.fairnessIndex.toFixed(3)} Jain index` },
  ];

  return (
    <section className="liquid-glass metrics-panel" aria-label="Metrics and trade-offs">
      <div className="section-heading">
        <div>
          <p className="section-kicker">PERFORMANCE COMPARISON</p>
          <h2>Metrics &amp; trade-offs</h2>
        </div>
      </div>
      <div className="kpi-grid">
        {kpis.map((kpi) => (
          <article className="liquid-glass-elevated kpi-card" key={kpi.label}>
            <span>{kpi.label}</span>
            <strong>{kpi.value}</strong>
            <small>{kpi.detail}</small>
          </article>
        ))}
      </div>

      <div className="chart-wrap" role="img" aria-label="Bar chart comparing scheduling policy metrics">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 12, right: 12, bottom: 4, left: -12 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.09)" vertical={false} />
            <XAxis dataKey="policy" tick={{ fill: 'currentColor', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'currentColor', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                background: 'rgba(25, 30, 48, 0.94)',
                border: '1px solid rgba(255,255,255,0.18)',
                borderRadius: 14,
                color: '#f5f6ff',
              }}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {chartMetrics.map(({ key, name, color }) => (
              <Bar dataKey={key} fill={color} key={key} name={name} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="comparison-table-wrap">
        <table className="comparison-table">
          <thead>
            <tr>
              <th>Policy</th><th>Avg wait</th><th>Avg turnaround</th><th>Avg response</th><th>Throughput</th><th>Fairness</th>
            </tr>
          </thead>
          <tbody>
            {results.map(({ policyId, summary }) => (
              <tr key={policyId}>
                <th scope="row">{policyId}</th>
                {tableMetrics.map(({ key }) => {
                  const value = summary[key];
                  const values = results.map(({ summary: itemSummary }) => itemSummary[key]);
                  const allEqual = values.every((item) => item === values[0]);
                  const isWinner = !allEqual && (
                    key === 'throughput' || key === 'fairnessIndex'
                      ? value === best[key]
                      : value === best[key]
                  );
                  return (
                    <td className="tabular-nums" key={key}>
                      {key === 'throughput' ? value.toFixed(3) : value.toFixed(2)}
                      {isWinner && <span className="winner-badge" title="Best result in this metric">WIN</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
