import { computeSimulationMetrics } from './metrics';
import type { GanttSegment, Process, SimConfig, SimulationResult } from '../types/scheduler';

export function runSJF(processes: Process[], config: SimConfig): SimulationResult {
  const pending = [...processes];
  const gantt: GanttSegment[] = [];
  let time = 0;
  let previousProcessId: string | undefined;

  while (pending.length > 0) {
    const available = pending
      .filter(({ arrivalTime }) => arrivalTime <= time)
      .sort(
        (left, right) =>
          left.burstTime - right.burstTime ||
          left.arrivalTime - right.arrivalTime ||
          left.id.localeCompare(right.id, undefined, { numeric: true }),
      );

    if (available.length === 0) {
      const nextArrival = Math.min(...pending.map(({ arrivalTime }) => arrivalTime));
      if (nextArrival > time) {
        gantt.push({ processId: 'IDLE', start: time, end: nextArrival });
      }
      time = nextArrival;
      continue;
    }

    const process = available[0];
    if (previousProcessId !== undefined && previousProcessId !== process.id && config.contextSwitchCost > 0) {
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
    pending.splice(pending.indexOf(process), 1);
  }

  return computeSimulationMetrics('SJF', 'Shortest Job First', processes, gantt);
}
