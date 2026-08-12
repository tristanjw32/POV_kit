import { AlertOctagon, ShieldCheck, Server, CircleSlash, Scale } from 'lucide-react';
import { pov, MODULES } from '../../lib/pov.js';
import { useStore } from '../../store.js';
import { PageHead, Panel, Kicker, StatusPill } from '../shared/Primitives.jsx';

// ── Data required ───────────────────────────────────────────────────────────

export function DataRequired() {
  const { dataRequired: d } = pov.reality;
  const { readinessAnswers, setReadiness, readinessScore } = useStore();
  const score = readinessScore();

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHead
        heading="What we would need from you"
        sub="Sources, access, and the part that is genuinely hard"
        questions={['What data does this need?', 'Are we ready for it?', "What's the real blocker?"]}
      />

      <Panel className="border-l-4 border-l-warning">
        <div className="flex items-start gap-3">
          <AlertOctagon size={16} className="text-warning shrink-0 mt-0.5" />
          <div>
            <Kicker>The hard part</Kicker>
            <p className="text-sm text-text leading-relaxed">{d.hardPart}</p>
          </div>
        </div>
      </Panel>

      <Panel title="Sources" sub="Read-only in every case">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[640px]">
            <thead>
              <tr className="border-b border-card-border">
                {['Source', 'System', 'Access method', 'Refresh', 'Objects'].map((h) => (
                  <th key={h} className="py-2 pr-4 text-[9px] uppercase tracking-wider text-text-muted font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {d.sources.map((s) => (
                <tr key={s.id} className="border-b border-card-border/60 last:border-0 align-top">
                  <td className="py-2.5 pr-4">
                    <p className="text-xs font-semibold text-text">{s.name}</p>
                    <p className="text-[10px] text-text-muted">{s.org}</p>
                  </td>
                  <td className="py-2.5 pr-4 text-[11px] text-text-secondary font-mono">{s.system}</td>
                  <td className="py-2.5 pr-4 text-[11px] text-text-secondary">{s.extraction}</td>
                  <td className="py-2.5 pr-4 text-[11px] text-text-secondary">{s.refresh}</td>
                  <td className="py-2.5 text-[10px] text-text-muted font-mono">{s.objects.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="Readiness — score yourselves"
        sub="Answer these in the room. The gaps become the first workstream."
        right={
          score && (
            <div className="text-right">
              <p className="text-2xl font-bold text-inference leading-none">{score.score}%</p>
              <p className="text-[9px] text-text-muted mt-1">{score.answered}/{score.total} answered</p>
            </div>
          )
        }
      >
        <div className="space-y-3">
          {d.readiness.map((q) => {
            const a = readinessAnswers[q.id];
            return (
              <div key={q.id} className="pb-3 border-b border-card-border last:border-0 last:pb-0">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <p className="text-xs text-text leading-snug flex-1 min-w-[220px]">{q.question}</p>
                  <div className="flex gap-1 shrink-0">
                    {['yes', 'partly', 'no'].map((v) => (
                      <button
                        key={v}
                        onClick={() => setReadiness(q.id, v)}
                        className={`text-[10px] px-2.5 py-1 rounded-lg border capitalize transition-colors ${
                          a === v
                            ? 'bg-inference/10 border-inference/25 text-inference font-medium'
                            : 'border-card-border text-text-muted hover:bg-surface'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                {a && a !== 'yes' && (
                  <p className="text-[11px] text-warning leading-snug mt-2 bg-warning/5 border border-warning/15 rounded-lg px-2.5 py-1.5">
                    {q.ifNo}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

// ── Security ────────────────────────────────────────────────────────────────

export function Security() {
  const s = pov.reality.security;
  const live = s.controls.filter((c) => c.status === 'LIVE').length;

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHead
        heading="Security approach"
        sub={`${live} of ${s.controls.length} controls live today`}
        questions={['How is our data protected?', 'What standards does this map to?', "What isn't built yet?"]}
      />

      <Panel right={<ShieldCheck size={16} className="text-success" />}>
        <p className="text-sm text-text-secondary leading-relaxed">{s.posture}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {s.standards.map((st) => (
            <span key={st} className="text-[10px] font-mono text-text-muted bg-surface border border-card-border px-2 py-1 rounded">
              {st}
            </span>
          ))}
        </div>
      </Panel>

      <Panel title="Controls" sub="Labelled honestly — an all-green list would not be true">
        <div className="space-y-2">
          {s.controls.map((c) => (
            <div key={c.id} className="flex items-start gap-3 py-2.5 border-b border-card-border last:border-0">
              <span className="font-mono text-[10px] text-text-muted pt-0.5 w-12 shrink-0">{c.id}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs font-semibold text-text">{c.name}</p>
                  <StatusPill status={c.status} />
                  <span className="text-[9px] text-text-muted font-mono">{c.standard}</span>
                </div>
                <p className="text-[11px] text-text-muted leading-snug mt-0.5">{c.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

// ── Privacy & ethics (optional module) ──────────────────────────────────────

export function Privacy() {
  const p = pov.optional?.privacy;
  if (!MODULES.privacy || !p) return null;

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHead
        heading="Privacy & ethics"
        sub="A gating conversation, not a footnote"
        questions={['Is this employee monitoring?', 'What is the lawful basis?', 'Who has to agree?', 'What will you refuse to do?']}
      />

      <Panel className="border-l-4 border-l-inference" right={<Scale size={16} className="text-inference" />}>
        <p className="text-sm text-text leading-relaxed">{p.posture}</p>
      </Panel>

      <Panel title="Lawful basis">
        <p className="text-xs text-text-secondary leading-relaxed">{p.lawfulBasis}</p>
      </Panel>

      <Panel title="Regimes in scope">
        <div className="space-y-3">
          {p.regimes.map((r, i) => (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-2 pb-3 border-b border-card-border last:border-0 last:pb-0">
              <p className="text-xs font-semibold text-text">{r.name}</p>
              <div>
                <p className="text-[11px] text-text-secondary leading-snug">{r.applies}</p>
                <p className="text-[11px] text-inference leading-snug mt-1">{r.treatment}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Safeguards" sub="Applied before anyone sees a screen">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[560px]">
            <thead>
              <tr className="border-b border-card-border">
                {['Technique', 'Applied to', 'Effect'].map((h) => (
                  <th key={h} className="py-2 pr-4 text-[9px] uppercase tracking-wider text-text-muted font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.safeguards.map((s, i) => (
                <tr key={i} className="border-b border-card-border/60 last:border-0 align-top">
                  <td className="py-2.5 pr-4 text-xs font-semibold text-text">{s.technique}</td>
                  <td className="py-2.5 pr-4 text-[11px] text-text-secondary">{s.appliedTo}</td>
                  <td className="py-2.5 text-[11px] text-text-secondary">{s.effect}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Who has to agree" sub="Name them early; discovering a veto late is fatal">
        <div className="space-y-3">
          {p.stakeholders.map((s, i) => (
            <div key={i} className="pb-3 border-b border-card-border last:border-0 last:pb-0">
              <p className="text-xs font-semibold text-text">{s.group}</p>
              <p className="text-[11px] text-text-muted leading-snug mt-0.5">{s.concern}</p>
              <p className="text-[11px] text-text-secondary leading-snug mt-1 pl-3 border-l-2 border-inference/30">{s.response}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Red lines" sub="Things we will not build, whoever asks">
        <ul className="space-y-2">
          {p.redLines.map((r, i) => (
            <li key={i} className="flex items-start gap-2">
              <CircleSlash size={13} className="text-danger mt-0.5 shrink-0" />
              <span className="text-xs text-text leading-snug">{r}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

// ── Deployment ──────────────────────────────────────────────────────────────

export function Deployment() {
  const opts = pov.reality.deployment;

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHead
        heading="Deployment options"
        sub="Time to a working thing, not a price list"
        questions={['Where would this run?', 'How long until it works?', 'What are the trade-offs?']}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {opts.map((o) => (
          <div key={o.name} className="bg-card border border-card-border rounded-xl p-5 flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-sm font-bold text-text">{o.name}</h3>
              <Server size={14} className="text-text-muted shrink-0" />
            </div>
            <p className="text-[11px] text-text-muted leading-snug mb-3">{o.summary}</p>

            <div className="flex items-center gap-4 mb-3 pb-3 border-b border-card-border">
              <div>
                <Kicker>Time to live</Kicker>
                <p className="text-lg font-bold text-inference leading-none">{o.timeToLive}</p>
              </div>
              <div>
                <Kicker>Effort</Kicker>
                <p className="text-xs font-semibold text-text">{o.effort}</p>
              </div>
            </div>

            <div className="space-y-2 flex-1">
              <div>
                <Kicker>Works well</Kicker>
                <ul className="space-y-1">
                  {o.pros.map((p, i) => (
                    <li key={i} className="text-[11px] text-text-secondary leading-snug flex gap-1.5">
                      <span className="text-success shrink-0">+</span>{p}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Kicker>Costs you</Kicker>
                <ul className="space-y-1">
                  {o.cons.map((c, i) => (
                    <li key={i} className="text-[11px] text-text-secondary leading-snug flex gap-1.5">
                      <span className="text-danger shrink-0">−</span>{c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="text-[11px] text-text leading-snug mt-3 pt-3 border-t border-card-border">
              <span className="text-inference font-semibold">Pick this when </span>{o.bestWhen}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Straight answers ────────────────────────────────────────────────────────

export function StraightAnswers() {
  const qs = pov.reality.straightAnswers;
  const tags = [...new Set(qs.map((q) => q.tag).filter(Boolean))];

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHead
        heading="Straight answers"
        sub="The questions we get asked, answered before you have to ask them"
        questions={['Is this actually deliverable?', 'What does it cost us to try?', 'Where does it fall down?']}
      />

      {(tags.length ? tags : [null]).map((tag) => (
        <div key={tag ?? 'all'} className="space-y-3">
          {tag && <Kicker>{tag}</Kicker>}
          {qs.filter((q) => (tag ? q.tag === tag : true)).map((q, i) => (
            <Panel key={i}>
              <p className="text-sm font-semibold text-text leading-snug">{q.question}</p>
              <p className="text-xs text-text-secondary leading-relaxed mt-2">{q.answer}</p>
              <p className="text-[11px] text-text-muted leading-relaxed mt-2 pl-3 border-l-2 border-warning/40">
                <span className="font-semibold text-warning">Honestly though — </span>
                {q.caveat}
              </p>
            </Panel>
          ))}
        </div>
      ))}
    </div>
  );
}

// ── Limitations ─────────────────────────────────────────────────────────────

export function Limitations() {
  const l = pov.reality.limitations;

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHead
        heading="What this does not do"
        sub="Volunteered, not discovered"
        questions={['Where are the edges?', 'What would we still do manually?', 'How do we work around it?']}
      />

      <div className="space-y-3">
        {l.map((item, i) => (
          <Panel key={i}>
            <div className="flex items-start gap-3">
              <CircleSlash size={15} className="text-text-muted shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-text">{item.item}</p>
                <p className="text-[11px] text-text-muted leading-snug mt-1">{item.why}</p>
                <p className="text-[11px] text-text-secondary leading-snug mt-2 pl-3 border-l-2 border-inference/30">
                  <span className="font-semibold text-inference">Workaround — </span>{item.mitigation}
                </p>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
