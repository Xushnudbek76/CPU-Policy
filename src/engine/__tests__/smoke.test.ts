import { describe, expect, it } from 'vitest';
import { WORKLOAD_PRESETS } from '../../data/presets';
import { runAllPolicies } from '../runAll';

describe('runAllPolicies', () => {
  it('returns a result for each supported policy', () => {
    const preset = WORKLOAD_PRESETS[0];
    const results = runAllPolicies(preset.processes, {
      quantum: preset.recommendedQuantum,
      contextSwitchCost: 0,
    });

    expect(results).toHaveLength(5);
    expect(results.map(({ policyId }) => policyId)).toEqual([
      'FCFS',
      'SJF',
      'RR',
      'PRIORITY_AGING',
      'MLFQ',
    ]);
  });
});
