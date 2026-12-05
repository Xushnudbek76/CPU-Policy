import type { Process, WorkloadPreset } from '../types/scheduler';

export const WORKLOAD_PRESETS: WorkloadPreset[] = [
  {
    id: 'convoy-effect',
    title: 'Convoy Effect',
    description: 'A long CPU-bound process arrives first, followed by short jobs.',
    lesson: 'A long first job makes short jobs wait under FCFS, while SJF and RR reduce the convoy.',
    recommendedQuantum: 2,
    processes: [
      { id: 'P1', name: 'Long CPU job', arrivalTime: 0, burstTime: 10, priority: 3, color: '#38bdf8' },
      { id: 'P2', name: 'Quick task A', arrivalTime: 1, burstTime: 1, priority: 2, color: '#a78bfa' },
      { id: 'P3', name: 'Quick task B', arrivalTime: 2, burstTime: 2, priority: 2, color: '#34d399' },
      { id: 'P4', name: 'Quick task C', arrivalTime: 3, burstTime: 1, priority: 1, color: '#fbbf24' },
    ],
  },
  {
    id: 'starvation-trap',
    title: 'Starvation Trap',
    description: 'A low-priority long job competes with a stream of high-priority arrivals.',
    lesson: 'Priority aging raises a waiting process over time so it can eventually get CPU time.',
    recommendedQuantum: 2,
    processes: [
      { id: 'P1', name: 'Low-priority job', arrivalTime: 0, burstTime: 9, priority: 5, color: '#f472b6' },
      { id: 'P2', name: 'Urgent task A', arrivalTime: 0, burstTime: 3, priority: 1, color: '#38bdf8' },
      { id: 'P3', name: 'Urgent task B', arrivalTime: 2, burstTime: 3, priority: 1, color: '#a78bfa' },
      { id: 'P4', name: 'Urgent task C', arrivalTime: 4, burstTime: 3, priority: 1, color: '#34d399' },
      { id: 'P5', name: 'Urgent task D', arrivalTime: 6, burstTime: 3, priority: 1, color: '#fbbf24' },
    ],
  },
  {
    id: 'interactive-burst-mix',
    title: 'Interactive Burst Mix',
    description: 'Short interactive bursts share the CPU with longer CPU-bound work.',
    lesson: 'A small RR quantum improves response but adds more handoffs; a large quantum favors throughput.',
    recommendedQuantum: 2,
    processes: [
      { id: 'P1', name: 'Background compile', arrivalTime: 0, burstTime: 8, priority: 3, color: '#38bdf8' },
      { id: 'P2', name: 'Search request', arrivalTime: 1, burstTime: 2, priority: 1, color: '#a78bfa' },
      { id: 'P3', name: 'UI interaction', arrivalTime: 2, burstTime: 1, priority: 1, color: '#34d399' },
      { id: 'P4', name: 'File operation', arrivalTime: 4, burstTime: 3, priority: 2, color: '#fbbf24' },
      { id: 'P5', name: 'Background sync', arrivalTime: 5, burstTime: 5, priority: 4, color: '#f472b6' },
    ],
  },
  {
    id: 'identical-arrival-batch',
    title: 'Identical Arrival Batch',
    description: 'Every process is ready at time zero with a different burst and priority.',
    lesson: 'With no arrival-time differences, policies reveal their ordering and preemption trade-offs.',
    recommendedQuantum: 2,
    processes: [
      { id: 'P1', name: 'Short job', arrivalTime: 0, burstTime: 2, priority: 3, color: '#38bdf8' },
      { id: 'P2', name: 'Long job', arrivalTime: 0, burstTime: 7, priority: 4, color: '#a78bfa' },
      { id: 'P3', name: 'Medium job A', arrivalTime: 0, burstTime: 4, priority: 1, color: '#34d399' },
      { id: 'P4', name: 'Medium job B', arrivalTime: 0, burstTime: 3, priority: 2, color: '#fbbf24' },
    ],
  },
];

export function generateRandomWorkload(count = 5): Process[] {
  const processCount = Math.max(0, Math.floor(count));
  return Array.from({ length: processCount }, (_, index) => ({
    id: `P${index + 1}`,
    name: `Process ${index + 1}`,
    arrivalTime: Math.floor(Math.random() * 6),
    burstTime: Math.floor(Math.random() * 8) + 1,
    priority: Math.floor(Math.random() * 5) + 1,
  }));
}
