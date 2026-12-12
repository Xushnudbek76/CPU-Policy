import { useEffect, useMemo, useState } from 'react';
import { analyzePolicies } from './engine/analyzer';
import { runAllPolicies } from './engine/runAll';
import { generateRandomWorkload, WORKLOAD_PRESETS } from './data/presets';
import { GanttArena } from './components/GanttArena';
import { MetricsDashboard } from './components/MetricsDashboard';
import { ProcessStateInspector } from './components/ProcessStateInspector';
import { SmartInsights } from './components/SmartInsights';
import { WorkloadEditor } from './components/WorkloadEditor';
import type { PolicyId, Process, SimConfig } from './types/scheduler';

const initialPreset = WORKLOAD_PRESETS[0];

function App() {
  const [processes, setProcesses] = useState<Process[]>(() =>
    initialPreset.processes.map((process) => ({ ...process })),
  );
  const [selectedPreset, setSelectedPreset] = useState(initialPreset.id);
  const [quantum, setQuantum] = useState(initialPreset.recommendedQuantum);
  const [contextSwitchCost, setContextSwitchCost] = useState(0);
  const [agingInterval, setAgingInterval] = useState(0);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [tick, setTick] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedPolicyId, setSelectedPolicyId] = useState<PolicyId>('FCFS');

  const config: SimConfig = { quantum, contextSwitchCost, agingInterval };
  const results = useMemo(() => runAllPolicies(processes, config), [
    processes,
    quantum,
    contextSwitchCost,
    agingInterval,
  ]);
  const insight = useMemo(() => analyzePolicies(results), [results]);
  const activeResult = results.find(({ policyId }) => policyId === selectedPolicyId) ?? results[0];
  const maxTick = Math.max(0, ...results.map(({ summary }) => summary.totalTime));

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setTimeout(() => {
      const nextTick = Math.min(maxTick, tick + 0.25);
      setTick(nextTick);
      if (nextTick >= maxTick) setIsPlaying(false);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [isPlaying, maxTick, tick]);

  const choosePreset = (presetId: string) => {
    const preset = WORKLOAD_PRESETS.find(({ id }) => id === presetId);
    if (!preset) return;
    setSelectedPreset(preset.id);
    setProcesses(preset.processes.map((process) => ({ ...process })));
    setQuantum(preset.recommendedQuantum);
    setTick(0);
    setIsPlaying(false);
  };

  const randomize = () => {
    setSelectedPreset('custom');
    setProcesses(generateRandomWorkload());
    setTick(0);
    setIsPlaying(false);
  };

  const updateProcesses = (nextProcesses: Process[]) => {
    setSelectedPreset('custom');
    setProcesses(nextProcesses);
  };

  return (
    <main className={`app-shell ${theme === 'light' ? 'theme-light' : ''}`}>
      <div className="ambient-orbs" aria-hidden="true">
        <span className="orb orb-indigo" />
        <span className="orb orb-teal" />
        <span className="orb orb-violet" />
        <span className="orb orb-cyan" />
      </div>
      <div className="app-content">
        <header className="liquid-glass navbar">
          <a className="brand-lockup" href="#" aria-label="CPU Policy Lab home">
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
            <span>CPU Policy <b>Lab</b></span>
          </a>
          <nav className="preset-nav" aria-label="Workload presets">
            <span className="nav-label">WORKLOAD</span>
            {WORKLOAD_PRESETS.map((preset) => (
              <button
                aria-pressed={selectedPreset === preset.id}
                className={`liquid-pill preset-pill ${selectedPreset === preset.id ? 'active-pill' : ''}`}
                key={preset.id}
                onClick={() => choosePreset(preset.id)}
                type="button"
              >
                {preset.title}
              </button>
            ))}
            {selectedPreset === 'custom' && <span className="liquid-pill preset-pill active-pill">Custom</span>}
            <button className="liquid-pill random-button" onClick={randomize} type="button">
              <span aria-hidden="true">⤨</span> Randomize
            </button>
          </nav>
          <button
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="theme-toggle"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            type="button"
          >
            <span aria-hidden="true">{theme === 'dark' ? '☼' : '◐'}</span>
            <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>
        </header>

        <section className="hero">
          <p className="hero-kicker"><span /> INTERACTIVE SCHEDULER SIMULATOR</p>
          <h1>Every process has<br /><span>a place in time.</span></h1>
          <p className="hero-copy">
            Explore how operating systems share the CPU. Tune your workload, step through every
            tick, and compare the trade-offs behind five classic scheduling policies.
          </p>
          <div className="hero-meta">
            <span><b>{processes.length.toString().padStart(2, '0')}</b> processes</span>
            <i />
            <span><b>05</b> scheduling policies</span>
            <i />
            <span>live simulation</span>
          </div>
        </section>

        <WorkloadEditor
          agingInterval={agingInterval}
          contextSwitchCost={contextSwitchCost}
          onAgingIntervalChange={setAgingInterval}
          onChange={updateProcesses}
          onContextSwitchCostChange={setContextSwitchCost}
          onQuantumChange={setQuantum}
          processes={processes}
          quantum={quantum}
        />

        <GanttArena
          isPlaying={isPlaying}
          onPlayingChange={setIsPlaying}
          onSelectedPolicyChange={setSelectedPolicyId}
          onTickChange={(nextTick) => {
            setTick(nextTick);
            setIsPlaying(false);
          }}
          processes={processes}
          results={results}
          selectedPolicyId={selectedPolicyId}
          tick={tick}
        />

        {activeResult && (
          <ProcessStateInspector gantt={activeResult.gantt} processes={processes} tick={tick} />
        )}

        <MetricsDashboard results={results} />
        <SmartInsights insight={insight} />

        <footer className="page-footer">
          <span>CPU POLICY LAB</span>
          <span>Designed for the curious minds behind the machine.</span>
          <span>FCFS · SJF · RR · PRIORITY · MLFQ</span>
        </footer>
      </div>
    </main>
  );
}

export default App;
