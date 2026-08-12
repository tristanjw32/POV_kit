import { create } from 'zustand';
import { pov } from './lib/pov.js';

/**
 * Global state. The domain model is seeded from the manifest and is mutable at
 * runtime so the interactive surface can inject the client's own scenario into it.
 */
export const useStore = create((set, get) => ({
  records: [...pov.domain.records],
  links: [...pov.domain.links],
  clusters: [...pov.domain.clusters],
  trend: [...pov.domain.trend],

  activeView: 'tension',
  readingPath: null,
  selectedRecord: null,
  selectedCluster: null,

  interactiveLoading: false,
  interactiveResult: null,
  interactiveError: null,
  newRecordIds: new Set(),

  // Readiness self-assessment — the client's own answers, kept client-side only.
  readinessAnswers: {},

  // Value model overrides — the client argues with the defaults here.
  valueInputs: Object.fromEntries((pov.move.valueModel.inputs ?? []).map((i) => [i.id, i.value])),

  setActiveView: (v) => set({ activeView: v, selectedRecord: null, selectedCluster: null }),
  setReadingPath: (p) => set({ readingPath: p }),
  setSelectedRecord: (r) => set({ selectedRecord: r }),
  setSelectedCluster: (c) => set({ selectedCluster: c }),

  setReadiness: (id, value) => set((s) => ({ readinessAnswers: { ...s.readinessAnswers, [id]: value } })),
  setValueInput: (id, value) => set((s) => ({ valueInputs: { ...s.valueInputs, [id]: value } })),
  resetValueInputs: () =>
    set({ valueInputs: Object.fromEntries((pov.move.valueModel.inputs ?? []).map((i) => [i.id, i.value])) }),

  setInteractiveLoading: (v) => set({ interactiveLoading: v }),
  setInteractiveResult: (v) => set({ interactiveResult: v }),
  setInteractiveError: (v) => set({ interactiveError: v }),

  /** Inject a generated scenario into the live model, highlighted for 6 seconds. */
  injectScenario: ({ upstreamRecord, downstreamRecord, link }) => {
    const ids = new Set();
    set((s) => {
      const next = {};
      if (upstreamRecord) { next.records = [upstreamRecord, ...s.records]; ids.add(upstreamRecord.id); }
      if (downstreamRecord) {
        next.records = [downstreamRecord, ...(next.records ?? s.records)];
        ids.add(downstreamRecord.id);
      }
      if (link) next.links = [link, ...s.links];
      next.newRecordIds = ids;
      return next;
    });
    setTimeout(() => set({ newRecordIds: new Set() }), 6000);
  },

  // ── Derived ───────────────────────────────────────────────────────────────
  linksForRecord: (id) => get().links.filter((l) => l.fromRecord === id || l.toRecord === id),
  clusterForRecord: (id) =>
    get().clusters.find((c) => c.upstreamRecords.includes(id) || c.downstreamRecords.includes(id)),
  recordById: (id) => get().records.find((r) => r.id === id),
  counterpartOf: (id) => {
    const link = get().links.find((l) => l.fromRecord === id || l.toRecord === id);
    if (!link) return null;
    return get().recordById(link.fromRecord === id ? link.toRecord : link.fromRecord) ?? null;
  },

  /** Latest period vs the one before — the KPI row reads from here. */
  currentStats: () => {
    const t = get().trend;
    const now = t[t.length - 1]?.metrics ?? {};
    const prev = t[t.length - 2]?.metrics ?? {};
    return Object.fromEntries(
      Object.keys(now).map((k) => [k, { value: now[k], delta: now[k] - (prev[k] ?? now[k]) }])
    );
  },

  readinessScore: () => {
    const qs = pov.reality.dataRequired.readiness ?? [];
    const answers = get().readinessAnswers;
    const answered = qs.filter((q) => answers[q.id] !== undefined);
    if (!answered.length) return null;
    const max = qs.reduce((s, q) => s + q.weight, 0);
    const got = qs.reduce((s, q) => s + q.weight * ({ yes: 1, partly: 0.5, no: 0 }[answers[q.id]] ?? 0), 0);
    return { score: Math.round((got / max) * 100), answered: answered.length, total: qs.length };
  },
}));
