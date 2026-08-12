/**
 * Act IV — The Reality Check.
 *
 * This act carries more weight here than in most POVs, because the objection is
 * not "will it work" but "will our CISO ever allow it". Everything below is
 * written to be read by a security reviewer as readily as by a COO.
 *
 * One constraint governs the whole act: Acts I and II committed to a derived,
 * pseudonymised, read-only view that never leaves the security tenancy, on hourly
 * batch, with no live query path. Every deployment option honours that. An option
 * that moved the data outside the boundary would be easier to sell and would
 * dismantle the argument that got us this far.
 *
 * @type {import('../../schema/types.js').ActReality}
 */
import { sources } from './domain.js';

export default {
  dataRequired: {
    sources,

    readiness: [
      {
        id: 'retention',
        question: 'Do you retain endpoint, identity and SaaS telemetry for at least six months?',
        weight: 5,
        ifNo: 'Twelve months is where the arc becomes visible and month-end patterns repeat enough to be trusted. Under three months you can still build the twin, but you lose the ability to show that a divergence is systematic rather than a bad week — which is the finding that changes behaviour.',
      },
      {
        id: 'derived-view',
        question: 'Can your security team produce a scheduled derived view over the telemetry lake without granting a live query path?',
        weight: 5,
        ifNo: 'This is the whole architecture. If the only route to the data is an interactive query seat in the SOC platform, stop and solve that first — a live path is the thing the CISO is right to refuse, and asking for it collapses the trade this asset is built on.',
      },
      {
        id: 'process-model',
        question: 'Does a documented process model exist in a machine-readable form, with activity and control references?',
        weight: 4,
        ifNo: 'Without it there is nothing to compare observation against, and the output degrades from "documented and observed disagree here" to "here is what we observed", which is far less useful and much harder to act on. A partial model covering the in-scope processes is enough to start.',
      },
      {
        id: 'erp-read',
        question: 'Can you provide read-only access to the ERP and ITSM records for the in-scope processes?',
        weight: 4,
        ifNo: 'Standard CDS views and the ServiceNow Table API are usually the least contentious access in the whole programme. If this is blocked, it is generally a signal about the sponsorship rather than about the data.',
      },
      {
        id: 'owner',
        question: 'Is there a single named person accountable for both the process question and the security relationship?',
        weight: 5,
        ifNo: 'Find them before anything else. This capability sits precisely on the seam between two functions, and a question owned by neither does not get asked. In practice this is now usually whoever owns the AI or agentic deployment agenda — the first role in years with a legitimate mandate spanning both.',
      },
      {
        id: 'works-council',
        question: 'Have employee representatives or the works council been consulted, where your jurisdictions require it?',
        weight: 5,
        ifNo: 'Consult before any data moves, not after a pilot has produced something impressive. In several European jurisdictions this body holds a statutory veto, and arriving with a working system is read as a fait accompli — which converts a manageable conversation into a permanent no.',
      },
      {
        id: 'model-egress',
        question: 'Can the semantic layer call an external language model, or must inference stay inside your perimeter?',
        weight: 3,
        ifNo: 'Not a blocker — the third deployment option runs the model inside the tenancy. It costs you accuracy on the signal that carries a quarter of the weight, and it adds model-ops capability you have to keep. Know which you are choosing.',
      },
    ],

    hardPart:
      'Not the access, and not the inference. It is what happens the first time the twin contradicts something your organisation has already signed. A control attested as effective, a rationalisation saving already booked, a process certified as automated — the first genuinely valuable finding will implicate a named function, and it will arrive before anyone has agreed who gets told, in what order, and whether it is reportable. Every version of this that has failed, failed there rather than in the data. It is why the roadmap in Act V puts a disclosure protocol before the first finding rather than after it, and why the first gate is about governance rather than accuracy.',
  },

  security: {
    posture:
      'The design assumption is that the security team is right to be protective, so the architecture is built to make "yes" cheap for them rather than to argue them out of "no". Nothing is added to the security estate: no agent, no collector, no new telemetry, no live query path into the SOC platform. What exists is a scheduled derived view, pseudonymised at the boundary, read-only, running on hourly batch inside the tenancy the data already lives in. The twin has no route back to any production system and is not on the incident response path. In exchange the security function gets an output it cannot currently produce — evidence of which controls operate in practice, and a dependency map of what its processes actually run on.',
    standards: ['ISO/IEC 27001:2022', 'DORA (Reg. EU 2022/2554)', 'NIS2 (Dir. EU 2022/2555)', 'GDPR Art. 6(1)(f), Art. 35'],
    controls: [
      {
        id: 'CT-01',
        name: 'No live query path',
        status: 'LIVE',
        standard: 'ISO 27001 A.8.3',
        detail: 'Scheduled derived views only, on hourly batch. There is no interactive session against the SOC platform and no credential that could establish one, which removes the objection the security team is most entitled to raise.',
      },
      {
        id: 'CT-02',
        name: 'Pseudonymisation at the boundary',
        status: 'LIVE',
        standard: 'GDPR Art. 32(1)(a)',
        detail: 'Principals are replaced with stable role-level tokens as the derived view is built, before anything is read. The mapping table stays in the security tenancy and is never exported, so re-identification is not available to the analysis at all.',
      },
      {
        id: 'CT-03',
        name: 'Minimum cohort suppression',
        status: 'LIVE',
        standard: 'GDPR Art. 5(1)(c)',
        detail: 'Any observation resolving to fewer than five principals is suppressed rather than shown. This is what structurally prevents a population finding from becoming an individual one, and it is enforced in the view definition rather than in the presentation layer.',
      },
      {
        id: 'CT-04',
        name: 'No write path to any system',
        status: 'LIVE',
        standard: 'ISO 27001 A.8.4',
        detail: 'Read-only across both planes. The twin proposes; a human acts inside the client\'s own change process. Nothing it produces can alter a record, a configuration or an entitlement.',
      },
      {
        id: 'CT-05',
        name: 'Reconstructable inference trail',
        status: 'LIVE',
        standard: 'DORA Art. 8',
        detail: 'Every asserted link retains its constituent signals, their individual scores and the ensemble score. A finding can be reconstructed and argued with rather than merely trusted, which is what makes it usable as assurance evidence.',
      },
      {
        id: 'CT-06',
        name: 'Prompt-injection containment on free text',
        status: 'LIVE',
        standard: 'ISO 27001 A.8.28',
        detail: 'Telemetry free text is attacker-influenceable — file names, mail subjects and command lines can all be chosen by someone hostile. All of it is delimited as data before reaching the model and cannot alter the analysis instructions.',
      },
      {
        id: 'CT-07',
        name: 'Disclosure protocol for adverse findings',
        status: 'PLANNED',
        standard: 'ISO 27001 A.5.5',
        detail: 'An agreed route for a finding that contradicts a signed attestation, naming who is told in what order and what becomes reportable. Planned deliberately: it is agreed with the client in phase one rather than presented as ours, because it is a governance decision and not a product feature.',
      },
      {
        id: 'CT-08',
        name: 'Irreversible pseudonymisation at rest',
        status: 'PLANNED',
        standard: 'GDPR Art. 25',
        detail: 'Current design keeps the mapping table in the security tenancy so that a security investigation can re-identify where it is lawful to do so. Moving to a one-way function removes that capability entirely and is the stronger position — the trade is that the security team loses an ability they may want back.',
      },
      {
        id: 'CT-09',
        name: 'Independent privacy review',
        status: 'PLANNED',
        standard: 'GDPR Art. 35',
        detail: 'DPIA completed by the client\'s own DPO rather than by us, before the first extract. Not yet performed, and it should gate the programme rather than accompany it.',
      },
    ],
  },

  // Every option keeps the data inside the security tenancy. They differ on who
  // operates the thing and where the model runs — which is the honest axis, because
  // the architecture is not negotiable without breaking the argument.
  deployment: [
    {
      name: 'SOC-operated, findings out',
      summary:
        'Your security team runs the derived view and the analysis on a scheduled cadence. Only aggregate findings leave, as a reviewed report. Nobody outside the SOC touches the data or the tooling.',
      timeToLive: '4 weeks',
      effort: 'LOW — a few days of SOC engineering, no new access model, no new environment',
      pros: [
        'Lowest governance barrier by a wide margin — no new access decision has to be made',
        'The CISO retains complete control and can stop it unilaterally at any point',
        'Fastest route to a first finding, and the easiest option to say yes to',
      ],
      cons: [
        'Every follow-up question becomes a ticket to the busiest team in the organisation, so iteration is slow and the interesting second-order questions tend not to get asked',
        'The transformation team never sees the working, which makes the findings harder to trust and much harder to build on',
        'Throughput is bounded by SOC capacity, which is the scarcest resource in the building',
      ],
      bestWhen: 'You want evidence that this works before making any structural commitment, or the security relationship is not yet strong enough to support a shared environment.',
    },
    {
      name: 'Joint workspace in the security tenancy',
      summary:
        'An analytics workspace inside the security boundary, owned by security, with role-separated access for the process team. Both sides work on the same pseudonymised views; nothing is extracted.',
      timeToLive: '8 weeks',
      effort: 'MEDIUM — an access model, a named data owner, and a workspace to stand up and govern',
      pros: [
        'Iteration without extraction — the process team asks its own questions without data crossing a boundary',
        'Both functions read the same evidence, which is what stops findings being relitigated as opinions',
        'Access is logged and reviewable, so the CISO can evidence exactly who saw what',
      ],
      cons: [
        'Security acquires a hosting and access-governance obligation it did not ask for and is not funded for',
        'Needs a genuine role-separation design, not a shared login, and that takes longer than people expect',
        'Creates a standing environment that somebody has to own after the pilot ends, or it becomes shadow IT of exactly the kind this asset finds',
      ],
      bestWhen: 'This is the default recommendation. Choose it wherever the security relationship can carry it and the programme is expected to run beyond a single pilot.',
    },
    {
      name: 'Fully self-contained, model included',
      summary:
        'Everything inside the perimeter including the language model. No external inference call at any point, so no data of any kind traverses a third party.',
      timeToLive: '14 weeks',
      effort: 'HIGH — GPU capacity, model operations capability, and a longer accuracy calibration cycle',
      pros: [
        'Removes the third-party model from the compliance conversation entirely',
        'Viable in environments — defence, critical national infrastructure, some public sector — where the other options are simply not permitted',
        'The privacy conversation becomes markedly easier when nothing leaves under any circumstances',
      ],
      cons: [
        'Semantic similarity carries a quarter of the inference weight and is the signal that degrades most with a smaller self-hosted model, so coverage falls and the review queue grows',
        'You need model-ops capability you may not have, and you have to keep it for as long as the twin runs',
        'Longest path to the first finding by some margin, which makes it the hardest option to sustain political support through',
      ],
      bestWhen: 'External model calls are ruled out by regulation, contract or classification, and you have the platform capability to carry the difference.',
    },
  ],

  straightAnswers: [
    {
      tag: 'Legal',
      question: 'Is this employee monitoring?',
      answer:
        'No, and the design makes it structurally difficult to become. Principals are pseudonymised before analysis, any observation resolving to fewer than five people is suppressed in the view definition, and no individual-level output exists anywhere in the system. Productivity, presence and performance are refused outright — the analysis layer declines those requests rather than merely omitting the feature.',
      caveat:
        'Structural difficulty is not impossibility, and you should not accept a claim that it is. Someone with access to the underlying telemetry could do individual-level analysis today, entirely without us; that capability already exists in your SOC. What we can honestly say is that this system does not add it, does not use it, and would have to be rebuilt to provide it.',
    },
    {
      tag: 'Legal',
      question: 'What happens if the works council says no?',
      answer:
        'Then it does not happen in that jurisdiction, and we say so at the start rather than looking for a route around it. In several European jurisdictions the council holds a statutory veto over systems capable of monitoring performance, and that is the correct place for the decision to sit.',
      caveat:
        'A no in one jurisdiction does not have to end the programme, but running it only where consultation succeeded produces a twin with a geographic hole in it — and the missing region is often the one with the most interesting cross-border process. Scope that honestly rather than presenting partial coverage as complete.',
    },
    {
      tag: 'Organisational',
      question: 'Why would our CISO ever agree to this?',
      answer:
        'Because it is not an extraction request. Nothing is added to the security estate, no live query path is opened, and the data never leaves their tenancy — while they get back two things they cannot currently produce: evidence of which controls operate in practice rather than on paper, and a dependency map of what business processes actually run on, which is exactly what DORA and NIS2 ask them for.',
      caveat:
        'They may still say no, and it may still be the right call for them. If the security function is mid-incident, mid-audit or mid-reorganisation, the answer should be no for now — and a programme that starts by overriding a reasoned security objection will be resented for its entire life.',
    },
    {
      tag: 'Technical',
      question: 'How accurate is the semantic layer, honestly?',
      answer:
        'It varies by process type and we report it that way rather than as a single number. Transactional work with strong object references — procurement, finance, service management — attributes well, because business identifiers leak into file names and subjects far more than anyone expects. Advisory and creative work attributes poorly, because reading documents and sending mail looks the same everywhere.',
      caveat:
        'That variance is structural, not a tuning problem, and it will not improve much with effort. If your highest-value question is about knowledge work rather than transactional operations, this method is the wrong instrument and you should hear that now rather than in month four.',
    },
    {
      tag: 'Technical',
      question: 'What if we are not a Microsoft estate?',
      answer:
        'The approach is not specific to Defender and Entra — it needs process, identity, file and SaaS telemetry with retention, which CrowdStrike, SentinelOne, Okta and the major SIEM platforms all provide. The field names in this proof are Microsoft because that is the most common estate, not because anything depends on it.',
      caveat:
        'Mixed estates cost real effort. Each additional platform is its own schema mapping and its own derived view, and the join quality across two vendors\' event models is worse than within one. Budget for that rather than assuming portability is free.',
    },
    {
      tag: 'Technical',
      question: 'Does this interfere with the SOC or with incident response?',
      answer:
        'No. It reads a scheduled derived view, raises no alerts, has no route into any case management system, and is not on the incident response path. If it stopped running tomorrow the security function would not notice operationally.',
      caveat:
        'It does create a second consumer of the telemetry lake, and heavy scheduled views cost compute the SOC is paying for. Agree the query budget up front — this is a small technical point that becomes a political one when someone gets a cloud bill they did not expect.',
    },
    {
      tag: 'Commercial',
      question: 'Why not just buy process mining?',
      answer:
        'If your process lives inside one ERP and you have clean event logs, buy process mining — it will do that better than this will, and we would tell you so. This is for the work that spans systems and leaves them: the approval that happened in a mailbox, the automation that is only partial, the application that was retired on paper. Those are invisible to a tool that reads the system of record, because they are defined by not being in it.',
      caveat:
        'The two are complements and the honest sequencing question is which to do first. If you have never mined your core ERP, do that — it is cheaper, more mature and more certain. Come back to this when the answer is "the mining looked fine and we still get surprised".',
    },
    {
      tag: 'Commercial',
      question: 'What does it actually cost to run once the pilot is over?',
      answer:
        'The infrastructure is marginal, because the collection and retention already exist and are already funded. The real costs are the scheduled query compute against the lake and roughly half a day a week of combined analyst time to work the review queue and validate findings.',
      caveat:
        'That half-day is not optional and does not shrink with scale. A twin nobody reviews degrades into a dashboard of unvalidated assertions within two quarters, and an unvalidated assertion that reaches an auditor is worse than having built nothing.',
    },
    {
      tag: 'Assurance',
      question: 'What do we do when it contradicts a control we have already attested?',
      answer:
        'That is the expected outcome, not the edge case — it is what the method is for. The finding is evidence that the control was tested against the wrong population, which is usually a scoping defect rather than a control failure or anyone\'s misconduct.',
      caveat:
        'Whether it becomes reportable is a decision for your audit and legal functions, not for us, and the answer differs by regime and by materiality. Agree the disclosure route before the first finding exists. Discovering that you have no protocol at the moment you need one is how a genuinely useful programme gets shut down by its own results.',
    },
  ],

  limitations: [
    {
      item: 'Unmanaged devices are invisible',
      why: 'Telemetry exists only where an agent runs. Anything done on a personal phone, an unenrolled laptop or a contractor machine outside your control leaves no trace at all.',
      mitigation: 'Never read absence of telemetry as absence of work. Coverage is reported per process precisely so that a suspiciously clean process reads as a gap to investigate rather than a pass.',
    },
    {
      item: 'It is weakest on knowledge work',
      why: 'Semantic inference depends on free text carrying business meaning. Advisory, creative and analytical work generates telemetry that looks nearly identical across departments.',
      mitigation: 'Scope to transactional and cross-system operations, where it is strong. Report coverage by process rather than as an estate average, so the weakness is visible instead of diluted.',
    },
    {
      item: 'It is not real time and will not be',
      why: 'Hourly batch is a deliberate architectural choice. A live query path into the security platform is a risk that an operating-model question does not justify.',
      mitigation: 'None, and none is wanted. If your question genuinely needs sub-hour latency it is a security question, and it belongs with the SOC tooling that already answers it.',
    },
    {
      item: 'It does not prove causation',
      why: 'A link is an inference from object references, identity correlation, semantics and timing. It is a well-evidenced hypothesis about what a sequence of events represents.',
      mitigation: 'Every finding retains its constituent signals and scores so the owner of that process can confirm or reject it on the specifics. Findings are proposed to humans, never asserted to systems.',
    },
    {
      item: 'Retention sets an absolute horizon',
      why: 'The twin can only observe as far back as your telemetry retention allows. Beyond that, history is simply gone.',
      mitigation: 'Establish the horizon in week one and state it on every trend. A process observed across three close cycles supports a much weaker claim than one observed across fourteen, and the difference must be visible.',
    },
    {
      item: 'It cannot see intent',
      why: 'Telemetry records what happened, not why. A workaround and a deliberate circumvention produce identical event sequences.',
      mitigation: 'Findings are framed as process conditions rather than conduct, and the model is instructed accordingly. Where intent matters, that is an investigation your own functions run — with different governance, different rights and different people.',
    },
  ],

  modules: [
    {
      id: 'process-twin',
      title: 'Observed process twin',
      shortTitle: 'Process twin',
      value: 9,
      ease: 6,
      weeksToLive: 8,
      category: 'Core',
      isCurrent: true,
      problem: 'No reliable model exists of how the enterprise actually runs, and every AI business case now depends on one.',
      solution: 'Reconstruct observed process from telemetry that already exists, and compare it against the documented model.',
    },
    {
      id: 'control-population',
      title: 'Control population testing',
      shortTitle: 'Control testing',
      value: 9,
      ease: 7,
      weeksToLive: 10,
      category: 'Assurance',
      problem: 'Controls are attested against the population that has records, which structurally excludes the paths that matter.',
      solution: 'Test each control against the observed population, and report where the sampling frame and reality diverge.',
    },
    {
      id: 'agent-readiness',
      title: 'Agent readiness scoring',
      shortTitle: 'Agent ready',
      value: 8,
      ease: 5,
      weeksToLive: 14,
      category: 'AI',
      problem: 'Steps are delegated to agents on the strength of the documented process, then meet the exception path in production.',
      solution: 'Score each candidate step on observed variance, exception rate and how often it leaves the system of record.',
    },
    {
      id: 'resilience-map',
      title: 'Resilience dependency map',
      shortTitle: 'Dependencies',
      value: 8,
      ease: 6,
      weeksToLive: 12,
      category: 'Regulatory',
      problem: 'DORA Art. 8 asks for the dependencies of critical functions; the CMDB describes the plan rather than the estate.',
      solution: 'Derive the dependency map from what processes are observed to actually use, credentials and hosts included.',
    },
    {
      id: 'rationalisation-assurance',
      title: 'Rationalisation assurance',
      shortTitle: 'Rationalise',
      value: 6,
      ease: 8,
      weeksToLive: 5,
      category: 'Cost',
      problem: 'Decommissioning savings are booked on a CMDB status change rather than on evidence the application stopped being used.',
      solution: 'Test each retired application against sign-in telemetry and report the cohort where the saving was not realised.',
    },
    {
      id: 'key-person',
      title: 'Key-person risk register',
      shortTitle: 'Key person',
      value: 7,
      ease: 7,
      weeksToLive: 9,
      category: 'Resilience',
      problem: 'Processes depending on one person, one laptop or one inherited workbook are discovered when that person leaves.',
      solution: 'Surface single-operator and single-asset dependencies from observed execution, at role level rather than by name.',
    },
  ],
};
