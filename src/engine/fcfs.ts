import { computeSimulationMetrics } from './metrics';
import type { GanttSegment, Process, SimConfig, SimulationResult } from '../types/scheduler';

export function runFCFS(processes: Process[], config: SimConfig): SimulationResult {
  const orderedProcesses = [...processes].sort(
    (left, right) =>
      left.arrivalTime - right.arrivalTime ||
      left.id.localeCompare(right.id, undefined, { numeric: true }),
  );
  const gantt: GanttSegment[] = [];
  let time = 0;
  let previousProcessId: string | undefined;

  for (const process of orderedProcesses) {
    if (process.arrivalTime > time) {
      gantt.push({ processId: 'IDLE', start: time, end: process.arrivalTime });
      time = process.arrivalTime;
    }

    if (
      previousProcessId !== undefined &&
      previousProcessId !== process.id &&
      config.contextSwitchCost > 0
    ) {
      gantt.push({
        processId: 'CS',
        start: time,
        end: time + config.contextSwitchCost,
      });
      time += config.contextSwitchCost;
    }

    gantt.push({ processId: process.id, start: time, end: time + process.burstTime });
    time += process.burstTime;
    previousProcessId = process.id;
  }

  return computeSimulationMetrics(
    'FCFS',
    'FCFS (First-Come, First-Served)',
    processes,
    gantt,
  );
}
