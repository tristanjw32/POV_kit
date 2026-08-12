/**
 * EXAMPLE POV — the domain model.
 *
 * The seam here is the one between the team that ships software and the team that
 * answers for it. Engineering knows what changed. Support knows what broke. The
 * two facts are recorded hours apart, in different systems, and nobody joins them.
 *
 * Read this file as a worked demonstration of the four objects:
 *
 *   Source   two systems, described in their own vocabulary
 *   Record   observations from each, each carrying a free-text human narrative
 *   Link     the INFERENCE across the seam, with a confidence and a mechanism
 *   Cluster  the root-cause grouping that turns N tickets into one story
 *
 * Note three things that are deliberate, because they are the things that make a
 * proof land and the things most likely to be dropped when copying:
 *
 *   1. Native field names. `customfield_10042`, `satisfaction_rating`,
 *      `workflow_run_id` — these are real names from Jira, Zendesk and GitHub
 *      Actions. The people who live in those systems recognise them instantly,
 *      and that recognition is most of your credibility.
 *
 *   2. The arc in trend[]. Ten weeks of deterioration, stabilisation, then
 *      improvement. Every metric moves consistently with that story. A snapshot
 *      proves you can draw a chart; an arc proves you understand the operation.
 *
 *   3. A confirmatory link (LNK-006). Zero impact, VERIFIED status — it shows a
 *      fix working. Representing "resolved" as evidence rather than a status flag
 *      is what makes the model feel alive rather than a list of complaints.
 */

/** @type {import('../../schema/types.js').Source[]} */
export const sources = [
  {
    id: 'release',
    name: 'Release Register',
    org: 'Engineering',
    system: 'Jira Software 10.3 + GitHub Actions',
    extraction: 'REST API v3, read-only PAT scoped to two projects',
    refresh: 'Hourly',
    objects: ['jira.issue', 'jira.changelog', 'gha.workflow_run', 'deploy.event'],
    accent: 'upstream',
    notes:
      'Deploy events carry the component and the commit range. The Jira issue carries the intent — what the change was meant to do — which is what makes the mechanism explainable rather than merely correlated.',
  },
  {
    id: 'support',
    name: 'Customer Ticket Desk',
    org: 'Customer Operations',
    system: 'Zendesk Suite Enterprise',
    extraction: 'Incremental Export API, cursor-based, 15-minute window',
    refresh: '15 minutes',
    objects: ['tickets', 'ticket_comments', 'satisfaction_ratings', 'organizations'],
    accent: 'downstream',
    notes:
      'The ticket subject is written by the customer and the first comment is written by the agent. The agent comment is the higher-signal field and the one nobody analyses, because it is unstructured and long.',
  },
];

/**
 * entityId is the join key — here, the deployed component. Both sides see it, but
 * only one side records it as a field. Support tickets carry it implicitly, in
 * prose, which is exactly why this seam has stayed unbridged.
 *
 * @type {import('../../schema/types.js').Record[]}
 */
