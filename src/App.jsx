import { useState } from 'react';
import { Header } from './components/layout/Header.jsx';
import { Sidebar } from './components/layout/Sidebar.jsx';
import { Tension } from './components/acts/Tension.jsx';
import { Idea } from './components/acts/Idea.jsx';
import { DataRequired, Security, Privacy, Deployment, StraightAnswers, Limitations } from './components/acts/Reality.jsx';
import { ValueModel, Roadmap, NextSteps } from './components/acts/Move.jsx';
import { Summary } from './components/views/Summary.jsx';
import { Records } from './components/views/Records.jsx';
import { Clusters } from './components/views/Clusters.jsx';
import { Lineage } from './components/views/Lineage.jsx';
import { Interactive } from './components/views/Interactive.jsx';
import { Compliance } from './components/views/Compliance.jsx';
import { Modules } from './components/views/Modules.jsx';
import { pov } from './lib/pov.js';
import { useStore } from './store.js';

/** Act views own no content — they render the manifest. */
const ACT_VIEWS = {
  tension: Tension,
  idea: Idea,
  data: DataRequired,
  security: Security,
  privacy: Privacy,
  deployment: Deployment,
  answers: StraightAnswers,
  limits: Limitations,
  value: ValueModel,
  roadmap: Roadmap,
  next: NextSteps,
};

/** Proof views are chosen by `kind` in the manifest and receive their view config. */
const PROOF_KINDS = {
  summary: Summary,
  records: Records,
  clusters: Clusters,
  lineage: Lineage,
  interactive: Interactive,
  compliance: Compliance,
  modules: Modules,
};

/**
 * Bespoke views, keyed by filename: src/components/views/custom/Foo.jsx is
 * reached by { kind: 'custom', config: { component: 'Foo' } }. Globbed rather
 * than imported so adding one needs no edit here — same reason povs/ is globbed.
 */
const CUSTOM_VIEWS = Object.fromEntries(
  Object.entries(import.meta.glob('./components/views/custom/*.jsx', { eager: true })).map(
    ([path, mod]) => [path.split('/').pop().replace(/\.jsx$/, ''), mod.default]
  )
);

export default function App() {
  const { activeView } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const proofView = pov.proof.views.find((v) => v.id === activeView);

  let body;
  if (proofView) {
    const Component =
      proofView.kind === 'custom'
        ? CUSTOM_VIEWS[proofView.config?.component]
        : PROOF_KINDS[proofView.kind];
    body = Component ? (
      <Component view={proofView} />
    ) : (
      <UnknownKind view={proofView} />
    );
  } else if (activeView === 'modules') {
    // "What's next" lives in Act IV but reuses the modules view.
    body = <Modules view={{ heading: "What's next", sub: 'Adjacent capabilities from the same foundation', questions: ['What else could this do?', 'What is worth doing first?', 'How long would each take?'] }} />;
  } else {
    const Component = ACT_VIEWS[activeView] ?? Tension;
    body = <Component />;
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Header onMenu={() => setMenuOpen(true)} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-bg">{body}</main>
      </div>
    </div>
  );
}

function UnknownKind({ view }) {
  const { kind, id, config } = view;
  const named = config?.component;
  const available = Object.keys(CUSTOM_VIEWS);

  return (
    <div className="max-w-2xl">
      <div className="border border-dashed border-warning/40 bg-warning/5 rounded-xl p-6">
        <p className="text-sm font-semibold text-warning">
          No renderer for view <span className="font-mono">{id}</span>
        </p>
        {kind === 'custom' ? (
          <p className="text-xs text-text-secondary mt-2 leading-relaxed">
            It asks for the custom component{' '}
            <span className="font-mono">{named ?? '(none named)'}</span>, which means a file at{' '}
            <span className="font-mono">src/components/views/custom/{named ?? 'YourView'}.jsx</span>{' '}
            with a default export. {available.length
              ? `Found there: ${available.join(', ')}.`
              : 'That directory currently has no components in it.'}{' '}
            Set <span className="font-mono">config.component</span> to the filename, without the
            extension.
          </p>
        ) : (
          <p className="text-xs text-text-secondary mt-2 leading-relaxed">
            Kind <span className="font-mono">{kind}</span> is not one of the built-ins (summary,
            records, clusters, lineage, interactive, compliance, modules). Either change the kind,
            or use <span className="font-mono">kind: 'custom'</span> with{' '}
            <span className="font-mono">config.component</span> naming a file under{' '}
            <span className="font-mono">src/components/views/custom/</span>.
          </p>
        )}
      </div>
    </div>
  );
}
