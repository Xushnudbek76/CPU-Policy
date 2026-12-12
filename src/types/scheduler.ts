export type PolicyId = 'FCFS' | 'SJF' | 'RR' | 'PRIORITY' | 'MLFQ';

export type Process = {
  id: string;
  name: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  color?: string;
};

export type SimConfig = {
  quantum: number;
  contextSwitchCost: number;
  agingInterval?: number;
};

export type GanttSegment = {
  processId: string | 'IDLE' | 'CS';
  start: number;
  end: number;
};

export type ProcessMetric = {
  id: string;
  name: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  completionTime: number;
  turnaroundTime: number;
  waitingTime: number;
  responseTime: number;
};

export type PolicySummary = {
  avgWait: number;
  avgTurnaround: number;
  avgResponse: number;
  throughput: number;
  cpuUtilization: number;
  fairnessIndex: number;
  maxWait: number;
  contextSwitches: number;
  totalTime: number;
};

export type SimulationResult = {
  policyId: PolicyId;
  policyName: string;
  gantt: GanttSegment[];
  processMetrics: ProcessMetric[];
  summary: PolicySummary;
};

export type WorkloadPreset = {
  id: string;
  title: string;
  description: string;
  lesson: string;
  recommendedQuantum: number;
  processes: Process[];
};

export type TradeoffInsight = {
  bestResponsePolicy: PolicyId | 'All tie';
  bestThroughputPolicy: PolicyId | 'All tie';
  fairestPolicy: PolicyId | 'All tie';
  starvationWarnings: string[];
  bullets: string[];
};

export type ProcessLifecycleState = 'NEW' | 'READY' | 'RUNNING' | 'TERMINATED';

export type TickProcessSnapshot = {
  id: string;
  name: string;
  state: ProcessLifecycleState;
  remainingTime: number;
  color?: string;
};
