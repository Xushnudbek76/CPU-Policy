import { computeSimulationMetrics } from './metrics';
import { runNonPreemptive } from './shared';
import type { Process, SimConfig, SimulationResult } from '../types/scheduler';

export function runFCFS(processes: Process[], config: SimConfig): SimulationResult {
  return computeSimulationMetrics('FCFS', 'First-Come, First-Served', processes, runNonPreemptive(processes, config, 'FCFS'));
}
