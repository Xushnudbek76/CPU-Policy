import type { Process, SimulationResult } from '../types/scheduler';

type GanttArenaProps = {
  results: SimulationResult[];
  processes: Process[];
  tick: number;
  onTickChange: (tick: number) => void;
  isPlaying: boolean;
  onPlayingChange: (playing: boolean) => void;
  selectedPolicyId: SimulationResult['policyId'];
  onSelectedPolicyChange: (policyId: SimulationResult['policyId']) => void;
};

const fallbackColors = ['#77d7ed', '#b69cff', '#6ee7b7', '#ffbd7a', '#ff83aa', '#87a8ff'];

export function GanttArena({
  results,
  processes,
  tick,
  onTickChange,
  isPlaying,
  onPlayingChange,
  selectedPolicyId,
  onSelectedPolicyChange,
}: GanttArenaProps) {
  const totalTime = Math.max(1, ...results.map(({ summary }) => summary.totalTime));
  const colorById = new Map(
    processes.map((process, index) => [process.id, process.color ?? fallbackColors[index % fallbackColors.length]]),
  );
  const activeResult = results.find(({ policyId }) => policyId === selectedPolicyId) ?? results[0];
  const labelCount = Math.min(7, Math.ceil(totalTime) + 1);
  const timeLabels = Array.from(
    { length: labelCount },
    (_, index) => (totalTime * index) / Math.max(1, labelCount - 1),
  );

  return (
    <section className="liquid-glass gantt-panel" aria-label="Scheduling timelines">
      <div className="section-heading gantt-heading">
        <div>
          <p className="section-kicker">SAME WORKLOAD · FIVE POLICIES</p>
          <h2>Scheduling arena</h2>
        </div>
        <span className="liquid-pill timeline-length">{totalTime.toFixed(1)} time units</span>
      </div>

      <div className="timeline-scroll">
        <div className="timeline-axis">
          <span className="axis-label">POLICY</span>
          <div className="axis-ruler">
            {timeLabels.map((time, index) => (
              <span key={index} style={{ left: `${(time / totalTime) * 100}%` }}>{time.toFixed(1)}</span>
            ))}
          </div>
        </div>
        <div className="gantt-rows">
          {results.map((result) => (
            <div key={result.policyId}>
              <button
                aria-pressed={selectedPolicyId === result.policyId}
                className={`gantt-row ${selectedPolicyId === result.policyId ? 'selected-gantt-row' : ''}`}
                onClick={() => onSelectedPolicyChange(result.policyId)}
                type="button"
              >
                <span className="gantt-policy-name">{result.policyId}</span>
                <span className="gantt-track">
                  {result.gantt.map((segment, index) => {
                    const duration = Math.max(0, segment.end - segment.start);
                    const isSpecial = segment.processId === 'IDLE' || segment.processId === 'CS';
                    const name = isSpecial
                      ? segment.processId
                      : processes.find(({ id }) => id === segment.processId)?.name ?? segment.processId;
                    return (
                      <span
                        className={`gantt-segment ${isSpecial ? `segment-${segment.processId.toLowerCase()}` : ''}`}
                        key={`${segment.processId}-${segment.start}-${index}`}
                        style={{
                          backgroundColor: isSpecial ? undefined : colorById.get(segment.processId) ?? '#8b9cff',
                          flexGrow: duration,
                          flexBasis: 0,
                          minWidth: duration === 0 ? 2 : undefined,
                        }}
                        title={`${name}: ${segment.start.toFixed(2)}–${segment.end.toFixed(2)}`}
                      >
                        {duration / totalTime > 0.035 && segment.processId}
                      </span>
                    );
                  })}
                </span>
              </button>
              <p className="execution-order">
                {result.policyId}: {result.gantt
                  .filter(({ processId }) => processId !== 'IDLE' && processId !== 'CS')
                  .map(({ processId }) => processId)
                  .join(' → ') || 'No execution'}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="scrubber">
        <button
          aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
          className="play-button"
          onClick={() => onPlayingChange(!isPlaying)}
          type="button"
        >
          {isPlaying ? 'Ⅱ' : '▶'}
        </button>
        <span className="scrubber-time">{tick.toFixed(1)}</span>
        <input
          aria-label="Simulation timeline"
          max={totalTime}
          min={0}
          onChange={(event) => onTickChange(Number(event.target.value))}
          step={0.1}
          type="range"
          value={Math.min(tick, totalTime)}
        />
        <span className="scrubber-time">{totalTime.toFixed(1)}</span>
      </div>

      <div className="timeline-legend">
        {processes.map((process) => (
          <span key={process.id}><i style={{ backgroundColor: colorById.get(process.id) }} />{process.name}</span>
        ))}
        <span><i className="legend-idle" />Idle</span>
        <span><i className="legend-cs" />Context switch</span>
      </div>
      {activeResult && <p className="timeline-hint">Select a row to inspect that policy’s process states below.</p>}
    </section>
  );
}
