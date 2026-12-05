import type {
  GanttSegment,
  PolicyId,
  PolicySummary,
  Process,
  ProcessMetric,
  SimulationResult,
} from '../types/scheduler';

export function computeSimulationMetrics(
  policyId: PolicyId,
  policyName: string,
  processes: Process[],
  gantt: GanttSegment[],
): SimulationResult {
  const processMetrics: ProcessMetric[] = processes.map((process) => {
    const segments = gantt.filter((segment) => segment.processId === process.id);
    const firstStart = segments.length ? Math.min(...segments.map(({ start }) => start)) : process.arrivalTime;
    const completionTime = segments.length
      ? Math.max(...segments.map(({ end }) => end))
      : process.arrivalTime;
    const turnaroundTime = completionTime - process.arrivalTime;

    return {
      id: process.id,
      name: process.name,
      arrivalTime: process.arrivalTime,
      burstTime: process.burstTime,
      priority: process.priority,
      completionTime,
      turnaroundTime,
      waitingTime: Math.max(0, turnaroundTime - process.burstTime),
      responseTime: Math.max(0, firstStart - process.arrivalTime),
    };
  });

  const totalTime = gantt.reduce((latest, segment) => Math.max(latest, segment.end), 0);
  const busyTime = gantt.reduce(
    (total, segment) =>
      total + (segment.processId === 'IDLE' || segment.processId === 'CS' ? 0 : segment.end - segment.start),
    0,
  );
  const average = (values: number[]) =>
    values.length ? values.reduce((total, value) => total + value, 0) / values.length : 0;
  const waitingTimes = processMetrics.map(({ waitingTime }) => waitingTime);
  const squaredWaitTotal = waitingTimes.reduce((total, value) => total + value * value, 0);
  const waitTotal = waitingTimes.reduce((total, value) => total + value, 0);
  const summary: PolicySummary = {
    avgWait: average(waitingTimes),
    avgTurnaround: average(processMetrics.map(({ turnaroundTime }) => turnaroundTime)),
    avgResponse: average(processMetrics.map(({ responseTime }) => responseTime)),
    throughput: totalTime > 0 ? processes.length / totalTime : 0,
    cpuUtilization: totalTime > 0 ? (busyTime / totalTime) * 100 : 0,
    fairnessIndex: squaredWaitTotal > 0 ? (waitTotal * waitTotal) / (processes.length * squaredWaitTotal) : 1,
    maxWait: waitingTimes.length ? Math.max(...waitingTimes) : 0,
    contextSwitches: gantt.filter(({ processId }) => processId === 'CS').length,
    totalTime,
  };

  return { policyId, policyName, gantt, processMetrics, summary };
}
