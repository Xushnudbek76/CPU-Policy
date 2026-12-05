import { computeSimulationMetrics } from './metrics';
import { runNonPreemptive } from './shared';
import type { Process, SimConfig, SimulationResult } from '../types/scheduler';

export function runPriorityAging(processes: Process[], config: SimConfig): SimulationResult {
  return computeSimulationMetrics(
    'PRIORITY_AGING',
    'Priority with Aging',
    processes,
    runNonPreemptive(processes, config, 'PRIORITY_AGING'),
  );
}
