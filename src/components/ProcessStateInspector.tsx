import type {
  GanttSegment,
  Process,
  ProcessLifecycleState,
  TickProcessSnapshot,
} from '../types/scheduler';

type ProcessStateInspectorProps = {
  processes: Process[];
  gantt: GanttSegment[];
  tick: number;
};

const stateStyles: Record<ProcessLifecycleState, string> = {
  NEW: 'state-new',
  READY: 'state-ready',
  RUNNING: 'state-running',
  TERMINATED: 'state-terminated',
};
const fallbackColors = ['#77d7ed', '#b69cff', '#6ee7b7', '#ffbd7a', '#ff83aa', '#87a8ff'];

export function ProcessStateInspector({
  processes,
  gantt,
  tick,
}: ProcessStateInspectorProps) {
  const snapshots: TickProcessSnapshot[] = processes.map((process, index) => {
    const executedTime = gantt.reduce((total, segment) => {
      if (segment.processId !== process.id || tick <= segment.start) return total;
      return total + Math.max(0, Math.min(tick, segment.end) - segment.start);
    }, 0);
    const isRunning = gantt.some(
      (segment) =>
        segment.processId === process.id && segment.start <= tick && tick < segment.end,
    );
    const completedAt = Math.max(
      process.arrivalTime,
      ...gantt
        .filter((segment) => segment.processId === process.id)
        .map(({ end }) => end),
    );
    let state: ProcessLifecycleState;

    if (tick < process.arrivalTime) state = 'NEW';
    else if (tick >= completedAt && executedTime >= process.burstTime) state = 'TERMINATED';
    else if (isRunning) state = 'RUNNING';
    else state = 'READY';

    return {
      id: process.id,
      name: process.name,
      state,
      remainingTime: Math.max(0, process.burstTime - executedTime),
      color: process.color ?? fallbackColors[index % fallbackColors.length],
    };
  });

  return (
    <section className="liquid-glass inspector-panel" aria-label="Process state inspector">
      <div className="section-heading">
        <div>
          <p className="section-kicker">OPERATING SYSTEM VIEW</p>
          <h2>Process control blocks</h2>
        </div>
        <span className="liquid-pill tick-pill">t = {tick.toFixed(1)}</span>
      </div>
      {snapshots.length === 0 ? (
        <p className="muted-copy">Add a process to inspect its lifecycle.</p>
      ) : (
        <div className="inspector-grid">
          {snapshots.map((snapshot) => (
            <article className="pcb-card" key={snapshot.id}>
              <span className="process-dot" style={{ backgroundColor: snapshot.color ?? '#8b9cff' }} />
              <div className="pcb-details">
                <strong>{snapshot.name}</strong>
                <span className={`state-badge ${stateStyles[snapshot.state]}`}>{snapshot.state}</span>
              </div>
              <div className="remaining-time">
                <span>Remaining</span>
                <strong>{snapshot.remainingTime.toFixed(1)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
