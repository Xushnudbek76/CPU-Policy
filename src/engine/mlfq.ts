import { computeSimulationMetrics } from './metrics';
import { runRoundRobin } from './shared';
import type { Process, SimConfig, SimulationResult } from '../types/scheduler';

export function runMLFQ(processes: Process[], config: SimConfig): SimulationResult {
  return computeSimulationMetrics(
    'MLFQ',
    'Multilevel Feedback Queue',
    processes,
    runRoundRobin(processes, config),
  );
}
