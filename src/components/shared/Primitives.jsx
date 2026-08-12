import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { accent } from '../../lib/accents.js';

/** Page heading + the literal questions this page answers. The pills do more work than the charts. */
export function PageHead({ heading, sub, questions = [] }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-text">{heading}</h2>
      {sub && <p className="text-xs text-text-muted mt-0.5">{sub}</p>}
      {questions.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {questions.map((q) => (
            <span
              key={q}
              className="text-[10px] text-inference bg-inference/5 border border-inference/15 px-2.5 py-1 rounded-lg"
            >
              {q}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function Panel({ title, sub, right, children, className = '' }) {
  return (
    <section className={`bg-card border border-card-border rounded-xl p-5 ${className}`}>
      {(title || right) && (
        <header className="flex items-start justify-between gap-4 mb-4">
          <div>
            {title && <h3 className="text-sm font-semibold text-text">{title}</h3>}
            {sub && <p className="text-[10px] text-text-muted mt-0.5">{sub}</p>}
          </div>
          {right}
        </header>
      )}
      {children}
    </section>
  );
}

export function Kicker({ children }) {
  return (
    <p className="text-[9px] text-text-muted uppercase tracking-[0.15em] font-semibold mb-1.5">{children}</p>
  );
}

/**
 * Every number on screen carries one of these. Volunteering that data is synthetic
 * buys credibility; having it discovered costs the room.
 */
export function ProvenanceTag({ value }) {
  const map = {
    SYNTHETIC: { label: 'Synthetic', cls: 'bg-surface text-text-muted border-card-border' },
    PUBLIC: { label: 'Public source', cls: 'bg-success/10 text-success border-success/20' },
    CLIENT: { label: 'Client data', cls: 'bg-downstream/10 text-downstream border-downstream/20' },
    MODELLED: { label: 'Modelled', cls: 'bg-warning/10 text-warning border-warning/20' },
  };
  const m = map[value] ?? map.SYNTHETIC;
  return (
    <span className={`text-[8px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded border ${m.cls}`}>
      {m.label}
    </span>
  );
}

export function StatusPill({ status }) {
  const map = {
    OPEN: 'bg-danger/10 text-danger border-danger/20',
    IN_PROGRESS: 'bg-warning/10 text-warning border-warning/20',
    VERIFIED: 'bg-success/10 text-success border-success/20',
    CLOSED: 'bg-surface text-text-muted border-card-border',
    LIVE: 'bg-success/10 text-success border-success/20',
    PLANNED: 'bg-warning/10 text-warning border-warning/20',
    'N/A': 'bg-surface text-text-muted border-card-border',
  };
  return (
    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${map[status] ?? map.CLOSED}`}>
      {String(status).replace('_', ' ')}
    </span>
  );
}

export function MetricCard({ label, value, delta, format = 'number', invert = false, icon: Icon, footer }) {
  const dir = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
  const good = dir === 'flat' ? null : (dir === 'up') !== invert;
  const deltaColor = good === null ? 'text-text-muted' : good ? 'text-success' : 'text-danger';

  const fmt = (v) => {
    if (v === undefined || v === null) return '—';
    if (format === 'currency') return `$${Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : (v / 1000).toFixed(0) + 'K'}`;
    if (format === 'percent') return `${(v * 100).toFixed(0)}%`;
    if (format === 'decimal') return v.toFixed(1);
    if (format === 'days') return `${v.toFixed(1)}d`;
    return v;
  };

  return (
    <div className="bg-card border border-card-border rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] text-text-muted uppercase tracking-wider font-medium">{label}</span>
        {Icon && <Icon size={14} className="text-text-muted" />}
      </div>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-bold text-text">{fmt(value)}</span>
        {delta !== undefined && delta !== 0 && (
          <span className={`flex items-center gap-0.5 text-[10px] font-medium mb-1 ${deltaColor}`}>
            {dir === 'up' ? <TrendingUp size={10} /> : dir === 'down' ? <TrendingDown size={10} /> : <Minus size={10} />}
            {fmt(Math.abs(delta))}
          </span>
        )}
      </div>
      {footer && <p className="text-[10px] text-text-muted mt-1.5 leading-snug">{footer}</p>}
    </div>
  );
}

export function ScoreBar({ value, max = 10, tone = 'inference' }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-surface rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${accent(tone).bg}`} style={{ width: `${(value / max) * 100}%` }} />
      </div>
      <span className="text-[10px] font-mono font-bold text-text w-8 text-right">{value}</span>
    </div>
  );
}

/** Confidence on an inference, shown as a number rather than a vibe. */
export function Confidence({ value }) {
  const pct = Math.round(value * 100);
  const tone = pct >= 90 ? 'text-success' : pct >= 70 ? 'text-inference' : 'text-warning';
  return (
    <span className={`font-mono text-[11px] font-bold ${tone}`} title="Inference confidence">
      {pct}%
    </span>
  );
}

export function Empty({ children }) {
  return (
    <div className="border border-dashed border-card-border rounded-xl p-8 text-center">
      <p className="text-xs text-text-muted">{children}</p>
    </div>
  );
}
