import { describe, expect, it } from 'vitest';
import type {
  PolicyId,
  PolicySummary,
  Process,
  ProcessMetric,
  SimConfig,
  SimulationResult,
} from '../../types/scheduler';
import { analyzePolicies } from '../analyzer';
import { runMLFQ } from '../mlfq';
import { runRR } from '../rr';

const config: SimConfig = { quantum: 2, contextSwitchCost: 0 };

function makeProcess(id: string, arrivalTime: number, burstTime: number): Process {
  return { id, name: id, arrivalTime, burstTime, priority: 1 };
}

describe('runRR', () => {
  it('handles repeated quanta and puts boundary arrivals before the expired process', () => {
    const result = runRR(
      [makeProcess('P1', 0, 5), makeProcess('P2', 2, 1)],
      config,
    );

    expect(result.gantt).toEqual([
      { processId: 'P1', start: 0, end: 2 },
      { processId: 'P2', start: 2, end: 3 },
      { processId: 'P1', start: 3, end: 5 },
      { processId: 'P1', start: 5, end: 6 },
    ]);
  });

  it('adds context-switch overhead only when dispatching a different process', () => {
    const result = runRR(
      [makeProcess('P1', 0, 2), makeProcess('P2', 0, 1)],
      { ...config, contextSwitchCost: 0.5 },
    );

    expect(result.gantt).toEqual([
      { processId: 'P1', start: 0, end: 2 },
      { processId: 'CS', start: 2, end: 2.5 },
      { processId: 'P2', start: 2.5, end: 3.5 },
    ]);
  });

  it('records idle time before a later arrival', () => {
    const result = runRR([makeProcess('P1', 3, 1)], config);

    expect(result.gantt).toEqual([
      { processId: 'IDLE', start: 0, end: 3 },
      { processId: 'P1', start: 3, end: 4 },
    ]);
  });
});

describe('runMLFQ', () => {
  it('demotes a process through Q0, Q1, and Q2 after full quanta', () => {
    const result = runMLFQ([makeProcess('P1', 0, 8)], config);

    expect(result.gantt).toEqual([
      { processId: 'P1', start: 0, end: 2 },
      { processId: 'P1', start: 2, end: 6 },
      { processId: 'P1', start: 6, end: 8 },
    ]);
  });

  it('boosts a waiting low-priority process into Q0 every 15 ticks', () => {
    const result = runMLFQ(
      [makeProcess('P1', 0, 30), makeProcess('P2', 0, 30)],
      { ...config, quantum: 1 },
    );

    expect(result.gantt.find(({ start }) => start === 15)?.processId).toBe('P2');
    expect(result.gantt.find(({ start }) => start === 16)?.processId).toBe('P1');
  });
});

describe('analyzePolicies', () => {
  it('chooses response, throughput, and fairness winners and flags extreme waiting', () => {
    const metric = (id: string, burstTime: number, waitingTime: number): ProcessMetric => ({
      id,
      name: id,
      arrivalTime: 0,
      burstTime,
      priority: 1,
      completionTime: burstTime + waitingTime,
      turnaroundTime: burstTime + waitingTime,
      waitingTime,
      responseTime: waitingTime,
    });
    const result = (
      policyId: PolicyId,
      policyName: string,
      summary: Partial<PolicySummary>,
      processMetrics: ProcessMetric[],
    ): SimulationResult => ({
      policyId,
      policyName,
      gantt: [],
      processMetrics,
      summary: {
        avgWait: 0,
        avgTurnaround: 0,
        avgResponse: 0,
        throughput: 0,
        cpuUtilization: 0,
        fairnessIndex: 1,
        maxWait: 0,
        contextSwitches: 0,
        totalTime: 0,
        ...summary,
      },
    });
    const results = [
      result(
        'RR',
        'Round Robin',
        { avgResponse: 1, throughput: 0.2, fairnessIndex: 0.8, maxWait: 12 },
        [metric('P1', 2, 11)],
      ),
      result(
        'SJF',
        'Shortest Job First',
        { avgResponse: 3, throughput: 0.5, fairnessIndex: 0.5, maxWait: 4 },
        [metric('P2', 3, 4)],
      ),
      result(
        'FCFS',
        'First-Come, First-Served',
        { avgResponse: 2, throughput: 0.3, fairnessIndex: 0.95, maxWait: 5 },
        [metric('P3', 2, 5)],
      ),
    ];

    const insight = analyzePolicies(results);

    expect(insight).toMatchObject({
      bestResponsePolicy: 'RR',
      bestThroughputPolicy: 'SJF',
      fairestPolicy: 'FCFS',
    });
    expect(insight.starvationWarnings).toContain('Round Robin: P1 waited 11.0 ticks.');
    expect(insight.bullets).toHaveLength(4);
  });
});
