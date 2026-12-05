import type { TradeoffInsight } from '../types/scheduler';

type SmartInsightsProps = {
  insight: TradeoffInsight;
};

export function SmartInsights({ insight }: SmartInsightsProps) {
  return (
    <section className="liquid-glass insights-panel" aria-label="Smart policy insights">
      <div className="section-heading">
        <div>
          <p className="section-kicker">WHAT THE RESULTS SAY</p>
          <h2>Smart insights</h2>
        </div>
        <span className="insight-spark" aria-hidden="true">✦</span>
      </div>
      <div className="insight-winners">
        <div><span>Fastest response</span><strong>{insight.bestResponsePolicy}</strong></div>
        <div><span>Highest throughput</span><strong>{insight.bestThroughputPolicy}</strong></div>
        <div><span>Best fairness</span><strong>{insight.fairestPolicy}</strong></div>
      </div>
      <ul className="insight-bullets">
        {insight.bullets.map((bullet, index) => <li key={`${bullet}-${index}`}>{bullet}</li>)}
      </ul>
      {insight.starvationWarnings.length > 0 ? (
        <div className="warning-list">
          {insight.starvationWarnings.map((warning, index) => (
            <p key={`${warning}-${index}`}><span aria-hidden="true">⚠</span> {warning}</p>
          ))}
        </div>
      ) : (
        <p className="no-warnings">No starvation alerts for this workload.</p>
      )}
    </section>
  );
}
