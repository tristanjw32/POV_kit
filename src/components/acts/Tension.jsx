import { Clock, TrendingDown, Lock } from 'lucide-react';
import { pov } from '../../lib/pov.js';
import { PageHead, Panel, Kicker, ProvenanceTag } from '../shared/Primitives.jsx';

export function Tension() {
  const t = pov.tension;

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHead
        heading="The problem"
        sub={`${pov.meta.industry} · prepared for ${pov.meta.client}`}
        questions={['What is actually broken?', 'Why does it matter now?', 'Why has nobody fixed it?']}
      />

      <Panel className="border-l-4 border-l-inference">
        <Kicker>The situation</Kicker>
        <p className="text-base text-text leading-relaxed font-medium">{t.headline}</p>
      </Panel>

      <Panel title="What the evidence shows" sub="Every claim carries its source">
        <ul className="space-y-3">
          {t.evidence.map((e, i) => (
            <li key={i} className="flex gap-3">
              <span className="font-mono text-[10px] text-text-muted pt-1 shrink-0 w-5">{String(i + 1).padStart(2, '0')}</span>
              <div className="min-w-0">
                <p className="text-sm text-text leading-snug">{e.claim}</p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-[10px] text-text-muted">{e.source}</span>
                  <ProvenanceTag value={e.provenance} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Why now" right={<Clock size={14} className="text-text-muted" />}>
          <div className="space-y-3">
            <div>
              <Kicker>Trigger</Kicker>
              <p className="text-xs text-text leading-relaxed">{t.whyNow.trigger}</p>
            </div>
            <div>
              <Kicker>Window</Kicker>
              <p className="text-xs text-text-secondary leading-relaxed">{t.whyNow.window}</p>
            </div>
            <div>
              <Kicker>If it closes</Kicker>
              <p className="text-xs text-text-secondary leading-relaxed">{t.whyNow.consequence}</p>
            </div>
          </div>
        </Panel>

        <Panel title="Cost of carrying on" right={<TrendingDown size={14} className="text-text-muted" />}>
          <p className="text-xs text-text leading-relaxed">{t.costOfInaction}</p>
        </Panel>
      </div>

      <Panel
        title="Why this hasn't already been solved"
        sub="The question everyone in the room is thinking"
        right={<Lock size={14} className="text-text-muted" />}
      >
        <div className="space-y-4">
          {t.whyItPersists.map((b, i) => (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr] gap-3 pb-4 border-b border-card-border last:border-0 last:pb-0">
              <div>
                <p className="text-xs font-semibold text-text">{b.barrier}</p>
                <p className="text-[11px] text-text-muted leading-snug mt-1">{b.why}</p>
              </div>
              <div className="sm:border-l sm:border-card-border sm:pl-3">
                <Kicker>What changed</Kicker>
                <p className="text-[11px] text-text-secondary leading-snug">{b.whatsDifferent}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
