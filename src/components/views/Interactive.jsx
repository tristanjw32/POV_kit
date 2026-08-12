import { useState } from 'react';
import { Sparkles, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { pov, sourceOf } from '../../lib/pov.js';
import { accent } from '../../lib/accents.js';
import { useStore } from '../../store.js';
import { PageHead, Panel, Kicker, Confidence, StatusPill } from '../shared/Primitives.jsx';

/**
 * The surface the client drives. Without one of these the whole asset is a slide
 * deck with extra steps.
 *
 * The model call is server-side (server/serve.js → /api/interactive) so no key
 * ever reaches the browser. The response is expected to satisfy the JSON contract
 * declared in the manifest's systemPrompt.
 */
export function Interactive({ view }) {
  const cfg = pov.proof.interactive;
  const [input, setInput] = useState('');
  const {
    interactiveLoading, interactiveResult, interactiveError,
    setInteractiveLoading, setInteractiveResult, setInteractiveError,
    injectScenario, setActiveView,
  } = useStore();

  const run = async (text) => {
    const body = (text ?? input).trim();
    if (!body) return;
    setInteractiveError(null);
    setInteractiveResult(null);
    setInteractiveLoading(true);
    try {
      const res = await fetch('/api/interactive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: body }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `Request failed (${res.status})`);
      const data = await res.json();
      setInteractiveResult(data);
      injectScenario({
        upstreamRecord: data.upstreamRecord ?? null,
        downstreamRecord: data.downstreamRecord ?? null,
        link: data.link ?? null,
      });
    } catch (err) {
      setInteractiveError(err.message);
    } finally {
      setInteractiveLoading(false);
    }
  };

  const useDemo = (d) => {
    setInput(d.input);
    run(d.input);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHead heading={view.heading} sub={view.sub} questions={view.questions} />

      <Panel className="border-inference/25">
        <div className="flex items-start gap-3 mb-4">
          <Sparkles size={16} className="text-inference shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-text">{cfg.heading}</h3>
            <p className="text-[11px] text-text-muted leading-snug mt-0.5">{cfg.prompt}</p>
          </div>
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          placeholder="Describe it in your own words — the way you'd say it to a colleague."
          className="w-full p-3 text-xs bg-surface border border-card-border rounded-lg resize-y focus:outline-none focus:border-inference/40 leading-relaxed"
        />

        <div className="flex items-center justify-between gap-3 mt-3 flex-wrap">
          <p className="text-[10px] text-text-muted">Nothing you type here is stored.</p>
          <button
            onClick={() => run()}
            disabled={interactiveLoading || !input.trim()}
            className="flex items-center gap-2 text-xs font-medium px-4 py-2 rounded-lg bg-inference text-white disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            {interactiveLoading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            {interactiveLoading ? 'Working…' : 'Run it'}
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-card-border">
          <Kicker>Or start from one of these</Kicker>
          <div className="flex flex-wrap gap-2">
            {cfg.demos.map((d) => (
              <button
                key={d.id}
                onClick={() => useDemo(d)}
                disabled={interactiveLoading}
                className="text-[11px] px-2.5 py-1.5 rounded-lg border border-card-border text-text-secondary hover:border-inference/30 hover:text-inference hover:bg-inference/5 transition-colors disabled:opacity-40"
              >
                {d.title}
              </button>
            ))}
          </div>
        </div>
      </Panel>

      {interactiveError && (
        <Panel className="border-danger/25 bg-danger/5">
          <div className="flex items-start gap-2">
            <AlertCircle size={15} className="text-danger shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-danger">That didn't work</p>
              <p className="text-[11px] text-text-secondary mt-0.5">{interactiveError}</p>
            </div>
          </div>
        </Panel>
      )}

      {interactiveResult && <Result data={interactiveResult} onSeeInModel={() => setActiveView(pov.proof.views.find((v) => v.kind === 'records')?.id)} />}
    </div>
  );
}

function Result({ data, onSeeInModel }) {
  const { upstreamRecord, downstreamRecord, link, assessment } = data;

  // A manifest may instruct the model to decline — a request that crosses a stated
  // red line, or an input carrying no process to analyse. Those come back with no
  // records and no link, and must not be dressed as an analysis that found nothing:
  // the assessment carries the reason, and it is the whole answer.
  const declined = !upstreamRecord && !link;

  if (declined) {
    return (
      <div className="space-y-4">
        <Panel className="border-warning/30 bg-warning/5">
          <Kicker>Declined</Kicker>
          <p className="text-xs text-text-secondary leading-relaxed">
            No analysis was produced for this input. The reasoning is below.
          </p>
        </Panel>
        <Assessment assessment={assessment} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {upstreamRecord && <GeneratedRecord record={upstreamRecord} />}
        {downstreamRecord ? (
          <GeneratedRecord record={downstreamRecord} />
        ) : (
          <Panel className="border-dashed">
            <Kicker>Downstream</Kicker>
            <p className="text-xs text-text-secondary leading-relaxed">
              No downstream consequence inferred — on this evidence the issue is contained where it started.
            </p>
          </Panel>
        )}
      </div>

      {link && (
        <Panel className="border-inference/25 bg-inference/5">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Kicker>Inferred link</Kicker>
            <Confidence value={link.confidence} />
            {link.status && <StatusPill status={link.status} />}
            {link.latency && <span className="text-[10px] text-text-muted">{link.latency} latency</span>}
            {link.linkType && <span className="text-[10px] text-text-muted">· {link.linkType}</span>}
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">{link.mechanism}</p>
          {link.correctiveAction && (
            <p className="text-[11px] text-text leading-snug mt-2 pt-2 border-t border-inference/15">
              <span className="font-semibold text-inference">Recommended — </span>{link.correctiveAction}
            </p>
          )}
        </Panel>
      )}

      <Assessment assessment={assessment} />

      <button
        onClick={onSeeInModel}
        className="flex items-center gap-2 text-xs font-medium text-inference hover:underline"
      >
        See it in the model <ArrowRight size={13} />
      </button>
    </div>
  );
}

function Assessment({ assessment }) {
  if (!assessment || typeof assessment !== 'object') return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Object.entries(assessment).map(([k, v]) => (
        <Panel key={k}>
          <Kicker>{k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()).trim()}</Kicker>
          <p className="text-xs text-text-secondary leading-relaxed">{String(v)}</p>
        </Panel>
      ))}
    </div>
  );
}

function GeneratedRecord({ record }) {
  const src = sourceOf(record.sourceId);
  return (
    <Panel className={`${accent(src.accent).border} new-record`}>
      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
        <span className={`w-2 h-2 rounded-full ${accent(src.accent).dot}`} />
        <span className={`text-[9px] uppercase tracking-wider font-bold ${accent(src.accent).text}`}>{src.name}</span>
        <span className="font-mono text-[10px] text-text-muted">{record.id}</span>
      </div>
      <p className="text-xs font-semibold text-text leading-snug">{record.title}</p>
      <p className="text-[11px] text-text-secondary leading-relaxed mt-2">{record.narrative}</p>
      {record.fields && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-3 pt-3 border-t border-card-border">
          {Object.entries(record.fields).slice(0, 8).map(([k, v]) => (
            <div key={k}>
              <p className="text-[9px] text-text-muted uppercase tracking-wider font-mono">{k}</p>
              <p className="text-[10px] text-text font-mono truncate" title={String(v)}>{String(v)}</p>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
