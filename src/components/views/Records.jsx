import { useState, useMemo } from 'react';
import { Search, ChevronRight, ArrowRight } from 'lucide-react';
import { sourceOf } from '../../lib/pov.js';
import { accent } from '../../lib/accents.js';
import { useStore } from '../../store.js';
import { PageHead, Panel, ProvenanceTag, Confidence, StatusPill, Empty } from '../shared/Primitives.jsx';

const PRIORITY = { 1: 'Critical', 2: 'Major', 3: 'Minor' };

export function Records({ view }) {
  const { records, links, newRecordIds, linksForRecord, clusterForRecord, recordById } = useStore();
  const [q, setQ] = useState('');
  const [source, setSource] = useState('all');
  const [expanded, setExpanded] = useState(null);

  const filtered = useMemo(() => {
    const needle = q.toLowerCase();
    return records
      .filter((r) => (source === 'all' ? true : r.sourceId === source))
      .filter((r) =>
        !needle ||
        [r.id, r.title, r.narrative, r.entityId, r.type, r.actor].some((f) => String(f).toLowerCase().includes(needle))
      )
      .sort((a, b) => b.ts.localeCompare(a.ts));
  }, [records, q, source]);

  const sources = [...new Set(records.map((r) => r.sourceId))];
  const linkedIds = new Set(links.flatMap((l) => [l.fromRecord, l.toRecord]));

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHead heading={view.heading} sub={view.sub} questions={view.questions} />

      <Panel>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search records, entities, narratives…"
              className="w-full pl-8 pr-3 py-2 text-xs bg-surface border border-card-border rounded-lg focus:outline-none focus:border-inference/40"
            />
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setSource('all')}
              className={`text-[10px] px-2.5 py-1.5 rounded-lg border ${source === 'all' ? 'bg-inference/10 border-inference/25 text-inference font-medium' : 'border-card-border text-text-muted hover:bg-surface'}`}
            >
              All ({records.length})
            </button>
            {sources.map((s) => {
              const src = sourceOf(s);
              return (
                <button
                  key={s}
                  onClick={() => setSource(s)}
                  className={`flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-lg border ${source === s ? `${accent(src.accent).chip} font-medium` : 'border-card-border text-text-muted hover:bg-surface'}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${accent(src.accent).dot}`} />
                  {src.name}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <Empty>No records match “{q}”.</Empty>
        ) : (
          <div className="divide-y divide-card-border">
            {filtered.map((r) => {
              const src = sourceOf(r.sourceId);
              const isNew = newRecordIds.has(r.id);
              const open = expanded === r.id;
              const recLinks = linksForRecord(r.id);
              const cluster = clusterForRecord(r.id);

              return (
                <div key={r.id} className={isNew ? 'new-record rounded-lg' : ''}>
                  <button
                    onClick={() => setExpanded(open ? null : r.id)}
                    className="w-full flex items-start gap-3 py-3 text-left hover:bg-surface/60 rounded-lg px-2 -mx-2 transition-colors"
                  >
                    <ChevronRight size={14} className={`text-text-muted mt-0.5 shrink-0 transition-transform ${open ? 'rotate-90' : ''}`} />
                    <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${accent(src.accent).dot}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-mono text-[10px] text-text-muted">{r.id}</span>
                        <span className="text-xs font-medium text-text">{r.title}</span>
                        {isNew && (
                          <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-inference/15 text-inference border border-inference/25">
                            New
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5 mt-1 flex-wrap text-[10px] text-text-muted">
                        <span className="font-mono">{r.entityId}</span>
                        <span>{r.ts}</span>
                        <span>{r.type}</span>
                        <span className={r.priority === 1 ? 'text-danger font-semibold' : ''}>{PRIORITY[r.priority]}</span>
                        {linkedIds.has(r.id) && (
                          <span className="text-inference font-medium">
                            {recLinks.length} link{recLinks.length === 1 ? '' : 's'}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  {open && (
                    <div className="pl-9 pb-4 pr-2 space-y-3">
                      <p className="text-[11px] text-text-secondary leading-relaxed bg-surface rounded-lg p-3">{r.narrative}</p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1.5">
                        {Object.entries(r.fields).map(([k, v]) => (
                          <div key={k}>
                            <p className="text-[9px] text-text-muted uppercase tracking-wider font-mono">{k}</p>
                            <p className="text-[11px] text-text font-mono truncate" title={String(v)}>{String(v)}</p>
                          </div>
                        ))}
                      </div>

                      {recLinks.map((l) => {
                        const other = recordById(l.fromRecord === r.id ? l.toRecord : l.fromRecord);
                        return (
                          <div key={l.id} className="border border-inference/20 bg-inference/5 rounded-lg p-3">
                            <div className="flex items-center gap-2 flex-wrap mb-1.5">
                              <span className="text-[9px] font-bold uppercase tracking-wider text-inference">Inferred link</span>
                              <Confidence value={l.confidence} />
                              <StatusPill status={l.status} />
                              <span className="text-[10px] text-text-muted">{l.latency} latency</span>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-mono text-text-secondary mb-1.5 flex-wrap">
                              <span>{l.fromRecord}</span>
                              <ArrowRight size={10} className="text-inference" />
                              <span>{l.toRecord}</span>
                              {other && <span className="text-text-muted">· {other.title}</span>}
                            </div>
                            <p className="text-[11px] text-text-secondary leading-snug">{l.mechanism}</p>
                            {cluster && (
                              <p className="text-[10px] text-text-muted mt-2 pt-2 border-t border-inference/15">
                                Part of cluster <span className="font-mono text-inference">{cluster.id}</span> — {cluster.title}
                              </p>
                            )}
                          </div>
                        );
                      })}

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-text-muted">{src.name} · {src.system}</span>
                        <ProvenanceTag value={r.provenance} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
