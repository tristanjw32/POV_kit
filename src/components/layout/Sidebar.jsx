import * as Icons from 'lucide-react';
import { buildNav } from '../../lib/nav.js';
import { pov } from '../../lib/pov.js';
import { useStore } from '../../store.js';

const NAV = buildNav();

export function Sidebar({ open, onClose }) {
  const { activeView, setActiveView } = useStore();

  const pick = (id) => {
    setActiveView(id);
    onClose?.();
  };

  return (
    <>
      {open && <div className="lg:hidden fixed inset-0 bg-text/20 z-20 no-print" onClick={onClose} />}
      <nav
        className={`no-print bg-card border-r border-card-border flex flex-col py-4 shrink-0 w-60 overflow-y-auto
          fixed inset-y-0 left-0 z-30 transition-transform lg:static lg:translate-x-0 lg:z-auto
          ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="px-2 space-y-4 flex-1">
          {NAV.map((group) => (
            <div key={group.act}>
              <p className="px-3 pb-1.5 text-[9px] uppercase tracking-[0.15em] text-text-muted font-semibold">
                <span className="font-mono">{group.act}</span> · {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map(({ id, label, icon, badge }) => {
                  const Icon = Icons[icon] ?? Icons.Circle;
                  const active = activeView === id;
                  return (
                    <button
                      key={id}
                      onClick={() => pick(id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-left transition-all border ${
                        active
                          ? 'bg-inference/10 text-inference border-inference/20'
                          : 'text-text-secondary hover:bg-surface hover:text-text border-transparent'
                      }`}
                    >
                      <Icon size={15} strokeWidth={active ? 2.2 : 1.6} className="shrink-0" />
                      <span className="truncate">{label}</span>
                      {badge && (
                        <span className="ml-auto text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-inference/15 text-inference border border-inference/20">
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-auto px-4 pt-4 mx-2 border-t border-card-border">
          <p className="text-[9px] text-text-muted leading-relaxed">
            {pov.meta.confidentiality}
            <br />
            <span className="text-text-muted/60">
              v{pov.meta.version} · {pov.meta.preparedBy}
            </span>
          </p>
        </div>
      </nav>
    </>
  );
}
