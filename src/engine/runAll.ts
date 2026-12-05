import { runFCFS } from './fcfs';
import { runMLFQ } from './mlfq';
import { runPriorityAging } from './priority';
import { runRR } from './rr';
import { runSJF } from './sjf';
import type { Process, SimConfig, SimulationResult } from '../types/scheduler';

export function runAllPolicies(processes: Process[], config: SimConfig): SimulationResult[] {
  return [
    runFCFS(processes, config),
    runSJF(processes, config),
    runRR(processes, config),
    runPriorityAging(processes, config),
    runMLFQ(processes, config),
  ];
}
