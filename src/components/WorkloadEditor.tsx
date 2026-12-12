import { useEffect, useState } from 'react';
import type { Process } from '../types/scheduler';

type WorkloadEditorProps = {
  processes: Process[];
  onChange: (processes: Process[]) => void;
  quantum: number;
  onQuantumChange: (value: number) => void;
  contextSwitchCost: number;
  onContextSwitchCostChange: (value: number) => void;
  agingInterval: number;
  onAgingIntervalChange: (value: number) => void;
};

const colors = ['#77d7ed', '#b69cff', '#6ee7b7', '#ffbd7a', '#ff83aa', '#87a8ff'];

function DraftNumberInput({
  ariaLabel,
  value,
  min,
  onCommit,
  className = 'number-input',
}: {
  ariaLabel: string;
  value: number;
  min: number;
  onCommit: (value: number) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commitDraft = (nextDraft: string) => {
    setDraft(nextDraft);
    if (!/^-?\d+$/.test(nextDraft)) return;
    const parsed = Number(nextDraft);
    if (!Number.isSafeInteger(parsed) || parsed < min) return;
    onCommit(parsed);
  };

  return (
    <input
      aria-label={ariaLabel}
      className={className}
      min={min}
      onBlur={() => setDraft(String(value))}
      onChange={(event) => commitDraft(event.target.value)}
      step={1}
      type="number"
      value={draft}
    />
  );
}

export function WorkloadEditor({
  processes,
  onChange,
  quantum,
  onQuantumChange,
  contextSwitchCost,
  onContextSwitchCostChange,
  agingInterval,
  onAgingIntervalChange,
}: WorkloadEditorProps) {
  const updateProcess = (id: string, field: keyof Process, value: string) => {
    onChange(
      processes.map((process) =>
        process.id === id
          ? {
              ...process,
              [field]:
                field === 'name' || field === 'id'
                  ? value
                  : Math.max(0, Number(value) || 0),
            }
          : process,
      ),
    );
  };

  const addProcess = () => {
    let index = processes.length + 1;
    while (processes.some(({ id }) => id === `P${index}`)) index += 1;
    onChange([
      ...processes,
      {
        id: `P${index}`,
        name: `Process ${index}`,
        arrivalTime: 0,
        burstTime: 4,
        priority: 1,
        color: colors[(index - 1) % colors.length],
      },
    ]);
  };

  return (
    <section className="liquid-glass workload-panel" aria-label="Workload and configuration">
      <div className="section-heading">
        <div>
          <p className="section-kicker">SIMULATION SETUP</p>
          <h2>Workload &amp; config</h2>
        </div>
        <button className="liquid-pill add-button" onClick={addProcess} type="button">
          <span aria-hidden="true">＋</span> Add process
        </button>
      </div>

      <div className="process-table-wrap">
        <table className="process-table">
          <thead>
            <tr>
              <th>Process</th>
              <th>Arrival</th>
              <th>Burst</th>
              <th>Priority</th>
              <th><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {processes.map((process, index) => (
              <tr key={process.id}>
                <td>
                  <label className="process-name-cell">
                    <span className="process-dot" style={{ backgroundColor: process.color ?? colors[index % colors.length] }} />
                    <input
                      aria-label={`${process.name} name`}
                      value={process.name}
                      onChange={(event) => updateProcess(process.id, 'name', event.target.value)}
                    />
                  </label>
                </td>
                {(['arrivalTime', 'burstTime', 'priority'] as const).map((field) => (
                  <td key={field}>
                    <DraftNumberInput
                      ariaLabel={`${process.name} ${field}`}
                      min={field === 'burstTime' ? 1 : 0}
                      onCommit={(value) =>
                        onChange(
                          processes.map((item) =>
                            item.id === process.id ? { ...item, [field]: value } : item,
                          ),
                        )
                      }
                      value={process[field]}
                    />
                  </td>
                ))}
                <td>
                  <button
                    aria-label={`Delete ${process.name}`}
                    className="icon-button delete-button"
                    disabled={processes.length <= 1}
                    onClick={() => onChange(processes.filter(({ id }) => id !== process.id))}
                    type="button"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
            {processes.length === 0 && (
              <tr><td className="empty-table" colSpan={5}>No processes yet. Add one to begin.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="priority-convention">
        Priority: smaller number = higher priority (1 is highest)
      </p>

      <div className="config-sliders">
        <div className="slider-control">
          <span><strong>Round Robin quantum</strong><b>q = {quantum}</b></span>
          <div className="quantum-controls">
            <input
              aria-label="Round Robin quantum slider"
              max={10}
              min={1}
              onChange={(event) => onQuantumChange(Number(event.target.value))}
              type="range"
              value={Math.min(10, Math.max(1, quantum))}
            />
            <DraftNumberInput
              ariaLabel="Round Robin quantum"
              className="quantum-number-input"
              min={1}
              onCommit={onQuantumChange}
              value={quantum}
            />
          </div>
          <small>Time slice per turn · 1–10</small>
        </div>
        <label className="slider-control">
          <span><strong>Context switch overhead</strong><b>{contextSwitchCost.toFixed(2)}</b></span>
          <input max={2} min={0} onChange={(event) => onContextSwitchCostChange(Number(event.target.value))} step={0.25} type="range" value={contextSwitchCost} />
          <small>Time units between process changes</small>
        </label>
        <label className="slider-control">
          <span><strong>Aging interval</strong><b>{agingInterval === 0 ? 'Off' : `${agingInterval} units`}</b></span>
          <input max={10} min={0} onChange={(event) => onAgingIntervalChange(Number(event.target.value))} type="range" value={agingInterval} />
          <small>Priority boost cadence · 0–10</small>
        </label>
      </div>
    </section>
  );
}
