import { computeSimulationMetrics } from './metrics';
import { runNonPreemptive } from './shared';
import type { Process, SimConfig, SimulationResult } from '../types/scheduler';

export function runSJF(processes: Process[], config: SimConfig): SimulationResult {
  return computeSimulationMetrics('SJF', 'Shortest Job First', processes, runNonPreemptive(processes, config, 'SJF'));
}
