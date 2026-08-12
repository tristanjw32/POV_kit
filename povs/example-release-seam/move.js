/**
 * EXAMPLE POV — Act V, the Move.
 *
 * Everything before this is why. This is what happens on Monday. Note that the
 * value model is deliberately modest: a defensible small number survives a CFO's
 * scrutiny, and an indefensible large one ends the conversation in the second
 * meeting rather than the first.
 *
 * @type {import('../../schema/types.js').ActMove}
 */
export default {
  valueModel: {
    inputs: [
      {
        id: 'ticketsPerWeek',
        label: 'Support tickets per week',
        value: 420,
        unit: 'tickets',
        min: 50,
        max: 2000,
        basis: 'Your desk knows this number exactly — replace ours with it.',
      },
      {
        id: 'changeRelatedPct',
        label: 'Share traceable to a release',
        value: 18,
        unit: '%',
        min: 5,
        max: 50,
        basis: 'Typical range is 12-25%. If you have never measured it, that uncertainty is itself part of the case.',
      },
      {
        id: 'hoursPerTicket',
        label: 'Handling hours per change-related ticket',
        value: 2.5,
        unit: 'hours',
        min: 0.5,
        max: 8,
        basis: 'Agent time plus engineering time, across the whole life of the ticket rather than first response.',
      },
      {
        id: 'reductionPct',
        label: 'Handling time removed by fast attribution',
        value: 35,
        unit: '%',
        min: 10,
        max: 60,
        basis: 'The saving is in the search, not the fix. The fix takes exactly as long as it always did.',
      },
      {
        id: 'blendedRate',
        label: 'Blended hourly cost',
        value: 68,
        unit: '$/hour',
        min: 30,
        max: 150,
        basis: 'Loaded cost across support and engineering time. Use your own finance figure.',
      },
      {
        id: 'exposureDaysNow',
        label: 'Days from first ticket to attribution today',
        value: 11,
        unit: 'days',
        min: 1,
        max: 30,
        basis: 'Measure it on your last three incidents before accepting our default — it is usually worse than people remember.',
      },
    ],

    outputs: [
      {
        label: 'Change-related tickets per quarter',
        unit: 'tickets',
        compute: (i) => i.ticketsPerWeek * 13 * (i.changeRelatedPct / 100),
        note: 'The population in scope. Everything else follows from this number, so argue with it first.',
      },
      {
        label: 'Support hours recovered per quarter',
        unit: 'hours',
        compute: (i) => i.ticketsPerWeek * 13 * (i.changeRelatedPct / 100) * i.hoursPerTicket * (i.reductionPct / 100),
        note: 'Time no longer spent working out which change caused what. It is recovered capacity, not a headcount reduction, and it should be presented that way.',
      },
      {
        label: 'Cost recovered per quarter',
        unit: '$',
        compute: (i) =>
          i.ticketsPerWeek * 13 * (i.changeRelatedPct / 100) * i.hoursPerTicket * (i.reductionPct / 100) * i.blendedRate,
        note: 'Deliberately excludes credits, churn and reputational cost. Those are real and larger, and they are also the numbers nobody in the room will accept from us.',
      },
      {
        label: 'Customer exposure removed per incident',
        unit: 'days',
        compute: (i) => Math.max(0, i.exposureDaysNow - 3),
        note: 'Days during which a known-broken change keeps reaching customers. Three days is the post-pilot target, not a floor — the review queue sets the real limit.',
      },
    ],

    assumptions: [
      'Handling time is reduced, not eliminated — the fix takes as long as it always did, and only the search gets shorter.',
      'Recovered hours are capacity, not savings. Nothing here assumes anyone leaves, and the case should not be sold as though it does.',
      'The 35% default is drawn from the share of handling time that is search rather than repair; if your agents escalate immediately, your figure is lower.',
      'No credit, refund, churn or reputational cost is counted anywhere in this model.',
      'Model inference cost is excluded on the basis that it is under $200 a quarter at this volume — check that if your ticket volume is an order of magnitude higher.',
      'The half-day per week of review queue time is a real cost and is not netted off these figures.',
      'Attribution accuracy is assumed to hold at roughly the pilot level. If it drops, the review queue grows and the saving shrinks proportionally.',
      'Both source systems remain in place. A migration of either during the pilot invalidates the historical arc.',
    ],
  },

  roadmap: [
    {
      name: 'Prove it on your data',
      weeks: 'Weeks 1-2',
      outcome:
        'The last two quarters of your releases and tickets run through the model, with attributed links your engineers can inspect for incidents they already know the answer to.',
      gate:
        'Do the links for incidents you already understand match what actually happened? If the model cannot reproduce known history, stop here — that is a clean, cheap no.',
    },
    {
      name: 'Run it forward',
      weeks: 'Weeks 3-8',
      outcome:
        'Live attribution on incoming tickets, a working review queue, and a named owner running a weekly exception review instead of a reconciliation meeting.',
      gate:
        'Is attribution time under three days and is the review queue being worked? An unworked queue at week 8 means the operating model is wrong, and no further build fixes that.',
    },
    {
      name: 'Move it in-house',
      weeks: 'Weeks 9-14',
      outcome:
        'Running in your tenancy, owned by your team, with the retention schedule enforced by the system rather than by a calendar reminder.',
      gate:
        'Has the owning team run it for two weeks without us? If not, the handover is not real and extending the pilot is cheaper than a failed transfer.',
    },
  ],

  successCriteria: [
    {
      metric: 'Time from first ticket to attributed cause',
      target: 'Under 3 days, median, by week 8',
      measuredBy: 'Ticket created_at to link asserted_at, reported weekly by the owning team, not by us',
      by: 'Week 8',
    },
    {
      metric: 'Attribution precision on asserted links',
      target: 'At least 85% confirmed correct on engineer review',
      measuredBy: 'Weekly sample of 20 asserted links, reviewed by the engineer who owns the component',
      by: 'Week 8',
    },
    {
      metric: 'Reproduction of known history',
      target: '8 of 10 incidents you already understand correctly attributed',
      measuredBy: 'Blind run against a list of past incidents you select and we do not see in advance',
      by: 'Week 2',
    },
    {
      metric: 'Review queue worked',
      target: 'Under 15 unreviewed items at any weekly checkpoint',
      measuredBy: 'Queue depth at the Friday review, recorded by the owner',
      by: 'Week 8',
    },
    {
      metric: 'Independent operation',
      target: 'Two consecutive weeks with no involvement from us',
      measuredBy: 'Owning team runs the weekly review and the system unattended',
      by: 'Week 14',
    },
  ],

  nextSteps: [
    {
      seq: 1,
      action: 'Nominate the owner of the seam — one named person, agreed by both the engineering and support directors.',
      owner: 'client',
      when: 'Within 1 week',
      artefact: 'A name in an email from both directors.',
    },
    {
      seq: 2,
      action: 'Pick ten past incidents you already understand, and keep the answers to yourself.',
      owner: 'client',
      when: 'Within 1 week',
      artefact: 'A list of ten ticket references, held by you until after the blind run.',
    },
    {
      seq: 3,
      action: 'Confirm the export path: Jira project keys, Zendesk API tier, and whether comment bodies are actually available.',
      owner: 'joint',
      when: 'Within 2 weeks',
      artefact: 'A one-page data access note, signed off by whoever owns each system.',
    },
    {
      seq: 4,
      action: 'Complete the DPA and, where support staff are in scope, brief the works council with the red lines in hand.',
      owner: 'joint',
      when: 'Within 3 weeks',
      artefact: 'Executed DPA and a dated consultation record.',
    },
    {
      seq: 5,
      action: 'Run the blind reproduction against your ten incidents and review the results together.',
      owner: 'us',
      when: 'Week 2 of the pilot',
      artefact: 'A scored comparison of inferred cause against what actually happened, ten rows.',
    },
  ],

  operatingModel: {
    dayTwo:
      'The named seam owner — in practice usually a product operations or platform lead who already sits between the two functions. They run a weekly exception review of everything below threshold and everything an engineer disputed, and they own the accuracy number.',
    team: [
      { role: 'Seam owner (product ops or platform lead)', fte: 0.15 },
      { role: 'Engineer, component review rota', fte: 0.05 },
      { role: 'Support lead, queue triage', fte: 0.05 },
    ],
    runCost:
      'Under $200 a quarter in model inference at this volume, plus roughly a quarter of a day a week of combined human time. The human time is the real cost and it does not shrink with scale.',
    handover:
      'Runbook, the weights and threshold with the reasoning for each, and two weeks of the owning team running it unattended before we step away. If the second week needs us, the handover has not happened and we extend rather than declare it done.',
  },

  ask:
    'Two read-only tokens and a named owner, for a two-week blind reproduction against ten incidents you already understand. If it cannot reproduce your own history, we stop.',
};
