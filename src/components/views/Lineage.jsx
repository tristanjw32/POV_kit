import { pov } from '../../lib/pov.js';
import { accent } from '../../lib/accents.js';
import { PageHead, Panel, Kicker } from '../shared/Primitives.jsx';

/**
 * config: { fieldMap: [{ field, left, right, leftObject, rightObject, notes }] }
 * Shows how the same concept is named on each side of the seam. The value here is
 * entirely in the mismatches — that is what the client's own architects argue about.
 */
export function Lineage({ view }) {
  const cfg = view.config ?? {};
  const sources = pov.domain.sources;
  const meth = pov.proof.methodology;

  return (
    <div className="space-y-6 max-w-6xl">
      <PageHead heading={view.heading} sub={view.sub} questions={view.questions} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sources.map((s) => (
          <Panel key={s.id} className={accent(s.accent).border}>
            <div className="flex items-center gap-2 mb-2">
              <span className={`w-2 h-2 rounded-full ${accent(s.accent).dot}`} />
              <h3 className="text-sm font-semibold text-text">{s.name}</h3>
            </div>
            <dl className="space-y-1.5 text-[11px]">
              {[
                ['System', s.system],
                ['Access', s.extraction],
                ['Refresh', s.refresh],
                ['Objects', s.objects.join(', ')],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[70px_1fr] gap-2">
                  <dt className="text-text-muted uppercase tracking-wider text-[9px] pt-0.5">{k}</dt>
                  <dd className="text-text-secondary font-mono break-words">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="text-[10px] text-text-muted leading-snug mt-2 pt-2 border-t border-card-border">{s.notes}</p>
          </Panel>
        ))}
      </div>

      {cfg.fieldMap?.length > 0 && (
        <Panel title="Field-level mapping" sub="Where the two vocabularies disagree is where the work is">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[680px]">
              <thead>
                <tr className="border-b border-card-border">
                  {['Concept', sources[0]?.name ?? 'Left', sources[1]?.name ?? 'Right', 'Reconciliation'].map((h) => (
                    <th key={h} className="py-2 pr-4 text-[9px] uppercase tracking-wider text-text-muted font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cfg.fieldMap.map((f, i) => (
                  <tr key={i} className="border-b border-card-border/60 last:border-0 align-top">
                    <td className="py-2 pr-4 text-xs font-semibold text-text">{f.field}</td>
                    <td className="py-2 pr-4">
                      <p className={`text-[11px] font-mono ${accent(sources[0]?.accent).text}`}>{f.left}</p>
                      <p className="text-[9px] text-text-muted font-mono">{f.leftObject}</p>
                    </td>
                    <td className="py-2 pr-4">
                      <p className={`text-[11px] font-mono ${accent(sources[1]?.accent).text}`}>{f.right}</p>
                      <p className="text-[9px] text-text-muted font-mono">{f.rightObject}</p>
                    </td>
                    <td className="py-2 text-[10px] text-text-muted leading-snug">{f.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Panel title="How links are inferred" sub="Weights, threshold and where it is weakest">
        <p className="text-xs text-text-secondary leading-relaxed mb-4">{meth.approach}</p>

        <div className="space-y-2">
          {meth.signals.map((s) => (
            <div key={s.name} className="flex items-start gap-3 py-2 border-b border-card-border last:border-0">
              <div className="w-14 shrink-0">
                <div className="h-1.5 bg-surface rounded-full overflow-hidden">
                  <div className="h-full bg-inference rounded-full" style={{ width: `${s.weight * 100}%` }} />
                </div>
                <p className="text-[9px] font-mono text-text-muted mt-0.5">{s.weight.toFixed(2)}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-text">
                  {s.name} <span className="font-normal text-[10px] text-text-muted">· {s.confidence}</span>
                </p>
                <p className="text-[11px] text-text-muted leading-snug">{s.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-4 mt-4 pt-4 border-t border-card-border">
          <div>
            <Kicker>Assertion threshold</Kicker>
            <p className="text-2xl font-bold text-inference leading-none">{meth.threshold}</p>
            <p className="text-[10px] text-text-muted mt-1">Below this we assert nothing</p>
          </div>
          <div>
            <Kicker>Where this is weakest</Kicker>
            <p className="text-[11px] text-text-secondary leading-snug">{meth.caveat}</p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
