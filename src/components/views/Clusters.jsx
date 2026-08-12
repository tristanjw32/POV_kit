import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { sourceOf } from '../../lib/pov.js';
import { accent } from '../../lib/accents.js';
import { useStore } from '../../store.js';
import { PageHead, Panel, StatusPill, Confidence, Kicker } from '../shared/Primitives.jsx';

export function Clusters({ view }) {
  const { clusters, links, recordById } = useStore();
  const [open, setOpen] = useState(clusters[0]?.id ?? null);

  return (
    <div className="space-y-6 max-w-6xl">
      <PageHead heading={view.heading} sub={view.sub} questions={view.questions} />

      <div className="space-y-3">
        {clusters.map((c) => {
          const isOpen = open === c.id;
          const clusterLinks = links.filter((l) => l.clusterId === c.id);

          return (
            <Panel key={c.id} className={isOpen ? 'border-inference/25' : ''}>
              <button onClick={() => setOpen(isOpen ? null : c.id)} className="w-full text-left">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[10px] text-inference font-bold">{c.id}</span>
                      <h3 className="text-sm font-semibold text-text">{c.title}</h3>
                      <StatusPill status={c.status} />
                    </div>
                    <p className="text-[11px] text-text-muted mt-1">
                      {c.upstreamRecords.length} upstream · {c.downstreamRecords.length} downstream · {c.linkCount} links · {c.timeline}
                    </p>
                  </div>
                  {c.totals?.cost > 0 && (
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold text-text leading-none">${(c.totals.cost / 1000).toFixed(0)}K</p>
                      <p className="text-[9px] text-text-muted mt-0.5">{c.totals.hours}h rework</p>
                    </div>
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="mt-4 pt-4 border-t border-card-border space-y-4">
                  <div>
                    <Kicker>Root cause</Kicker>
                    <p className="text-xs text-text-secondary leading-relaxed">{c.rootCause}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-center">
                    <RecordColumn ids={c.upstreamRecords} recordById={recordById} label="Origin" />
                    <div className="flex md:flex-col items-center justify-center gap-1 text-inference">
                      <ArrowRight size={16} className="rotate-90 md:rotate-0" />
                      <span className="text-[9px] font-mono">{c.linkCount}</span>
                    </div>
                    <RecordColumn ids={c.downstreamRecords} recordById={recordById} label="Detected" />
                  </div>

                  <div>
                    <Kicker>Inferred links</Kicker>
                    <div className="space-y-2">
                      {clusterLinks.map((l) => (
                        <div key={l.id} className="bg-surface rounded-lg p-3">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-mono text-[10px] text-text-muted">{l.id}</span>
                            <Confidence value={l.confidence} />
                            <span className="text-[10px] text-text-muted">{l.linkType}</span>
                            <span className="text-[10px] text-text-muted">· {l.latency}</span>
                            <StatusPill status={l.status} />
                          </div>
                          <p className="text-[11px] text-text-secondary leading-snug">{l.mechanism}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Kicker>Affected</Kicker>
                      <p className="text-[11px] text-text-secondary font-mono leading-relaxed">
                        {c.affectedEntities.join(' · ')}
                      </p>
                    </div>
                    <div>
                      <Kicker>Where it landed</Kicker>
                      <p className="text-[11px] text-text-secondary leading-snug">{c.resolution}</p>
                    </div>
                  </div>
                </div>
              )}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

function RecordColumn({ ids, recordById, label }) {
  const first = recordById(ids[0]);
  const src = first ? sourceOf(first.sourceId) : { accent: 'inference', name: label };

  return (
    <div className={`border rounded-lg p-3 ${accent(src.accent).border} ${accent(src.accent).bgSoft}`}>
      <p className={`text-[9px] uppercase tracking-wider font-bold mb-2 ${accent(src.accent).text}`}>{src.name}</p>
      <ul className="space-y-1">
        {ids.map((id) => {
          const r = recordById(id);
          return (
            <li key={id} className="text-[10px] leading-snug">
              <span className="font-mono text-text-muted">{id}</span>
              {r && <span className="text-text-secondary"> — {r.title}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
