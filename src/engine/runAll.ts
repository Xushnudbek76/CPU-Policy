import { runFCFS } from './fcfs';
import { runMLFQ } from './mlfq';
import { runPriority } from './priority';
import { runRR } from './rr';
import { runSJF } from './sjf';
import type { Process, SimConfig, SimulationResult } from '../types/scheduler';

export function runAllPolicies(processes: Process[], config: SimConfig): SimulationResult[] {
  return [
    runFCFS(processes, config),
    runSJF(processes, config),
    runRR(processes, config),
    runPriority(processes, config),
    runMLFQ(processes, config),
  ];
}
