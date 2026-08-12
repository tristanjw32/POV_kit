import { RotateCcw, Flag, CheckCircle2, User, Users, Building2 } from 'lucide-react';
import { pov } from '../../lib/pov.js';
import { useStore } from '../../store.js';
import { PageHead, Panel, Kicker } from '../shared/Primitives.jsx';

// ── Value model ─────────────────────────────────────────────────────────────

export function ValueModel() {
  const vm = pov.move.valueModel;
  const { valueInputs, setValueInput, resetValueInputs } = useStore();

  const fmt = (v, unit) => {
    if (unit === '$') return `$${Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.round(v / 1000) + 'K'}`;
    if (unit === '%') return `${Math.round(v)}%`;
    return `${Math.round(v).toLocaleString()}${unit ? ` ${unit}` : ''}`;
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHead
        heading="What it's worth"
        sub="Change the inputs. If you disagree with a number, use yours."
        questions={['What is the return?', 'What is it built on?', 'What if our numbers differ?']}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel
          title="Your numbers"
          sub="Defaults are ours — overwrite them"
          right={
            <button onClick={resetValueInputs} className="flex items-center gap-1 text-[10px] text-text-muted hover:text-text">
              <RotateCcw size={11} /> Reset
            </button>
          }
        >
          <div className="space-y-4">
            {vm.inputs.map((inp) => (
              <div key={inp.id}>
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <label htmlFor={inp.id} className="text-xs text-text font-medium">{inp.label}</label>
                  <span className="text-xs font-mono font-bold text-inference">
                    {valueInputs[inp.id]?.toLocaleString()} <span className="text-text-muted font-normal">{inp.unit}</span>
                  </span>
                </div>
                <input
                  id={inp.id}
                  type="range"
                  min={inp.min}
                  max={inp.max}
                  step={(inp.max - inp.min) / 100}
                  value={valueInputs[inp.id]}
                  onChange={(e) => setValueInput(inp.id, Number(e.target.value))}
                  className="w-full accent-[var(--pov-inference)]"
                />
                <p className="text-[10px] text-text-muted mt-0.5">{inp.basis}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="What that implies" sub="Recalculated live">
          <div className="space-y-4">
            {vm.outputs.map((o, i) => (
              <div key={i} className="pb-4 border-b border-card-border last:border-0 last:pb-0">
                <Kicker>{o.label}</Kicker>
                <p className="text-3xl font-bold text-text leading-none">{fmt(o.compute(valueInputs), o.unit)}</p>
                <p className="text-[11px] text-text-muted leading-snug mt-1.5">{o.note}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Everything this assumes" sub="All of it — the one we left out would be the one you found later">
        <ul className="space-y-1.5">
          {vm.assumptions.map((a, i) => (
            <li key={i} className="text-[11px] text-text-secondary leading-snug flex gap-2">
              <span className="font-mono text-text-muted shrink-0">{String(i + 1).padStart(2, '0')}</span>
              {a}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

// ── Roadmap & success criteria ──────────────────────────────────────────────

export function Roadmap() {
  const { roadmap, successCriteria } = pov.move;

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHead
        heading="How it runs, and how we'd know it worked"
        sub="Phases with decision gates — not a Gantt chart"
        questions={['What happens when?', 'Where can we stop?', 'How do we judge it?']}
      />

      <Panel title="Phases">
        <div className="space-y-0">
          {roadmap.map((p, i) => (
            <div key={i} className="flex gap-4 pb-5 last:pb-0">
              <div className="flex flex-col items-center shrink-0">
                <div className="w-7 h-7 rounded-full bg-inference/10 border border-inference/25 flex items-center justify-center">
                  <span className="text-[11px] font-bold text-inference">{i + 1}</span>
                </div>
                {i < roadmap.length - 1 && <div className="w-px flex-1 bg-card-border mt-1" />}
              </div>
              <div className="min-w-0 pb-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-text">{p.name}</p>
                  <span className="text-[10px] font-mono text-text-muted">{p.weeks}</span>
                </div>
                <p className="text-[11px] text-text-secondary leading-snug mt-1">{p.outcome}</p>
                <p className="text-[11px] text-warning leading-snug mt-1.5 flex items-start gap-1.5">
                  <Flag size={11} className="mt-0.5 shrink-0" />
                  <span><span className="font-semibold">Gate — </span>{p.gate}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Success criteria" sub="Agreed before we start, so nobody relitigates it after">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead>
              <tr className="border-b border-card-border">
                {['Metric', 'Target', 'Measured by', 'When'].map((h) => (
                  <th key={h} className="py-2 pr-4 text-[9px] uppercase tracking-wider text-text-muted font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {successCriteria.map((c, i) => (
                <tr key={i} className="border-b border-card-border/60 last:border-0 align-top">
                  <td className="py-2.5 pr-4">
                    <span className="flex items-start gap-1.5 text-xs font-semibold text-text">
                      <CheckCircle2 size={12} className="text-success mt-0.5 shrink-0" />
                      {c.metric}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-xs font-mono font-bold text-inference">{c.target}</td>
                  <td className="py-2.5 pr-4 text-[11px] text-text-secondary">{c.measuredBy}</td>
                  <td className="py-2.5 text-[11px] text-text-muted whitespace-nowrap">{c.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

// ── Next steps ──────────────────────────────────────────────────────────────

const OWNER = {
  client: { label: 'You', icon: Building2, cls: 'bg-downstream/10 text-downstream border-downstream/20' },
  us: { label: 'Us', icon: User, cls: 'bg-upstream/10 text-upstream border-upstream/20' },
  joint: { label: 'Together', icon: Users, cls: 'bg-inference/10 text-inference border-inference/20' },
};

export function NextSteps() {
  const { nextSteps, operatingModel, ask } = pov.move;

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHead
        heading="Next steps"
        sub="Dated, owned, and each one produces something"
        questions={['What happens Monday?', 'Who does what?', 'Who owns this afterwards?']}
      />

      <Panel className="bg-inference/5 border-inference/20">
        <Kicker>What we're asking for</Kicker>
        <p className="text-base text-text leading-snug font-semibold">{ask}</p>
      </Panel>

      <Panel title="The sequence">
        <div className="space-y-3">
          {nextSteps.map((s) => {
            const o = OWNER[s.owner] ?? OWNER.joint;
            const Icon = o.icon;
            return (
              <div key={s.seq} className="flex gap-3 pb-3 border-b border-card-border last:border-0 last:pb-0">
                <span className="font-mono text-xs text-text-muted pt-0.5 w-5 shrink-0">{s.seq}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <p className="text-xs font-semibold text-text leading-snug flex-1 min-w-[200px]">{s.action}</p>
                    <span className={`flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 ${o.cls}`}>
                      <Icon size={9} /> {o.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    <span className="text-[10px] text-text-muted">{s.when}</span>
                    <span className="text-[10px] text-text-secondary bg-surface border border-card-border px-2 py-0.5 rounded">
                      → {s.artefact}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Who owns it on day two" sub="The question that follows every successful pilot">
        <p className="text-xs text-text-secondary leading-relaxed">{operatingModel.dayTwo}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-card-border">
          <div>
            <Kicker>Team</Kicker>
            <ul className="space-y-1">
              {operatingModel.team.map((t, i) => (
                <li key={i} className="text-[11px] text-text-secondary flex justify-between gap-2">
                  <span>{t.role}</span>
                  <span className="font-mono text-text-muted">{t.fte} FTE</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Kicker>Run cost</Kicker>
            <p className="text-[11px] text-text-secondary leading-snug">{operatingModel.runCost}</p>
            <Kicker>Handover</Kicker>
            <p className="text-[11px] text-text-secondary leading-snug">{operatingModel.handover}</p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
