import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Cell,
} from 'recharts';
import { pov } from '../../lib/pov.js';
import { ACCENT_VARS } from '../../lib/accents.js';
import { useStore } from '../../store.js';
import { PageHead, Panel, MetricCard } from '../shared/Primitives.jsx';

/**
 * config: {
 *   kpis:  [{ key, label, format, invert, footer }]
 *   series:[{ key, label, type: 'bar'|'line', accent }]
 * }
 */
export function Summary({ view }) {
  const { trend, links, currentStats } = useStore();
  const stats = currentStats();
  const cfg = view.config ?? {};

  const chartData = trend.map((p) => ({ label: p.label, ...p.metrics }));

  const byType = Object.entries(
    links.reduce((acc, l) => ({ ...acc, [l.linkType]: (acc[l.linkType] ?? 0) + 1 }), {})
  )
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const totalCost = links.reduce((s, l) => s + (l.impact?.cost ?? 0), 0);

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHead heading={view.heading} sub={view.sub} questions={view.questions} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(cfg.kpis ?? []).map((k) => (
          <MetricCard
            key={k.key}
            label={k.label}
            value={stats[k.key]?.value}
            delta={stats[k.key]?.delta}
            format={k.format}
            invert={k.invert}
            footer={k.footer}
          />
        ))}
      </div>

      <Panel
        title={`Trend — ${trend.length} periods`}
        sub={cfg.trendSub}
        right={
          <div className="hidden sm:flex items-center gap-3 text-[10px] text-text-muted">
            {(cfg.series ?? []).map((s) => (
              <span key={s.key} className="flex items-center gap-1.5">
                <span
                  className={s.type === 'line' ? 'w-3 h-0.5' : 'w-3 h-2 rounded-sm'}
                  style={{ background: ACCENT_VARS[s.accent] }}
                />
                {s.label}
              </span>
            ))}
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={chartData} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="l" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,.06)' }}
            />
            {(cfg.series ?? []).map((s) =>
              s.type === 'line' ? (
                <Line
                  key={s.key} yAxisId="r" type="monotone" dataKey={s.key} name={s.label}
                  stroke={ACCENT_VARS[s.accent]} strokeWidth={2} dot={false}
                />
              ) : (
                <Bar key={s.key} yAxisId="l" dataKey={s.key} name={s.label} fill={ACCENT_VARS[s.accent]} radius={[3, 3, 0, 0]} />
              )
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="What kind of problem is it" sub={`${links.length} inferred links`}>
          <ResponsiveContainer width="100%" height={Math.max(140, byType.length * 30)}>
            <BarChart data={byType} layout="vertical" margin={{ left: 8, right: 24, top: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: '#F1F5F9' }} contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #E2E8F0' }} />
              <Bar dataKey="count" radius={[0, 3, 3, 0]}>
                {byType.map((_, i) => (
                  <Cell key={i} fill={ACCENT_VARS.inference} fillOpacity={1 - i * 0.11} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          {totalCost > 0 && (
            <p className="text-[10px] text-text-muted mt-3">
              ${(totalCost / 1e6).toFixed(1)}M total impact across all inferred links
            </p>
          )}
        </Panel>

        <Panel title="How this works">
          <div className="space-y-3">
            {pov.idea.howItWorks.map((s, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-inference/10 border border-inference/25 flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-inference">{i + 1}</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-text">{s.title}</p>
                  <p className="text-[10px] text-text-muted leading-snug">{s.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <p className="text-[10px] text-text-muted border-t border-card-border pt-3">{pov.proof.dataStatement}</p>
    </div>
  );
}
