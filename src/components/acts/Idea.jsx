import { ArrowRight, XCircle } from 'lucide-react';
import { pov } from '../../lib/pov.js';
import { PageHead, Panel, Kicker } from '../shared/Primitives.jsx';

export function Idea() {
  const i = pov.idea;

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHead
        heading="The idea"
        sub="One reframe, and what follows from it"
        questions={['What are we proposing?', 'What changes day to day?', 'What is this not?']}
      />

      <Panel className="bg-inference/5 border-inference/20">
        <Kicker>The thesis</Kicker>
        <p className="text-lg text-text leading-snug font-semibold">{pov.meta.thesis}</p>
      </Panel>

      <Panel title="The insight">
        <p className="text-sm text-text-secondary leading-relaxed">{i.insight}</p>
      </Panel>

      <Panel title="What changes" sub="Before and after, in their terms">
        <div className="space-y-2">
          {i.whatChanges.map((s, k) => (
            <div key={k} className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 py-2 border-b border-card-border last:border-0">
              <p className="text-xs text-text-muted leading-snug line-through decoration-text-muted/40">{s.from}</p>
              <ArrowRight size={14} className="text-inference shrink-0 hidden sm:block" />
              <p className="text-xs text-text font-medium leading-snug">{s.to}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="How it works" sub="Four steps — the whole mental model">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {i.howItWorks.map((s, k) => (
            <div key={k} className="relative">
              <div className="w-7 h-7 rounded-full bg-inference/10 border border-inference/25 flex items-center justify-center mb-2">
                <span className="text-[11px] font-bold text-inference">{k + 1}</span>
              </div>
              <p className="text-xs font-semibold text-text">{s.title}</p>
              <p className="text-[11px] text-text-muted leading-snug mt-1">{s.detail}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="What this is not" sub="Scope, stated up front">
        <ul className="space-y-2">
          {i.notThis.map((n, k) => (
            <li key={k} className="flex items-start gap-2">
              <XCircle size={13} className="text-text-muted mt-0.5 shrink-0" />
              <span className="text-xs text-text-secondary leading-snug">{n}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
