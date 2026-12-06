import { computeSimulationMetrics } from './metrics';
import type {
  GanttSegment,
  Process,
  SimConfig,
  SimulationResult,
} from '../types/scheduler';

export function runRR(processes: Process[], config: SimConfig): SimulationResult {
  const pending = processes
    .map((process, order) => ({ process, order }))
    .sort(
      (left, right) =>
        left.process.arrivalTime - right.process.arrivalTime || left.order - right.order,
    );
  const remaining = new Map(processes.map((process) => [process.id, process.burstTime]));
  const ready: Process[] = [];
  const gantt: GanttSegment[] = [];
  const quantum = Math.max(1, config.quantum);
  let time = 0;
  let nextArrival = 0;
  let previousProcessId: string | undefined;

  const admitArrivals = () => {
    while (
      nextArrival < pending.length &&
      pending[nextArrival].process.arrivalTime <= time
    ) {
      ready.push(pending[nextArrival].process);
      nextArrival += 1;
    }
  };

  while (nextArrival < pending.length || ready.length > 0) {
    admitArrivals();

    if (ready.length === 0) {
      const nextTime = pending[nextArrival].process.arrivalTime;
      if (nextTime > time) gantt.push({ processId: 'IDLE', start: time, end: nextTime });
      time = nextTime;
      continue;
    }

    const process = ready.shift();
    if (!process) continue;

    if (
      previousProcessId !== undefined &&
      previousProcessId !== process.id &&
      config.contextSwitchCost > 0
    ) {
      const end = time + config.contextSwitchCost;
      gantt.push({ processId: 'CS', start: time, end });
      time = end;
      admitArrivals();
    }

    const slice = Math.min(quantum, remaining.get(process.id) ?? 0);
    if (slice <= 0) continue;
    gantt.push({ processId: process.id, start: time, end: time + slice });
    time += slice;
    remaining.set(process.id, (remaining.get(process.id) ?? 0) - slice);

    // Arrivals at the quantum boundary join the queue before the expired process.
    admitArrivals();
    if ((remaining.get(process.id) ?? 0) > 0) ready.push(process);
    previousProcessId = process.id;
  }

  return computeSimulationMetrics('RR', 'Round Robin', processes, gantt);
}
