import type { PolicyId, SimulationResult, TradeoffInsight } from '../types/scheduler';

export function analyzePolicies(results: SimulationResult[]): TradeoffInsight {
  const choose = (metric: keyof SimulationResult['summary'], direction: 'min' | 'max'): PolicyId => {
    if (results.length === 0) return 'FCFS';
    const sorted = [...results].sort((left, right) =>
      direction === 'min'
        ? left.summary[metric] - right.summary[metric]
        : right.summary[metric] - left.summary[metric],
    );
    return sorted[0].policyId;
  };

  return {
    bestResponsePolicy: choose('avgResponse', 'min'),
    bestThroughputPolicy: choose('throughput', 'max'),
    fairestPolicy: choose('fairnessIndex', 'max'),
    starvationWarnings: [],
    bullets: results.length ? [`Compared ${results.length} scheduling policies.`] : [],
  };
}
