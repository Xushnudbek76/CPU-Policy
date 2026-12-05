import type { GanttSegment, Process, SimConfig } from '../types/scheduler';

export type SchedulingRule = 'FCFS' | 'SJF' | 'PRIORITY_AGING';

export function runNonPreemptive(
  processes: Process[],
  config: SimConfig,
  rule: SchedulingRule,
): GanttSegment[] {
  const pending = processes.map((process, order) => ({ process, order }));
  const gantt: GanttSegment[] = [];
  let time = 0;
  let previousProcessId: string | undefined;

  while (pending.length > 0) {
    const available = pending.filter(({ process }) => process.arrivalTime <= time);
    if (available.length === 0) {
      const nextArrival = Math.min(...pending.map(({ process }) => process.arrivalTime));
      if (nextArrival > time) gantt.push({ processId: 'IDLE', start: time, end: nextArrival });
      time = nextArrival;
      continue;
    }

    available.sort((left, right) => {
      if (rule === 'SJF') {
        return left.process.burstTime - right.process.burstTime || left.order - right.order;
      }
      if (rule === 'PRIORITY_AGING') {
        return left.process.priority - right.process.priority || left.order - right.order;
      }
      return (
        left.process.arrivalTime - right.process.arrivalTime ||
        left.order - right.order
      );
    });

    const [{ process }] = available;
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
    pending.splice(pending.findIndex(({ order }) => order === processes.indexOf(process)), 1);
  }

  return gantt;
}

export function runRoundRobin(processes: Process[], config: SimConfig): GanttSegment[] {
  const pending = processes
    .map((process, order) => ({ process, order }))
    .sort((left, right) => left.process.arrivalTime - right.process.arrivalTime || left.order - right.order);
  const remaining = new Map(processes.map((process) => [process.id, process.burstTime]));
  const queue: Process[] = [];
  const gantt: GanttSegment[] = [];
  const quantum = Math.max(1, Math.floor(config.quantum));
  let time = 0;
  let nextArrivalIndex = 0;
  let previousProcessId: string | undefined;

  while (nextArrivalIndex < pending.length || queue.length > 0) {
    while (nextArrivalIndex < pending.length && pending[nextArrivalIndex].process.arrivalTime <= time) {
      queue.push(pending[nextArrivalIndex].process);
      nextArrivalIndex += 1;
    }

    if (queue.length === 0) {
      const nextArrival = pending[nextArrivalIndex].process.arrivalTime;
      if (nextArrival > time) gantt.push({ processId: 'IDLE', start: time, end: nextArrival });
      time = nextArrival;
      continue;
    }

    const process = queue.shift();
    if (!process) continue;
    if (previousProcessId !== undefined && previousProcessId !== process.id && config.contextSwitchCost > 0) {
      gantt.push({ processId: 'CS', start: time, end: time + config.contextSwitchCost });
      time += config.contextSwitchCost;
      while (nextArrivalIndex < pending.length && pending[nextArrivalIndex].process.arrivalTime <= time) {
        queue.push(pending[nextArrivalIndex].process);
        nextArrivalIndex += 1;
      }
    }

    const slice = Math.min(quantum, remaining.get(process.id) ?? 0);
    if (slice <= 0) continue;
    gantt.push({ processId: process.id, start: time, end: time + slice });
    time += slice;
    remaining.set(process.id, (remaining.get(process.id) ?? 0) - slice);
    while (nextArrivalIndex < pending.length && pending[nextArrivalIndex].process.arrivalTime <= time) {
      queue.push(pending[nextArrivalIndex].process);
      nextArrivalIndex += 1;
    }
    if ((remaining.get(process.id) ?? 0) > 0) queue.push(process);
    previousProcessId = process.id;
  }

  return gantt;
}
