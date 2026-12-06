import { computeSimulationMetrics } from './metrics';
import type {
  GanttSegment,
  Process,
  SimConfig,
  SimulationResult,
} from '../types/scheduler';

type MLFQJob = {
  process: Process;
  level: 0 | 1 | 2;
  quantumRemaining: number | null;
};

function runMultilevelFeedbackQueue(processes: Process[], config: SimConfig): GanttSegment[] {
  const pending = processes
    .map((process, order) => ({ process, order }))
    .sort(
      (left, right) =>
        left.process.arrivalTime - right.process.arrivalTime || left.order - right.order,
    );
  const q0 = Math.max(1, config.quantum);
  const q1 = q0 * 2;
  const queues: [MLFQJob[], MLFQJob[], MLFQJob[]] = [[], [], []];
  const remaining = new Map(processes.map((process) => [process.id, process.burstTime]));
  const gantt: GanttSegment[] = [];
  let time = 0;
  let nextArrival = 0;
  let nextBoost = 15;
  let previousProcessId: string | undefined;

  const admitArrivals = () => {
    while (
      nextArrival < pending.length &&
      pending[nextArrival].process.arrivalTime <= time
    ) {
      const process = pending[nextArrival].process;
      queues[0].push({ process, level: 0, quantumRemaining: q0 });
      nextArrival += 1;
    }
  };

  const boostReadyJobs = () => {
    const waiting = [...queues[0], ...queues[1], ...queues[2]];
    queues[0] = waiting.map(({ process }) => ({
      process,
      level: 0,
      quantumRemaining: q0,
    }));
    queues[1] = [];
    queues[2] = [];
  };

  const applyElapsedBoosts = () => {
    while (time >= nextBoost) {
      boostReadyJobs();
      nextBoost += 15;
    }
  };

  while (nextArrival < pending.length || queues.some((queue) => queue.length > 0)) {
    admitArrivals();
    applyElapsedBoosts();

    const level = queues.findIndex((queue) => queue.length > 0);
    if (level < 0) {
      const nextTime = Math.min(
        nextArrival < pending.length ? pending[nextArrival].process.arrivalTime : Infinity,
        nextBoost,
      );
      if (!Number.isFinite(nextTime)) break;
      if (nextTime > time) gantt.push({ processId: 'IDLE', start: time, end: nextTime });
      time = nextTime;
      continue;
    }

    const job = queues[level].shift();
    if (!job) continue;

    if (
      previousProcessId !== undefined &&
      previousProcessId !== job.process.id &&
      config.contextSwitchCost > 0
    ) {
      const end = time + config.contextSwitchCost;
      gantt.push({ processId: 'CS', start: time, end });
      time = end;
      admitArrivals();
      if (time >= nextBoost) {
        applyElapsedBoosts();
        job.level = 0;
        job.quantumRemaining = q0;
      }
    }

    const remainingTime = remaining.get(job.process.id) ?? 0;
    const quantumRemaining =
      job.level < 2
        ? job.quantumRemaining ?? (job.level === 0 ? q0 : q1)
        : Infinity;
    const nextHigherPriorityArrival =
      job.level > 0 && nextArrival < pending.length
        ? pending[nextArrival].process.arrivalTime
        : Infinity;
    const duration = Math.min(
      remainingTime,
      quantumRemaining,
      nextBoost - time,
      nextHigherPriorityArrival - time,
    );
    const arrivalAtBoundary = nextHigherPriorityArrival === time + duration;

    if (duration > 0) {
      gantt.push({ processId: job.process.id, start: time, end: time + duration });
      time += duration;
      remaining.set(job.process.id, remainingTime - duration);
      if (job.level < 2 && job.quantumRemaining !== null) {
        job.quantumRemaining -= duration;
      }
    }

    admitArrivals();
    const unfinished = (remaining.get(job.process.id) ?? 0) > 0;
    const reachedBoost = time >= nextBoost;
    const quantumExpired = job.level < 2 && (job.quantumRemaining ?? 0) <= 0;

    if (reachedBoost) {
      applyElapsedBoosts();
      if (unfinished) {
        queues[0].push({ process: job.process, level: 0, quantumRemaining: q0 });
      }
    } else if (unfinished && quantumExpired) {
      const nextLevel = Math.min(2, job.level + 1) as 0 | 1 | 2;
      queues[nextLevel].push({
        process: job.process,
        level: nextLevel,
        quantumRemaining:
          nextLevel === 0 ? q0 : nextLevel === 1 ? q1 : null,
      });
    } else if (unfinished && arrivalAtBoundary) {
      queues[job.level].unshift(job);
    } else if (unfinished) {
      queues[job.level].push(job);
    }

    previousProcessId = job.process.id;
  }

  return gantt;
}

export function runMLFQ(processes: Process[], config: SimConfig): SimulationResult {
  return computeSimulationMetrics(
    'MLFQ',
    'Multilevel Feedback Queue',
    processes,
    runMultilevelFeedbackQueue(processes, config),
  );
}
