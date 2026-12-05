import type { Process, WorkloadPreset } from '../types/scheduler';

export const WORKLOAD_PRESETS: WorkloadPreset[] = [
  {
    id: 'starter',
    title: 'Starter workload',
    description: 'A small mixed-arrival workload for comparing scheduling policies.',
    lesson: 'Short jobs may reduce average wait time, while time slicing improves responsiveness.',
    recommendedQuantum: 2,
    processes: [
      { id: 'P1', name: 'Process 1', arrivalTime: 0, burstTime: 5, priority: 2, color: '#38bdf8' },
      { id: 'P2', name: 'Process 2', arrivalTime: 1, burstTime: 3, priority: 1, color: '#a78bfa' },
      { id: 'P3', name: 'Process 3', arrivalTime: 2, burstTime: 4, priority: 3, color: '#34d399' },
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