export const records = [
  // ── Upstream: what engineering shipped ──────────────────────────────────────
  {
    id: 'REL-2291',
    sourceId: 'release',
    entityId: 'svc-billing',
    ts: '2026-02-03',
    type: 'Deploy',
    priority: 2,
    actor: 'platform-billing',
    title: 'Proration engine rewrite, behind a flag',
    narrative:
      'Replaced the old proration calculator with the new one. Behind billing_proration_v2, off for everyone. Kept the legacy path in place so we can compare outputs for a couple of weeks before we flip anything. Ran the backfill comparison over January invoices, 4 mismatches out of 61k, all rounding on annual plans. Called it good.',
    fields: {
      issue_key: 'BILL-1187',
      workflow_run_id: '9948213004',
      component: 'svc-billing',
      commit_range: 'a3f19c2..7d40b81',
      feature_flag: 'billing_proration_v2',
      flag_state: 'disabled',
      customfield_10042: 'Low — flagged off',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'REL-2304',
    sourceId: 'release',
    entityId: 'svc-import',
    ts: '2026-02-10',
    type: 'Deploy',
    priority: 2,
    actor: 'platform-data',
    title: 'Bulk CSV importer moved to a streaming parser',
    narrative:
      'Swapped the in-memory CSV parse for a streaming one so we stop OOMing on big files. Side effect nobody flagged in review: the old 50MB guard lived in the code path we deleted, so there is now no explicit limit. The stream just stops when the worker hits its memory ceiling. No error is raised because nothing throws — the job ends and reports the rows it managed.',
    fields: {
      issue_key: 'DATA-877',
      workflow_run_id: '9971550218',
      component: 'svc-import',
      commit_range: '7d40b81..c92aa04',
      feature_flag: '—',
      flag_state: 'n/a',
      customfield_10042: 'Low — internal refactor',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'REL-2318',
    sourceId: 'release',
    entityId: 'svc-auth',
    ts: '2026-02-17',
    type: 'Deploy',
    priority: 2,
    actor: 'platform-identity',
    title: 'Session store migrated to the Redis cluster',
    narrative:
      'Moved sessions off the single node onto the cluster. Config was copied from the cache profile, which carries a 30-minute TTL — sessions were on 12 hours. Nobody caught it because the staging soak ran for 20 minutes. Everything looked fine.',
    fields: {
      issue_key: 'IDN-410',
      workflow_run_id: '9990411762',
      component: 'svc-auth',
      commit_range: 'c92aa04..1b8e330',
      feature_flag: '—',
      flag_state: 'n/a',
      customfield_10042: 'Medium — infrastructure',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'REL-2327',
    sourceId: 'release',
    entityId: 'svc-billing',
    ts: '2026-02-24',
    type: 'Config change',
    priority: 1,
    actor: 'platform-billing',
    title: 'billing_proration_v2 enabled for all tenants',
    narrative:
      'Flipped the flag to 100% after two clean weeks at 10%. The 10% cohort was self-serve monthly accounts, which almost never change plan mid-cycle, so the sample never exercised the path that actually differs. That only became obvious afterwards.',
    fields: {
      issue_key: 'BILL-1204',
      workflow_run_id: '10014882901',
      component: 'svc-billing',
      commit_range: '—',
      feature_flag: 'billing_proration_v2',
      flag_state: 'enabled — 100%',
      customfield_10042: 'Low — flag flip, no code',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'REL-2341',
    sourceId: 'release',
    entityId: 'svc-import',
    ts: '2026-03-24',
    type: 'Deploy',
    priority: 1,
    actor: 'platform-data',
    title: 'Importer: reinstate the size guard and fail loudly',
    narrative:
      'Put the 50MB limit back and made the failure explicit — the job now aborts with a message naming the file, the row it stopped on and the limit it hit. Also emits a metric so we see it without a customer telling us. This is the fix for the silent-truncation cluster.',
    fields: {
      issue_key: 'DATA-903',
      workflow_run_id: '10102773455',
      component: 'svc-import',
      commit_range: '1b8e330..5fc7d12',
      feature_flag: '—',
      flag_state: 'n/a',
      customfield_10042: 'High — customer-facing fix',
    },
    provenance: 'SYNTHETIC',
  },

  // ── Downstream: what customers reported ─────────────────────────────────────
  {
    id: 'ZD-88412',
    sourceId: 'support',
    entityId: 'svc-billing',
    ts: '2026-02-26',
    type: 'Ticket',
    priority: 1,
    actor: 'a.okonkwo',
    title: 'Invoice total changed after a mid-cycle upgrade',
    narrative:
      'Customer upgraded from Team to Business on the 25th and was charged the full Business month on top of the Team month they had already paid. Expected a prorated difference. I checked three other accounts that upgraded this week and two of them look wrong the same way. Escalating — this is money, and the customer has already disputed the charge with their card issuer.',
    fields: {
      ticket_id: '88412',
      via_channel: 'email',
      organization: 'Northwind Trading',
      priority: 'urgent',
      satisfaction_rating: 'bad',
      tags: 'billing, proration, disputed',
      first_reply_time_min: 41,
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'ZD-88507',
    sourceId: 'support',
    entityId: 'svc-billing',
    ts: '2026-02-27',
    type: 'Ticket',
    priority: 1,
    actor: 'r.delacruz',
    title: 'No credit note after downgrading',
    narrative:
      'Downgraded on the 26th, expected a credit for the unused portion, got nothing. Finance at the customer end is asking for a corrected invoice before month close, which is Friday. I cannot see anything wrong in the account configuration so I am assuming this is the same thing as 88412 — same week, same area, opposite direction.',
    fields: {
      ticket_id: '88507',
      via_channel: 'web',
      organization: 'Halcyon Media',
      priority: 'high',
      satisfaction_rating: 'bad',
      tags: 'billing, proration, credit-note',
      first_reply_time_min: 63,
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'ZD-88633',
    sourceId: 'support',
    entityId: 'svc-import',
    ts: '2026-03-02',
    type: 'Ticket',
    priority: 2,
    actor: 'j.mbeki',
    title: 'Import stops around 40% and just sits there',
    narrative:
      'Customer uploads their weekly product feed, roughly 120MB. The progress bar reaches about 40% and stops. No error, no email, and the job shows as complete in their history. They only noticed because their storefront was missing about 60% of the catalogue on Monday morning. They have been re-uploading in smaller chunks as a workaround, which takes an hour of someone\'s time every week.',
    fields: {
      ticket_id: '88633',
      via_channel: 'web',
      organization: 'Verdant Supply Co',
      priority: 'high',
      satisfaction_rating: 'bad',
      tags: 'import, csv, silent-failure',
      first_reply_time_min: 88,
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'ZD-88690',
    sourceId: 'support',
    entityId: 'svc-import',
    ts: '2026-03-05',
    type: 'Ticket',
    priority: 2,
    actor: 'j.mbeki',
    title: 'Large import reports success but rows are missing',
    narrative:
      'Same shape as 88633 but a different customer, so I am logging it separately. 80MB file, job reports success, about 30k rows short. I do not have a way to tell them what the limit is because as far as I can find we do not document one. Engineering told me last year the cap was 50MB but the product page does not say that anywhere and the app does not complain.',
    fields: {
      ticket_id: '88690',
      via_channel: 'email',
      organization: 'Pike & Rowe',
      priority: 'high',
      satisfaction_rating: 'bad',
      tags: 'import, csv, silent-failure, docs',
      first_reply_time_min: 52,
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'ZD-88721',
    sourceId: 'support',
    entityId: 'svc-auth',
    ts: '2026-03-09',
    type: 'Ticket',
    priority: 2,
    actor: 'l.fenwick',
    title: 'Signed out every half hour since last week',
    narrative:
      'Several people at the same customer are being signed out repeatedly through the day and losing work in long forms. Started around the 18th of February by their account. Nothing changed on their side — no SSO change, no policy change, they checked. Three of their team have stopped using the product in the afternoon because re-authenticating mid-task is not worth it.',
    fields: {
      ticket_id: '88721',
      via_channel: 'chat',
      organization: 'Cormorant Labs',
      priority: 'normal',
      satisfaction_rating: 'bad',
      tags: 'auth, session, timeout',
      first_reply_time_min: 24,
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'ZD-88914',
    sourceId: 'support',
    entityId: 'svc-import',
    ts: '2026-03-30',
    type: 'Ticket',
    priority: 3,
    actor: 'j.mbeki',
    title: 'Import refused a large file and said why',
    narrative:
      'Customer hit the size limit on a 92MB upload and got a clear message naming the limit and the row it stopped on. They wrote in to ask how to split the file rather than to report a fault, which is the first time this has arrived as a question instead of an escalation. Answered in one reply. Logging it because it is the same underlying condition as 88633 and 88690, handled properly.',
    fields: {
      ticket_id: '88914',
      via_channel: 'web',
      organization: 'Verdant Supply Co',
      priority: 'low',
      satisfaction_rating: 'good',
      tags: 'import, csv, expected-behaviour',
      first_reply_time_min: 19,
    },
    provenance: 'SYNTHETIC',
  },
];

/**
 * Links are inferences, not records. Each one states a mechanism in plain language —
 * that sentence is the product. A confidence without a mechanism is a number nobody
 * can act on or argue with.
 *
 * @type {import('../../schema/types.js').Link[]}
 */
export const links = [
  {
    id: 'LNK-001',
    clusterId: 'CL-01',
    fromRecord: 'REL-2327',
    toRecord: 'ZD-88412',
    confidence: 0.93,
    mechanism:
      'The proration rewrite was validated against a 10% cohort of self-serve monthly accounts, which almost never change plan mid-cycle. Enabling it for everyone exposed the upgrade path to accounts that do. The new calculator bills the full new-plan period without crediting the unused old-plan days.',
    linkType: 'Flag exposure',
    latency: '2 days',
    impact: { cost: 84000, hours: 62, note: 'Disputed charges plus manual re-invoicing across 37 affected accounts' },
    status: 'VERIFIED',
    correctiveAction:
      'Credit the 37 affected accounts before month close, then require any flag flip above 25% to name the customer behaviour the cohort does not cover.',
  },
  {
    id: 'LNK-002',
    clusterId: 'CL-01',
    fromRecord: 'REL-2327',
    toRecord: 'ZD-88507',
    confidence: 0.88,
    mechanism:
      'Same calculator, opposite direction. A downgrade should raise a credit for the unused portion of the old plan; the new path computes the credit against the new plan price and rounds a small negative to zero, so no credit note is issued at all.',
    linkType: 'Flag exposure',
    latency: '3 days',
    impact: { cost: 31000, hours: 24, note: 'Missing credit notes on 14 downgrades, one blocking a customer month-end close' },
    status: 'VERIFIED',
    correctiveAction: 'Issue the 14 outstanding credit notes and add a regression test for the downgrade path specifically.',
  },
  {
    id: 'LNK-003',
    clusterId: 'CL-02',
    fromRecord: 'REL-2304',
    toRecord: 'ZD-88633',
    confidence: 0.91,
    mechanism:
      'The streaming parser replaced the code path that held the 50MB guard, so no limit is enforced and nothing throws. The worker stops when it exhausts memory and the job reports the rows it completed as a success. The customer sees a finished import that is silently short.',
    linkType: 'Silent failure',
    latency: '20 days',
    impact: { cost: 46000, hours: 108, note: 'Catalogue gaps at 9 customers; support re-running imports by hand' },
    status: 'VERIFIED',
    correctiveAction: 'Reinstate an explicit limit and fail loudly with the file, the row and the limit named.',
  },
  {
    id: 'LNK-004',
    clusterId: 'CL-02',
    fromRecord: 'REL-2304',
    toRecord: 'ZD-88690',
    confidence: 0.86,
    mechanism:
      'Second instance of the same defect at a different customer and a smaller file, which places the effective ceiling below the documented one and makes it dependent on worker memory pressure rather than file size alone.',
    linkType: 'Silent failure',
    latency: '23 days',
    impact: { cost: 18000, hours: 41, note: 'Rework plus a documentation gap the agent could not answer from' },
    status: 'VERIFIED',
    correctiveAction: 'Publish the limit in the product documentation as well as enforcing it in the code.',
  },
  {
    id: 'LNK-005',
    clusterId: 'CL-03',
    fromRecord: 'REL-2318',
    toRecord: 'ZD-88721',
    confidence: 0.79,
    mechanism:
      'The session store inherited the cache profile TTL of 30 minutes in place of the 12 hours sessions were configured for. Users are signed out on expiry rather than on inactivity, which is why it presents as a fixed interval rather than an idle timeout.',
    linkType: 'Config drift',
    latency: '20 days',
    impact: { cost: 12000, hours: 33, note: 'Lost work and reduced afternoon usage at 6 accounts' },
    status: 'IN_PROGRESS',
    correctiveAction: 'Set the session TTL explicitly rather than inheriting it, and assert it in the deploy smoke test.',
  },
  {
    // Confirmatory. Zero impact, VERIFIED — evidence that a fix worked. Every POV
    // needs at least one of these or the model reads as a list of problems.
    id: 'LNK-006',
    clusterId: 'CL-02',
    fromRecord: 'REL-2341',
    toRecord: 'ZD-88914',
    confidence: 0.72,
    mechanism:
      'The reinstated guard converts the failure from silent truncation into an explicit refusal. The same underlying condition now arrives as a question about splitting a file rather than as an escalation about missing data, and resolves in one reply.',
    linkType: 'Fix confirmed',
    latency: '6 days',
    impact: { cost: 0, hours: 0, note: 'Confirmatory — the same condition, handled correctly' },
    status: 'VERIFIED',
    correctiveAction: 'None. Close the cluster and keep the emitted metric as the standing detector.',
  },
];

/** @type {import('../../schema/types.js').Cluster[]} */
export const clusters = [
  {
    id: 'CL-01',
    title: 'Proration rewrite mis-bills mid-cycle plan changes',
    rootCause:
      'A staged rollout whose cohort did not contain the behaviour the change affected. Two clean weeks at 10% measured accounts that never change plan mid-cycle, so the flag flip to 100% was the first real test of the path that differs.',
    upstreamRecords: ['REL-2291', 'REL-2327'],
    downstreamRecords: ['ZD-88412', 'ZD-88507'],
    linkCount: 2,
    status: 'VERIFIED',
    totals: { cost: 115000, hours: 86 },
    affectedEntities: ['svc-billing'],
    timeline: 'Rewrite 3 Feb · flag to 100% on 24 Feb · first ticket 26 Feb · attributed 12 Mar',
    resolution:
      'All 51 affected accounts credited or re-invoiced. Rollout policy now requires the cohort to be justified against the behaviour the change touches, not against headcount.',
  },
  {
    id: 'CL-02',
    title: 'Importer truncates large files without reporting failure',
    rootCause:
      'A size guard removed as a side effect of a refactor, in a code path deleted for unrelated reasons. Because nothing threw, every downstream signal — job status, metrics, the customer-facing history — reported success.',
    upstreamRecords: ['REL-2304', 'REL-2341'],
    downstreamRecords: ['ZD-88633', 'ZD-88690', 'ZD-88914'],
    linkCount: 3,
    status: 'CLOSED',
    totals: { cost: 64000, hours: 149 },
    affectedEntities: ['svc-import'],
    timeline: 'Refactor 10 Feb · first ticket 2 Mar · attributed 18 Mar · fixed 24 Mar · confirmed 30 Mar',
    resolution:
      'Guard reinstated with an explicit failure message and a metric. The confirmatory ticket on 30 Mar shows the same condition arriving as a question rather than an escalation.',
  },
  {
    id: 'CL-03',
    title: 'Session TTL inherited from the cache profile',
    rootCause:
      'Configuration copied between two stores with different purposes, validated by a staging soak shorter than the TTL being tested. A 20-minute soak cannot observe a 30-minute expiry.',
    upstreamRecords: ['REL-2318'],
    downstreamRecords: ['ZD-88721'],
    linkCount: 1,
    status: 'IN_PROGRESS',
    totals: { cost: 12000, hours: 33 },
    affectedEntities: ['svc-auth'],
    timeline: 'Migration 17 Feb · first ticket 9 Mar · attributed 21 Mar · fix in flight',
    resolution:
      'TTL to be set explicitly and asserted in the deploy smoke test. Open until the assertion is merged and one full session lifetime has passed without recurrence.',
  },
];

/**
 * The arc. Ten weeks: deterioration to W04, stabilisation to W07, improvement to W10.
 * Every metric moves with the story — attribution time falls as the seam closes,
 * escaped tickets fall behind it, and first-contact resolution recovers last,
 * because agents can only answer confidently once attribution is quick.
 *
 * @type {import('../../schema/types.js').TrendPoint[]}
 */
export const trend = [
  { period: 'W01', label: 'Jan 26', periodStart: '2026-01-26', metrics: { escapedTickets: 12, attributionDays: 9.2, supportCost: 41000, firstContactFix: 0.68 } },
  { period: 'W02', label: 'Feb 2',  periodStart: '2026-02-02', metrics: { escapedTickets: 15, attributionDays: 10.1, supportCost: 48000, firstContactFix: 0.66 } },
  { period: 'W03', label: 'Feb 9',  periodStart: '2026-02-09', metrics: { escapedTickets: 22, attributionDays: 12.4, supportCost: 67000, firstContactFix: 0.61 } },
  { period: 'W04', label: 'Feb 16', periodStart: '2026-02-16', metrics: { escapedTickets: 31, attributionDays: 14.6, supportCost: 89000, firstContactFix: 0.54 } },
  { period: 'W05', label: 'Feb 23', periodStart: '2026-02-23', metrics: { escapedTickets: 29, attributionDays: 13.8, supportCost: 84000, firstContactFix: 0.56 } },
  { period: 'W06', label: 'Mar 2',  periodStart: '2026-03-02', metrics: { escapedTickets: 27, attributionDays: 11.2, supportCost: 76000, firstContactFix: 0.59 } },
  { period: 'W07', label: 'Mar 9',  periodStart: '2026-03-09', metrics: { escapedTickets: 24, attributionDays: 8.4,  supportCost: 68000, firstContactFix: 0.63 } },
  { period: 'W08', label: 'Mar 16', periodStart: '2026-03-16', metrics: { escapedTickets: 18, attributionDays: 5.1,  supportCost: 52000, firstContactFix: 0.71 } },
  { period: 'W09', label: 'Mar 23', periodStart: '2026-03-23', metrics: { escapedTickets: 13, attributionDays: 3.2,  supportCost: 39000, firstContactFix: 0.78 } },
  { period: 'W10', label: 'Mar 30', periodStart: '2026-03-30', metrics: { escapedTickets: 9,  attributionDays: 2.1,  supportCost: 31000, firstContactFix: 0.83 } },
];

export default { sources, records, links, clusters, trend };
