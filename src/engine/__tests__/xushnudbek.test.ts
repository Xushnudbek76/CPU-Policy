import { describe, expect, it } from 'vitest';
import type { Process, SimConfig } from '../../types/scheduler';
import { runFCFS } from '../fcfs';

const config: SimConfig = { quantum: 2, contextSwitchCost: 0 };

describe('runFCFS', () => {
  it('inserts an idle segment when the first process arrives after time zero', () => {
    const processes: Process[] = [
      { id: 'P1', name: 'Process 1', arrivalTime: 3, burstTime: 2, priority: 1 },
    ];

    const result = runFCFS(processes, config);

    expect(result.gantt).toEqual([
      { processId: 'IDLE', start: 0, end: 3 },
      { processId: 'P1', start: 3, end: 5 },
    ]);
  });

  it('shows the convoy effect when a long job arrives before short jobs', () => {
    const processes: Process[] = [
      { id: 'P1', name: 'Long job', arrivalTime: 0, burstTime: 8, priority: 1 },
      { id: 'P2', name: 'Short job A', arrivalTime: 1, burstTime: 1, priority: 1 },
      { id: 'P3', name: 'Short job B', arrivalTime: 2, burstTime: 1, priority: 1 },
    ];

    const result = runFCFS(processes, config);

    expect(result.gantt.map(({ processId, start, end }) => [processId, start, end])).toEqual([
      ['P1', 0, 8],
      ['P2', 8, 9],
      ['P3', 9, 10],
    ]);
    expect(result.processMetrics.find(({ id }) => id === 'P2')?.waitingTime).toBe(7);
  });

  it('adds the configured context switch cost between processes', () => {
    const processes: Process[] = [
      { id: 'P1', name: 'Process 1', arrivalTime: 0, burstTime: 2, priority: 1 },
      { id: 'P2', name: 'Process 2', arrivalTime: 0, burstTime: 1, priority: 2 },
    ];

    const result = runFCFS(processes, { ...config, contextSwitchCost: 0.5 });

    expect(result.gantt).toEqual([
      { processId: 'P1', start: 0, end: 2 },
      { processId: 'CS', start: 2, end: 2.5 },
      { processId: 'P2', start: 2.5, end: 3.5 },
    ]);
  });
});
