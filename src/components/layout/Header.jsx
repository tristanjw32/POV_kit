import { Menu, Compass } from 'lucide-react';
import { pov } from '../../lib/pov.js';
import { accent } from '../../lib/accents.js';
import { useStore } from '../../store.js';

export function Header({ onMenu }) {
  const { readingPath, setReadingPath, setActiveView } = useStore();
  const paths = pov.meta.readingPaths ?? [];

  const start = (p) => {
    setReadingPath(p.id);
    if (p.route?.length) setActiveView(p.route[0]);
  };

  return (
    <header className="bg-card border-b border-card-border shrink-0">
      <div className="h-14 flex items-center justify-between px-4 sm:px-6 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onMenu} className="lg:hidden text-text-secondary shrink-0 no-print" aria-label="Menu">
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-text tracking-wide truncate">{pov.meta.title}</h1>
            <p className="text-[9px] text-text-muted uppercase tracking-[0.15em] truncate">{pov.meta.tagline}</p>
          </div>

          <div className="hidden md:flex items-center gap-3 pl-3 ml-1 border-l border-card-border text-[10px] text-text-muted">
            {pov.domain.sources.slice(0, 2).map((s) => (
              <span key={s.id} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${accent(s.accent).dot}`} />
                {s.name}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 no-print">
          <div className="hidden sm:flex items-center gap-1.5">
            <Compass size={13} className="text-text-muted" />
            {paths.map((p) => (
              <button
                key={p.id}
                onClick={() => start(p)}
                className={`text-[10px] px-2 py-1 rounded-lg border transition-colors ${
                  readingPath === p.id
                    ? 'bg-inference/10 border-inference/25 text-inference font-medium'
                    : 'border-transparent text-text-muted hover:text-text hover:bg-surface'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span className="hidden xl:inline text-[10px] text-text-muted font-mono">{pov.meta.client}</span>
        </div>
      </div>
    </header>
  );
}
