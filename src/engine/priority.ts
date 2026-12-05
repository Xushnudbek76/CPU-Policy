import { computeSimulationMetrics } from './metrics';
import type { GanttSegment, Process, SimConfig, SimulationResult } from '../types/scheduler';

export function runPriorityAging(processes: Process[], config: SimConfig): SimulationResult {
  const pending = processes
    .filter(({ burstTime }) => burstTime > 0)
    .sort(
      (left, right) =>
        left.arrivalTime - right.arrivalTime || left.id.localeCompare(right.id),
    );
  const remaining = new Map(pending.map((process) => [process.id, process.burstTime]));
  const waitingTime = new Map(pending.map((process) => [process.id, 0]));
  const ready: Process[] = [];
  const gantt: GanttSegment[] = [];
  const agingInterval = config.agingInterval ?? 0;
  let nextArrivalIndex = 0;
  let time = 0;
  let previousProcessId: string | undefined;

  const appendSegment = (processId: string, start: number, end: number) => {
    const lastSegment = gantt[gantt.length - 1];
    if (lastSegment?.processId === processId && lastSegment.end === start) {
      lastSegment.end = end;
      return;
    }
    gantt.push({ processId, start, end });
  };

  const addArrivalsThrough = (endTime: number, intervalStart = endTime) => {
    while (
      nextArrivalIndex < pending.length &&
      pending[nextArrivalIndex].arrivalTime <= endTime
    ) {
      const process = pending[nextArrivalIndex];
      ready.push(process);
      waitingTime.set(
        process.id,
        Math.max(0, endTime - Math.max(intervalStart, process.arrivalTime)),
      );
      nextArrivalIndex += 1;
    }
  };

  const chooseNext = () =>
    [...ready].sort((left, right) => {
      const leftWait = waitingTime.get(left.id) ?? 0;
      const rightWait = waitingTime.get(right.id) ?? 0;
      const leftPriority =
        left.priority -
        (agingInterval > 0 ? Math.floor(leftWait / agingInterval) : 0);
      const rightPriority =
        right.priority -
        (agingInterval > 0 ? Math.floor(rightWait / agingInterval) : 0);
      return (
        leftPriority - rightPriority ||
        left.arrivalTime - right.arrivalTime ||
        left.id.localeCompare(right.id)
      );
    })[0];

  while (nextArrivalIndex < pending.length || ready.length > 0) {
    addArrivalsThrough(time);

    if (ready.length === 0) {
      const nextArrival = pending[nextArrivalIndex].arrivalTime;
      if (nextArrival > time) appendSegment('IDLE', time, nextArrival);
      time = nextArrival;
      continue;
    }

    let process = chooseNext();
    if (!process) continue;

    if (
      previousProcessId !== undefined &&
      previousProcessId !== process.id &&
      config.contextSwitchCost > 0
    ) {
      const switchEnd = time + config.contextSwitchCost;
      appendSegment('CS', time, switchEnd);
      for (const waitingProcess of ready) {
        waitingTime.set(
          waitingProcess.id,
          (waitingTime.get(waitingProcess.id) ?? 0) + config.contextSwitchCost,
        );
      }
      addArrivalsThrough(switchEnd, time);
      time = switchEnd;
      process = chooseNext();
      if (!process) continue;
    }

    ready.splice(ready.indexOf(process), 1);
    waitingTime.set(process.id, 0);
    const duration = Math.min(1, remaining.get(process.id) ?? 0);
    const runEnd = time + duration;
    appendSegment(process.id, time, runEnd);

    for (const waitingProcess of ready) {
      waitingTime.set(
        waitingProcess.id,
        (waitingTime.get(waitingProcess.id) ?? 0) + duration,
      );
    }
    addArrivalsThrough(runEnd, time);
    time = runEnd;
    remaining.set(process.id, (remaining.get(process.id) ?? 0) - duration);

    if ((remaining.get(process.id) ?? 0) > 0) {
      ready.push(process);
    }
    previousProcessId = process.id;
  }

  return computeSimulationMetrics(
    'PRIORITY_AGING',
    'Priority with Aging',
    processes,
    gantt,
  );
}
