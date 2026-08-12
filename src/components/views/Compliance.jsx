import { pov } from '../../lib/pov.js';
import { useStore } from '../../store.js';
import { PageHead, Panel, MetricCard, StatusPill } from '../shared/Primitives.jsx';

/**
 * config: {
 *   standard: 'FAA Order 8120.23A',
 *   kpis: [{ key, label, format, invert, target }],
 *   obligations: [{ ref, requirement, evidence, status }]
 * }
 */
export function Compliance({ view }) {
  const cfg = view.config ?? {};
  const { currentStats, links } = useStore();
  const stats = currentStats();

  return (
    <div className="space-y-6 max-w-6xl">
      <PageHead heading={view.heading} sub={view.sub} questions={view.questions} />

      {cfg.kpis?.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {cfg.kpis.map((k) => (
            <MetricCard
              key={k.key}
              label={k.label}
              value={stats[k.key]?.value}
              delta={stats[k.key]?.delta}
              format={k.format}
              invert={k.invert}
              footer={k.target ? `Target: ${k.target}` : undefined}
            />
          ))}
        </div>
      )}

      {cfg.obligations?.length > 0 && (
        <Panel title={cfg.standard ?? 'Obligations'} sub="What the regime asks for, and what would evidence it">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[680px]">
              <thead>
                <tr className="border-b border-card-border">
                  {['Ref', 'Requirement', 'Evidence this produces', 'Status'].map((h) => (
                    <th key={h} className="py-2 pr-4 text-[9px] uppercase tracking-wider text-text-muted font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cfg.obligations.map((o, i) => (
                  <tr key={i} className="border-b border-card-border/60 last:border-0 align-top">
                    <td className="py-2.5 pr-4 font-mono text-[10px] text-text-muted whitespace-nowrap">{o.ref}</td>
                    <td className="py-2.5 pr-4 text-xs text-text leading-snug">{o.requirement}</td>
                    <td className="py-2.5 pr-4 text-[11px] text-text-secondary leading-snug">{o.evidence}</td>
                    <td className="py-2.5"><StatusPill status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Panel title="Audit trail" sub="Every inference is reconstructable — the record, the signals, the score, the decision">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead>
              <tr className="border-b border-card-border">
                {['Link', 'Records', 'Confidence', 'Type', 'Status', 'Action taken'].map((h) => (
                  <th key={h} className="py-2 pr-4 text-[9px] uppercase tracking-wider text-text-muted font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {links.slice(0, 12).map((l) => (
                <tr key={l.id} className="border-b border-card-border/60 last:border-0 align-top">
                  <td className="py-2 pr-4 font-mono text-[10px] text-inference whitespace-nowrap">{l.id}</td>
                  <td className="py-2 pr-4 font-mono text-[10px] text-text-muted whitespace-nowrap">
                    {l.fromRecord} → {l.toRecord}
                  </td>
                  <td className="py-2 pr-4 font-mono text-[10px] text-text">{(l.confidence * 100).toFixed(0)}%</td>
                  <td className="py-2 pr-4 text-[10px] text-text-secondary">{l.linkType}</td>
                  <td className="py-2 pr-4"><StatusPill status={l.status} /></td>
                  <td className="py-2 text-[10px] text-text-muted leading-snug max-w-[260px]">{l.correctiveAction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[10px] text-text-muted mt-3">{pov.proof.dataStatement}</p>
      </Panel>
    </div>
  );
}
