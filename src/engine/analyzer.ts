import type { PolicyId, SimulationResult, TradeoffInsight } from '../types/scheduler';

export function analyzePolicies(results: SimulationResult[]): TradeoffInsight {
  const choose = (metric: keyof SimulationResult['summary'], direction: 'min' | 'max'): PolicyId | 'All tie' => {
    if (results.length === 0) return 'FCFS';
    const values = results.map(({ summary }) => summary[metric]);
    if (values.every((value) => value === values[0])) return 'All tie';
    const sorted = [...results].sort((left, right) =>
      direction === 'min'
        ? left.summary[metric] - right.summary[metric]
        : right.summary[metric] - left.summary[metric],
    );
    return sorted[0].policyId;
  };

  const lowestMaxWait = results.length
    ? Math.min(...results.map(({ summary }) => summary.maxWait))
    : 0;
  const starvationWarnings = results.flatMap((result) => {
    const severeWaits = result.processMetrics
      .filter(({ waitingTime, burstTime }) => waitingTime > Math.max(10, burstTime * 3))
      .map(({ name, waitingTime }) => `${name} waited ${waitingTime.toFixed(1)} ticks`);
    const unusuallyHighMaxWait =
      result.summary.maxWait > 0 &&
      (lowestMaxWait === 0 || result.summary.maxWait > 2.5 * lowestMaxWait);

    if (severeWaits.length === 0 && !unusuallyHighMaxWait) return [];
    const detail = severeWaits.length
      ? severeWaits.join(', ')
      : `maximum wait ${result.summary.maxWait.toFixed(1)} ticks`;
    return [`${result.policyName}: ${detail}.`];
  });
  const responseResult = results.find(
    ({ policyId }) => policyId === choose('avgResponse', 'min'),
  );
  const responseChoice = choose('avgResponse', 'min');
  const throughputResult = results.find(
    ({ policyId }) => policyId === choose('throughput', 'max'),
  );
  const throughputChoice = choose('throughput', 'max');
  const fairnessResult = results.find(
    ({ policyId }) => policyId === choose('fairnessIndex', 'max'),
  );
  const fairnessChoice = choose('fairnessIndex', 'max');

  return {
    bestResponsePolicy: choose('avgResponse', 'min'),
    bestThroughputPolicy: choose('throughput', 'max'),
    fairestPolicy: choose('fairnessIndex', 'max'),
    starvationWarnings,
    bullets: results.length
      ? [
          responseChoice === 'All tie'
            ? 'All policies have equal average response time for this workload.'
            : `${responseResult?.policyName ?? 'No policy'} gives the quickest first response on this workload (average ${responseResult?.summary.avgResponse.toFixed(1) ?? '0.0'} ticks).`,
          throughputChoice === 'All tie'
            ? 'All policies have equal throughput for this workload.'
            : `${throughputResult?.policyName ?? 'No policy'} completes the most work per unit time (${throughputResult?.summary.throughput.toFixed(3) ?? '0.000'} processes per tick); shorter total runs can favor throughput.`,
          fairnessChoice === 'All tie'
            ? 'All policies have equal Jain fairness for this workload.'
            : `${fairnessResult?.policyName ?? 'No policy'} distributes waiting most evenly (fairness index ${fairnessResult?.summary.fairnessIndex.toFixed(2) ?? '1.00'}); an even distribution does not always mean low average waiting.`,
          `Compare these winners with average wait and starvation warnings: policies that improve responsiveness or throughput may trade fairness away for long or low-priority jobs.`,
        ]
      : [],
  };
}
