/**
 * The domain model — the reusable spine of the proof.
 *
 * Four objects carry almost any POV of the form "there is signal on both sides of
 * a seam and nobody is connecting it":
 *
 *   Source   a system of record, described in its own vocabulary
 *   Record   one observation from it, with a free-text human narrative
 *   Link     an INFERENCE joining two records across the seam, with a confidence
 *            and a plain-language mechanism. This is the invented object. It is
 *            the product.
 *   Cluster  a root-cause grouping that turns N incidents into one story
 *
 * Two things separate a proof that lands from one that doesn't:
 *
 *   Native vocabulary. Use the source system's real field names and real table
 *   names. The people who live in that system recognise it instantly, and that
 *   recognition is most of your credibility.
 *
 *   A narrative arc. trend[] is not filler. Run a deliberate story across the
 *   periods — typically deterioration, then stabilisation, then improvement —
 *   and make every metric move consistently with it. A snapshot proves you can
 *   draw a chart; an arc proves you understand the operation.
 *
 * Include confirmatory links: high-status, zero-impact links that show a fix
 * worked. Representing "resolved" as evidence rather than a status flag is what
 * makes the model feel alive.
 */

/** @type {import('../../schema/types.js').Source[]} */
export const sources = [
  // { id: 'upstream', name: '', org: '', system: '', extraction: '', refresh: '',
  //   objects: [], accent: 'upstream', notes: '' },
];

/** @type {import('../../schema/types.js').Record[]} */
export const records = [
  // {
  //   id: '', sourceId: 'upstream', entityId: '',   // entityId is the join key
  //   ts: '2026-01-06', type: '', priority: 2, actor: '',
  //   title: '',
  //   narrative: '',        // write like a real person under time pressure
  //   fields: {},           // native field names
  //   provenance: 'SYNTHETIC',
  // },
];

/** @type {import('../../schema/types.js').Link[]} */
export const links = [
  // {
  //   id: '', clusterId: '', fromRecord: '', toRecord: '',
  //   confidence: 0.94, mechanism: '', linkType: '', latency: '5 days',
  //   impact: { cost: 0, hours: 0, note: '' },
  //   status: 'VERIFIED', correctiveAction: '',
  // },
];

/** @type {import('../../schema/types.js').Cluster[]} */
export const clusters = [
  // {
  //   id: '', title: '', rootCause: '',
  //   upstreamRecords: [], downstreamRecords: [], linkCount: 0,
  //   status: 'IN_PROGRESS', totals: { cost: 0, hours: 0 },
  //   affectedEntities: [], timeline: '', resolution: '',
  // },
];

/** @type {import('../../schema/types.js').TrendPoint[]} */
export const trend = [
  // { period: 'W01', label: 'Jan 5', periodStart: '2026-01-05', metrics: { } },
];

export default { sources, records, links, clusters, trend };
