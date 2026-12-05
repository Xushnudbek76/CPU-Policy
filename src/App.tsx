import { WORKLOAD_PRESETS } from './data/presets';
import { runAllPolicies } from './engine/runAll';

const results = runAllPolicies(WORKLOAD_PRESETS[0].processes, {
  quantum: WORKLOAD_PRESETS[0].recommendedQuantum,
  contextSwitchCost: 0,
});

function App() {
  return (
    <main className="app-shell">
      <p className="eyebrow">CPU POLICY LAB</p>
      <h1>Explore CPU scheduling policies</h1>
      <p className="intro">
        Compare the same workload across five scheduling strategies. The engine is ready for
        interactive timelines and metrics.
      </p>
      <section aria-label="Scheduling policies" className="policy-list">
        {results.map(({ policyId, policyName, summary }) => (
          <article className="policy-card" key={policyId}>
            <h2>{policyName}</h2>
            <p>{summary.totalTime} time units · {summary.avgWait.toFixed(1)} average wait</p>
          </article>
        ))}
      </section>
    </main>
  );
}

export default App;
