# CPU Policy Lab

CPU Policy Lab is an interactive simulator for studying how operating systems
allocate processor time. It runs one workload through five policies and presents
their execution timelines and metrics so users can compare waiting time,
turnaround, response time, throughput, utilization, and fairness.

## Scheduling policies

- **FCFS (First-Come, First-Served):** non-preemptive execution in arrival order.
- **SJF (Shortest Job First):** non-preemptive selection of the shortest available
  job.
- **RR (Round Robin):** preemptive time-sharing with a configurable quantum.
- **Priority:** non-preemptive priority selection. Smaller priority numbers mean
  higher priority (1 is highest). Aging is optional and can be enabled with an
  aging interval.
- **MLFQ (Multilevel Feedback Queue):** three priority queues; jobs use RR in the
  first two levels, FCFS in the lowest, and periodic priority boosts.

## Architecture

- `src/components/` contains the workload editor, timeline, metrics, and insights
  interface.
- `src/engine/` implements each policy, shared metric calculations, and
  cross-policy analysis.
- `src/data/presets.ts` supplies example workloads; `src/types/scheduler.ts`
  defines the contracts shared by the interface and scheduling engine.
- `src/engine/__tests__/` contains Vitest tests for policy behavior and metrics.

## Contributions

- **Xushnudbek:** React interface, project setup, FCFS implementation, and base
  engine/UI integration.
- **Nazarbek:** SJF and Priority with Aging implementations and related tests.
- **Bisyorbek:** Round Robin, MLFQ, policy trade-off analysis, tests, and project
  documentation.

## Setup and commands

Install the locked dependencies, start the development server, run tests, and
build the production bundle with:

```sh
npm ci
npm run dev
npm test
npm run build
```
