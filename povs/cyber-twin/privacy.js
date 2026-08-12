/**
 * The privacy module.
 *
 * Act I argued that this looks like employee monitoring, and that looking like it
 * is enough to end the programme. That makes this section load-bearing rather than
 * supporting: it is Act One of the conversation with a works council, and it is
 * the section a European client will read first.
 *
 * Everything here has already been promised in Acts I and II — pseudonymisation at
 * ingest, role-level aggregation, minimum cohort sizes, no individual-level output,
 * productivity and presence and performance as explicit red lines. This file is
 * where those commitments are made specific enough to be checked, and where the
 * distinction that matters is drawn: some of them are architecture, and some of
 * them are only a promise. Saying which is which is the point.
 *
 * @type {import('../../schema/types.js').PrivacyModule}
 */
export default {
  posture:
    'The uncomfortable truth first: the capability to analyse individual behaviour from this telemetry already exists in your organisation. It is in your SOC, it is used lawfully for investigations, and nothing here creates it. What this programme does is read the same data for a different purpose, and the entire privacy design is aimed at one objective — making it structurally hard for a process question to become a question about a person. Pseudonymisation happens as the derived view is built, before any analysis runs. Cohorts below five principals are suppressed in the view definition rather than in the presentation layer. No individual-level output exists anywhere in the system. That is a genuinely stronger position than a policy commitment, and it is still not the same as impossibility, which is why the red lines below are contractual as well as technical.',

  lawfulBasis:
    'Legitimate interest under GDPR Art. 6(1)(f). The interest is establishing how business processes actually operate, in order to manage operational risk, evidence controls and scope automation safely — a purpose the balancing test supports, provided the processing goes no further than that purpose requires. Two features carry the balancing test: the data is already lawfully collected and retained for security purposes, so no new collection and no new intrusion is created; and the output is aggregate by construction, so the processing does not produce a view of any individual. A DPIA under Art. 35 is unambiguously required — the source material is behavioural data about identifiable people, and the fact that the output is aggregate does not exempt the processing that produces it. It should be completed by the client\'s own DPO before the first derived view is built, and it should be capable of concluding no. Note also that purpose limitation cuts both ways here: telemetry collected for security cannot simply be repurposed on the basis that it is already there, which is exactly why the balancing test and the consultation come first rather than after a successful pilot.',

  regimes: [
    {
      name: 'GDPR (EU/UK)',
      applies:
        'Endpoint, identity and SaaS telemetry is behavioural data about identifiable employees and contractors. It remains personal data at the point of processing even where the output is aggregate.',
      treatment:
        'Legitimate interest with a documented balancing test, DPIA before first extract, pseudonymisation at the boundary, cohort suppression, purpose limitation recorded in the processing agreement, and deletion of derived views at programme end.',
    },
    {
      name: 'Works councils and employee representation',
      applies:
        'Germany (BetrVG §87(1)(6)), the Netherlands, France and comparable regimes. Any system technically capable of monitoring performance or conduct triggers consultation, regardless of stated intent or actual use.',
      treatment:
        'Consult before any derived view is built. Bring the red lines as contractual commitments and the cohort suppression as a demonstrable control. Expect and accept a jurisdictional no — and scope the twin honestly around the resulting gap rather than presenting partial coverage as complete.',
    },
    {
      name: 'DORA and NIS2',
      applies:
        'Both regimes require identification of ICT-supported business functions and their dependencies. This programme produces exactly that evidence.',
      treatment:
        'Framed as a compliance benefit rather than a privacy cost, and it is a genuine one. It does not weaken the privacy analysis: a regulatory obligation to know your dependencies is not a lawful basis for processing personal data however you like.',
    },
    {
      name: 'Model provider terms',
      applies:
        'Telemetry free text — file names, folder paths, command lines, mail subjects — is sent for semantic inference in the first two deployment options. It routinely contains personal data despite pseudonymisation of principals.',
      treatment:
        'Zero-retention arrangement with no training use, and entity redaction applied to free text before inference. Where a client position rules out external inference entirely, the self-contained deployment option is the only compliant answer and its accuracy cost should be stated plainly.',
    },
  ],

  safeguards: [
    {
      technique: 'Pseudonymisation at the boundary',
      appliedTo: 'Every principal identifier — AccountUpn, UserPrincipalName, AccountName, ERNAM, sys_created_by',
      effect:
        'Replaced with a stable role-level token as the derived view is built, before any analysis runs. The mapping table never leaves the security tenancy and is not available to the analysis layer, so re-identification is not something the twin can do.',
    },
    {
      technique: 'Minimum cohort suppression',
      appliedTo: 'Every aggregation and every finding',
      effect:
        'Observations resolving to fewer than five principals are suppressed. Enforced in the view definition, not the presentation layer, so it cannot be undone by changing a filter or exporting the underlying table. This is the single control that prevents a population finding from becoming an individual one.',
    },
    {
      technique: 'Entity redaction before inference',
      appliedTo: 'Free text passed to the semantic layer',
      effect:
        'Names, addresses, account numbers and contact details are stripped before any model call. Business object references and process semantics survive redaction; personal identifiers do not.',
    },
    {
      technique: 'Refusal built into the analysis layer',
      appliedTo: 'The semantic layer itself',
      effect:
        'The system prompt instructs the model to refuse requests for individual productivity, presence or performance and to explain the red line rather than comply. A prohibition the product enforces is worth considerably more in a works council meeting than one a contract asserts.',
    },
    {
      technique: 'Role-level aggregation by default',
      appliedTo: 'All reporting',
      effect:
        'Findings are expressed as "the procurement approver role" or "23 users in quality", never as a person. The twin has no concept of an individual as a unit of analysis, which is a schema property rather than a reporting convention.',
    },
    {
      technique: 'Purpose-limited retention of derived views',
      appliedTo: 'Everything the programme produces',
      effect:
        'Derived views are deleted at programme end; the underlying telemetry is untouched and continues under its existing security retention. Currently a scheduled manual step, which is why the corresponding control is labelled PLANNED rather than LIVE.',
    },
  ],

  stakeholders: [
    {
      group: 'Works council and employee representatives',
      concern:
        'A system that reads what every employee does is one configuration change away from grading them — and they have been promised otherwise before, by people who meant it at the time.',
      response:
        'Consult before anything is built, not after a pilot. Show cohort suppression as a control they can have tested independently, show that the analysis layer refuses individual-level requests, and put the red lines in the contract. Then concede the honest point: this reduces the risk substantially and does not eliminate it, because the underlying capability already exists in the SOC and always did.',
    },
    {
      group: 'Data protection officer',
      concern:
        'Repurposing security telemetry for an operational question, under legitimate interest rather than consent, with a third-party model in the processing chain.',
      response:
        'DPIA before the first derived view, completed by them and capable of concluding no. Balancing test documented against the specific purpose. Pseudonymisation at the boundary rather than at presentation, so the mitigation applies to the processing and not merely to the output.',
    },
    {
      group: 'Chief information security officer',
      concern:
        'A second consumer of the crown-jewel telemetry, a new access path to govern, and accountability if the derived view leaks what the raw data would have.',
      response:
        'No new collection, no live query path, no write path, nothing added to the security estate — and a genuine return in control evidence and dependency mapping. They keep the ability to stop it unilaterally, and the architecture is designed so that exercising it costs them nothing.',
    },
    {
      group: 'Employees whose work is observed',
      concern:
        'Not being told. The reputational damage from this being discovered rather than announced is far greater than anything the programme yields.',
      response:
        'Proactive communication before the first derived view, stating the purpose, the red lines and the aggregation, in language that does not require a lawyer. If the programme cannot survive being described plainly to the people in it, that is a finding about the programme.',
    },
    {
      group: 'Internal audit',
      concern:
        'Findings that contradict signed attestations, arriving with no agreed route for handling them and no view on whether they are reportable.',
      response:
        'Agree the disclosure protocol in phase one, before any finding exists. Audit should be in the room from the start — they are the natural consumer of control-population evidence, and their early involvement converts an awkward discovery into a planned one.',
    },
  ],

  redLines: [
    'No individual-level output will be produced, in any deployment, at any price. Not productivity, not presence, not performance, not activity volume, not comparison between named people.',
    'No finding will identify an individual as the cause of a divergence. Processes and roles are the units of analysis; where a process depends on one person, that is reported as a key-person risk against the role.',
    'Nothing produced here will be used in a disciplinary, performance or redundancy process. If it is, we will say so and withdraw.',
    'No cohort below five principals will be reported, and the suppression is enforced in the view definition rather than by reporting convention.',
    'Telemetry will not be used to train or fine-tune any model, ours or a provider\'s.',
    'No derived view will be built before the DPIA is complete and, where required, works council consultation has concluded.',
    'The twin will never write to a production system, raise a security alert, or sit on the incident response path.',
    'We will not accept a scope that begins with a named individual or team as its subject, however it is framed.',
  ],
};
