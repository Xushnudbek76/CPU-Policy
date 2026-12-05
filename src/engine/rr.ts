import { computeSimulationMetrics } from './metrics';
import { runRoundRobin } from './shared';
import type { Process, SimConfig, SimulationResult } from '../types/scheduler';

export function runRR(processes: Process[], config: SimConfig): SimulationResult {
  return computeSimulationMetrics('RR', 'Round Robin', processes, runRoundRobin(processes, config));
}
