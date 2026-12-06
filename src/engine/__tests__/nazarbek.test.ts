import { describe, expect, it } from 'vitest';
import type { Process, SimConfig } from '../../types/scheduler';
import { computeSimulationMetrics } from '../metrics';
import { runPriorityAging } from '../priority';
import { runSJF } from '../sjf';

const config: SimConfig = { quantum: 2, contextSwitchCost: 0 };

describe('computeSimulationMetrics', () => {
  it('calculates process timings and excludes idle and context-switch time from CPU utilization', () => {
    const processes: Process[] = [
      { id: 'P1', name: 'First', arrivalTime: 2, burstTime: 2, priority: 1 },
      { id: 'P2', name: 'Second', arrivalTime: 4, burstTime: 2, priority: 2 },
    ];
    const result = computeSimulationMetrics('FCFS', 'FCFS', processes, [
      { processId: 'IDLE', start: 0, end: 2 },
      { processId: 'P1', start: 2, end: 4 },
      { processId: 'CS', start: 4, end: 5 },
      { processId: 'P2', start: 5, end: 7 },
    ]);

    expect(result.processMetrics).toMatchObject([
      { id: 'P1', completionTime: 4, turnaroundTime: 2, waitingTime: 0, responseTime: 0 },
      { id: 'P2', completionTime: 7, turnaroundTime: 3, waitingTime: 1, responseTime: 1 },
    ]);
    expect(result.summary).toMatchObject({
      avgWait: 0.5,
      avgTurnaround: 2.5,
      avgResponse: 0.5,
      throughput: 2 / 7,
      cpuUtilization: (4 / 7) * 100,
      fairnessIndex: 0.5,
      maxWait: 1,
      contextSwitches: 1,
      totalTime: 7,
    });
  });

  it('returns a fairness index of one when all waiting times are zero', () => {
    const process: Process = {
      id: 'P1',
      name: 'Only process',
      arrivalTime: 0,
      burstTime: 1,
      priority: 1,
    };

    expect(
      computeSimulationMetrics('FCFS', 'FCFS', [process], [
        { processId: 'P1', start: 0, end: 1 },
      ]).summary.fairnessIndex,
    ).toBe(1);
  });
});

describe('runSJF', () => {
  it('inserts idle and context-switch segments and resolves equal jobs by id', () => {
    const processes: Process[] = [
      { id: 'P2', name: 'Second', arrivalTime: 4, burstTime: 1, priority: 1 },
      { id: 'P1', name: 'First', arrivalTime: 4, burstTime: 1, priority: 1 },
      { id: 'P3', name: 'Initial', arrivalTime: 0, burstTime: 2, priority: 1 },
    ];

    const result = runSJF(processes, { ...config, contextSwitchCost: 0.5 });

    expect(result.gantt).toEqual([
      { processId: 'P3', start: 0, end: 2 },
      { processId: 'IDLE', start: 2, end: 4 },
      { processId: 'CS', start: 4, end: 4.5 },
      { processId: 'P1', start: 4.5, end: 5.5 },
      { processId: 'CS', start: 5.5, end: 6 },
      { processId: 'P2', start: 6, end: 7 },
    ]);
  });
});

describe('runPriorityAging', () => {
  it('does not preempt a running process when a higher-priority process arrives', () => {
    const processes: Process[] = [
      { id: 'P1', name: 'Running', arrivalTime: 0, burstTime: 4, priority: 1 },
      { id: 'P2', name: 'Higher priority', arrivalTime: 1, burstTime: 1, priority: 0 },
    ];

    const result = runPriorityAging(processes, config);

    expect(result.gantt).toEqual([
      { processId: 'P1', start: 0, end: 4 },
      { processId: 'P2', start: 4, end: 5 },
    ]);
  });

  it('lets an aging low-priority process run ahead of continued high-priority arrivals', () => {
    const processes: Process[] = [
      { id: 'ZLOW', name: 'Low priority', arrivalTime: 0, burstTime: 1, priority: 5 },
      { id: 'H0', name: 'High 0', arrivalTime: 0, burstTime: 2, priority: 1 },
      { id: 'H1', name: 'High 1', arrivalTime: 1, burstTime: 2, priority: 1 },
      { id: 'H2', name: 'High 2', arrivalTime: 3, burstTime: 2, priority: 1 },
      { id: 'H3', name: 'High 3', arrivalTime: 5, burstTime: 2, priority: 1 },
      { id: 'H4', name: 'High 4', arrivalTime: 7, burstTime: 2, priority: 1 },
    ];

    const result = runPriorityAging(processes, { ...config, agingInterval: 2 });
    const lowPriorityStart = result.gantt.findIndex(({ processId }) => processId === 'ZLOW');
    const finalHighPriorityStart = result.gantt.findIndex(({ processId }) => processId === 'H4');

    expect(lowPriorityStart).toBeGreaterThan(-1);
    expect(lowPriorityStart).toBeLessThan(finalHighPriorityStart);
  });

  it('records an idle gap and context-switch cost between processes', () => {
    const processes: Process[] = [
      { id: 'P1', name: 'First', arrivalTime: 0, burstTime: 1, priority: 1 },
      { id: 'P2', name: 'Later', arrivalTime: 3, burstTime: 1, priority: 1 },
    ];

    const result = runPriorityAging(processes, {
      ...config,
      contextSwitchCost: 0.5,
    });

    expect(result.gantt).toEqual([
      { processId: 'P1', start: 0, end: 1 },
      { processId: 'IDLE', start: 1, end: 3 },
      { processId: 'CS', start: 3, end: 3.5 },
      { processId: 'P2', start: 3.5, end: 4.5 },
    ]);
  });
});
