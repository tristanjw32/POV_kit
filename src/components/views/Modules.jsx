import { useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { pov } from '../../lib/pov.js';
import { ACCENT_VARS } from '../../lib/accents.js';
import { PageHead, Panel, ScoreBar, Kicker } from '../shared/Primitives.jsx';

/** Value x ease, bubble size = time to live. The one this POV demonstrates is filled solid. */
export function Modules({ view }) {
  const mods = pov.reality.modules ?? [];
  const [sel, setSel] = useState(mods.find((m) => !m.isCurrent)?.id ?? mods[0]?.id);
  const active = mods.find((m) => m.id === sel);

  return (
    <div className="space-y-6 max-w-6xl">
      <PageHead heading={view.heading} sub={view.sub} questions={view.questions} />

      <Panel title="Where to go next" sub="Bubble size is time to a working version — bigger means longer">
        <div className="flex flex-wrap items-center gap-4 mb-3 text-[10px] text-text-muted">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: ACCENT_VARS.inference }} /> Built in this proof
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border-2" style={{ borderColor: ACCENT_VARS.downstream }} /> Adjacent capability
          </span>
        </div>

        <ResponsiveContainer width="100%" height={340}>
          <ScatterChart margin={{ top: 16, right: 32, bottom: 20, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis
              type="number" dataKey="ease" name="Ease" domain={[0, 10]}
              label={{ value: 'Easier to deliver →', position: 'insideBottom', offset: -12, fontSize: 10, fill: '#94A3B8' }}
              tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false}
            />
            <YAxis
              type="number" dataKey="value" name="Value" domain={[0, 10]}
              label={{ value: 'Higher value →', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#94A3B8' }}
              tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false}
            />
            <ZAxis type="number" dataKey="weeksToLive" range={[120, 900]} />
            <ReferenceLine x={5.5} stroke="#E2E8F0" />
            <ReferenceLine y={7} stroke="#E2E8F0" />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #E2E8F0' }}
              formatter={(v, n) => (n === 'weeksToLive' ? [`${v} weeks`, 'Time to live'] : [v, n])}
              labelFormatter={() => ''}
            />
            <Scatter
              data={mods}
              onClick={(d) => setSel(d.id)}
              label={{ dataKey: 'shortTitle', position: 'right', fontSize: 9, fill: '#475569', offset: 12 }}
            >
              {mods.map((m) => (
                <Cell
                  key={m.id}
                  fill={m.isCurrent ? ACCENT_VARS.inference : 'transparent'}
                  stroke={m.isCurrent ? ACCENT_VARS.inference : ACCENT_VARS.downstream}
                  strokeWidth={2}
                  fillOpacity={0.75}
                  cursor="pointer"
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
        <Panel title="Modules">
          <div className="space-y-1">
            {mods.map((m) => (
              <button
                key={m.id}
                onClick={() => setSel(m.id)}
                className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs transition-colors ${
                  sel === m.id
                    ? 'bg-inference/10 border-inference/25 text-inference font-medium'
                    : 'border-transparent text-text-secondary hover:bg-surface'
                }`}
              >
                <span className="block truncate">{m.title}</span>
                <span className="text-[9px] text-text-muted">
                  {m.category} · {m.weeksToLive}w{m.isCurrent ? ' · in this proof' : ''}
                </span>
              </button>
            ))}
          </div>
        </Panel>

        {active && (
          <Panel title={active.title} sub={`${active.category} · ${active.weeksToLive} weeks to a working version`}>
            <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-card-border">
              <div>
                <Kicker>Value</Kicker>
                <ScoreBar value={active.value} />
              </div>
              <div>
                <Kicker>Ease</Kicker>
                <ScoreBar value={active.ease} tone="downstream" />
              </div>
            </div>
            {active.problem && (
              <div className="mb-3">
                <Kicker>The problem</Kicker>
                <p className="text-xs text-text-secondary leading-relaxed">{active.problem}</p>
              </div>
            )}
            {active.solution && (
              <div>
                <Kicker>What we'd build</Kicker>
                <p className="text-xs text-text-secondary leading-relaxed">{active.solution}</p>
              </div>
            )}
            {active.isCurrent && (
              <p className="text-[11px] text-inference mt-3 pt-3 border-t border-card-border">
                This is the module demonstrated in the proof — everything you have clicked through is this bubble.
              </p>
            )}
          </Panel>
        )}
      </div>
    </div>
  );
}
