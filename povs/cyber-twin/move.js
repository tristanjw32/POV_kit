/**
 * Act V — The Move.
 *
 * Two things constrain this act more than usual.
 *
 * The value model is built from the five divergence archetypes in domain.js rather
 * than invented, and it deliberately reports in two currencies. The proof found
 * unrealised savings and undocumented hours; it also found a control tested against
 * the wrong population and an ungoverned credential on the settlement path. Only
 * the first two convert honestly to money, and pretending otherwise would undo the
 * credibility the reality check just bought.
 *
 * The success criteria cannot use divergence count. The trend in domain.js rises
 * through week five as coverage improves and only then falls — that is the
 * instrument coming into focus, and it is the honest shape. A criterion that reads
 * "reduce divergences" would make week five look like failure and would argue
 * against the asset's own evidence. Coverage, precision and closure are used
 * instead.
 *
 * @type {import('../../schema/types.js').ActMove}
 */
export default {
  valueModel: {
    inputs: [
      {
        id: 'processesInScope',
        label: 'Cross-system processes in scope',
        value: 12,
        unit: 'processes',
        min: 3,
        max: 60,
        basis: 'Processes that span two or more systems and matter enough to have a named owner. Twelve is a realistic first-year scope, not a ceiling.',
      },
      {
        id: 'divergenceRate',
        label: 'Share with a material divergence',
        value: 45,
        unit: '%',
        min: 10,
        max: 80,
        basis: 'A third to a half is what we see in cross-system flows. If you believe yours is lower, use your number — and note that believing it is low is itself the condition this instrument exists to test.',
      },
      {
        id: 'undocumentedHours',
        label: 'Undocumented annual hours per diverging process',
        value: 300,
        unit: 'hours',
        min: 50,
        max: 1000,
        basis: 'Modelled on the close archetype: roughly 26 hours per cycle across 12 cycles, absorbed by one person and recorded nowhere.',
      },
      {
        id: 'blendedRate',
        label: 'Blended hourly cost',
        value: 95,
        unit: '$/hour',
        min: 40,
        max: 250,
        basis: 'Loaded cost across the operational and technical staff carrying the workarounds. Use your own finance figure.',
      },
      {
        id: 'retiredAppsCohort',
        label: 'Applications in your last rationalisation cohort',
        value: 40,
        unit: 'apps',
        min: 5,
        max: 200,
        basis: 'Whatever the last programme reported as decommissioned. Your CMDB will give you this in a minute.',
      },
      {
        id: 'unrealisedRate',
        label: 'Share retired on paper but still in use',
        value: 15,
        unit: '%',
        min: 0,
        max: 50,
        basis: 'The one honestly uncertain input here. We have never tested a cohort and found zero, and this is the cheapest thing in the whole programme to check — a week of sign-in telemetry against the CMDB settles it.',
      },
      {
        id: 'meanClaimedSaving',
        label: 'Mean claimed saving per retired application',
        value: 85000,
        unit: '$',
        min: 10000,
        max: 500000,
        basis: 'Licence plus support, as booked by the rationalisation programme. The archetype in the proof carried $340K; most carry far less.',
      },
    ],

    outputs: [
      {
        label: 'Processes with a material divergence',
        unit: 'processes',
        compute: (i) => i.processesInScope * (i.divergenceRate / 100),
        note: 'Where documented and observed disagree enough to change a decision. Everything else follows from this, so argue with it first.',
      },
      {
        label: 'Undocumented effort located',
        unit: 'hours',
        compute: (i) => i.processesInScope * (i.divergenceRate / 100) * i.undocumentedHours,
        note: 'Annual hours currently absorbed by people to make documented processes work. Locating it is not the same as recovering it — most of it is load-bearing until something is fixed.',
      },
      {
        label: 'Annual cost of that effort',
        unit: '$',
        compute: (i) => i.processesInScope * (i.divergenceRate / 100) * i.undocumentedHours * i.blendedRate,
        note: 'Capacity, not savings. Nothing here assumes anyone leaves, and presenting it as headcount reduction is how a programme like this loses the operational goodwill it needs.',
      },
      {
        label: 'Unrealised savings surfaced',
        unit: '$',
        compute: (i) => i.retiredAppsCohort * (i.unrealisedRate / 100) * i.meanClaimedSaving,
        note: 'Savings already booked against applications that were never actually switched off. This is the one number that is recoverable rather than merely visible — and only if the remaining migration gets funded.',
      },
    ],

    assumptions: [
      'Nothing in this model is a saving until somebody acts on a finding. The twin locates; your change process fixes. A finding that nobody works is worth nothing at all.',
      'Undocumented hours are capacity, not headcount. Much of that effort is load-bearing and cannot be removed until the underlying gap is closed.',
      'Unrealised rationalisation savings are recoverable only where the outstanding migration is funded. Where it is not, the finding converts a phantom saving into an honest cost line — valuable, but it reduces reported savings rather than increasing them.',
      'The modelled $480K exposure from the bank-change archetype is deliberately excluded from every output above. It is a single-event loss estimate, not an expected annual value, and including it would inflate the case with the least defensible number in the proof.',
      'Nothing here counts avoided regulatory finding, avoided incident, or the value of a better AI deployment scope. All three are real and none survives contact with a CFO.',
      'Coverage is assumed at pilot level, around 70-85% of managed estate activity. Unmanaged devices are outside every figure above.',
      'Semantic accuracy is assumed at transactional-process levels. If your scope skews to advisory or knowledge work, reduce the divergence rate you enter rather than trusting our default.',
      'Model inference and query compute are excluded as immaterial at this scope — low thousands per year. Validate that if you scope beyond about thirty processes.',
      'The half-day a week of analyst review time is a real recurring cost and is not netted off any figure above.',
      'Every figure assumes the telemetry retention horizon supports the observation window. A process observed over three cycles supports a much weaker claim than one observed over fourteen.',
    ],
  },

  roadmap: [
    {
      name: 'Agree the terms before touching anything',
      weeks: 'Weeks 1-3',
      outcome:
        'DPIA completed by your DPO, works council consultation concluded where required, disclosure protocol agreed with audit and legal, and the derived view specified and signed off by the security team. No data has been read.',
      gate:
        'Does the DPIA conclude yes, has consultation concluded, and is there an agreed route for a finding that contradicts a signed attestation? Any no here stops the programme, and that is the cheapest possible place to stop.',
    },
    {
      name: 'Prove it reproduces what you already know',
      weeks: 'Weeks 4-7',
      outcome:
        'The derived view is built and running on hourly batch. The twin is run blind against three processes you understand well, and the results compared against what you know to be true.',
      gate:
        'Does it reproduce your own reality without being told it? If it cannot describe a process whose truth you already hold, stop — that is a clean and inexpensive no, and it arrives before anyone has committed to an operating model.',
    },
    {
      name: 'Widen, and close the first findings',
      weeks: 'Weeks 8-14',
      outcome:
        'Coverage extended to the full in-scope set, a working review queue, and the first divergences closed through your own change process rather than through a recommendation deck.',
      gate:
        'Is coverage rising, is the review queue being worked weekly, and has at least one finding been closed and verified in telemetry? Expect the divergence count to rise during this phase — that is the instrument improving, and treating it as deterioration is the most common way this programme is misread.',
    },
    {
      name: 'Hand it over',
      weeks: 'Weeks 15-20',
      outcome:
        'Owned and operated by your people, running unattended, with the disclosure protocol exercised at least once in anger and the retention schedule enforced by the system rather than a calendar reminder.',
      gate:
        'Has the owning team run it for two consecutive weeks without us? If not, the handover is not real, and extending is cheaper than a transfer that fails six weeks after we leave.',
    },
  ],

  successCriteria: [
    {
      metric: 'Blind reproduction of known process reality',
      target: '8 of 10 processes correctly described without being told the answer',
      measuredBy: 'Process owners score the twin\'s description against what they know, on a list you select and we do not see in advance',
      by: 'Week 7',
    },
    {
      metric: 'Process coverage',
      target: '70% of observed activity attributable to a known process',
      measuredBy: 'Reported per process rather than as an estate average, so weak areas stay visible instead of being diluted',
      by: 'Week 14',
    },
    {
      metric: 'Precision on asserted divergences',
      target: 'At least 85% confirmed as real by the owner of that process',
      measuredBy: 'Weekly sample of 15 asserted divergences, reviewed by the named process owner, recorded by your team not ours',
      by: 'Week 14',
    },
    {
      metric: 'Divergences closed and verified',
      target: 'At least 5 closed through your own change process and confirmed in telemetry',
      measuredBy: 'Change records citing a twin finding as origin, with a confirmatory observation after implementation',
      by: 'Week 20',
    },
    {
      metric: 'Review queue worked',
      target: 'Under 20 unreviewed items at any weekly checkpoint',
      measuredBy: 'Queue depth at the weekly review, recorded by the seam owner',
      by: 'Week 14',
    },
    {
      metric: 'Privacy commitments held',
      target: 'Zero individual-level outputs, zero cohort-suppression breaches, zero red-line exceptions',
      measuredBy: 'Independent check by your DPO against the view definitions, not against our assurances',
      by: 'Continuous, reported at every gate',
    },
    {
      metric: 'Independent operation',
      target: 'Two consecutive weeks with no involvement from us',
      measuredBy: 'Your team runs the weekly review and the pipeline unattended',
      by: 'Week 20',
    },
  ],

  nextSteps: [
    {
      seq: 1,
      action: 'Name the person accountable for both the process question and the security relationship. One name, agreed by the COO and the CISO.',
      owner: 'client',
      when: 'Within 1 week',
      artefact: 'A name, in an email from both.',
    },
    {
      seq: 2,
      action: 'Confirm with your security team that a scheduled derived view is producible over the existing lake without a live query path, and establish the retention horizon.',
      owner: 'joint',
      when: 'Within 2 weeks',
      artefact: 'A one-page feasibility note signed by the SOC engineering lead, stating the retention horizon in months.',
    },
    {
      seq: 3,
      action: 'Initiate the DPIA with your DPO and open works council consultation in the jurisdictions that require it, with the red lines attached as written commitments.',
      owner: 'client',
      when: 'Within 2 weeks',
      artefact: 'DPIA reference number and a dated consultation record.',
    },
    {
      seq: 4,
      action: 'Choose three cross-system processes you believe you understand, and write down what you believe is true. Keep it to yourselves.',
      owner: 'client',
      when: 'Within 2 weeks',
      artefact: 'Three sealed one-page process descriptions, held by you until the blind run is complete.',
    },
    {
      seq: 5,
      action: 'Agree the disclosure protocol with audit and legal: who is told about a finding that contradicts a signed attestation, in what order, and what becomes reportable.',
      owner: 'joint',
      when: 'Within 3 weeks',
      artefact: 'A one-page protocol signed by the Head of Internal Audit and the General Counsel.',
    },
    {
      seq: 6,
      action: 'Specify the derived view — tables, fields, pseudonymisation, cohort suppression — and have the security team review and approve it before anything is built.',
      owner: 'us',
      when: 'Week 3',
      artefact: 'A derived-view specification, approved in writing by the CISO or their delegate.',
    },
  ],

  operatingModel: {
    dayTwo:
      'The seam owner named in step one — in practice usually whoever holds the AI or agentic deployment mandate, because it is the only role with a legitimate claim on both the process question and the security relationship. They chair a weekly review of new divergences and disputed findings, own the precision number, and hold the disclosure protocol. The SOC keeps ownership of the derived view and the veto over it; that separation is the point rather than an inefficiency.',
    team: [
      { role: 'Seam owner (transformation / AI lead)', fte: 0.2 },
      { role: 'SOC engineer, derived view maintenance', fte: 0.1 },
      { role: 'Process owners, review rota across in-scope processes', fte: 0.15 },
      { role: 'Internal audit liaison', fte: 0.05 },
    ],
    runCost:
      'Query compute against the existing lake plus model inference — low thousands of dollars a year at this scope, because the collection and retention are already funded. The binding cost is roughly half a day a week of combined human review, which does not shrink as scope grows.',
    handover:
      'Runbook, the derived-view specification, the signal weights and threshold with the reasoning behind each, the disclosure protocol, and two weeks of your team running it unattended before we step away. If the second week needs us, the handover has not happened and we extend rather than declare it done.',
  },

  ask:
    'A three-week governance phase, then a time-boxed read of a derived view over three processes you already understand — specified by us, built and operated by your own security team inside your own tenancy, with nothing leaving it. If the twin cannot reproduce a reality you already hold, we stop there.',
};
