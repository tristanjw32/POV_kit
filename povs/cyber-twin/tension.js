/** @type {import('../../schema/types.js').ActTension} */
export default {
  headline:
    'You are being asked to produce a reliable model of how the enterprise actually runs — for AI deployment, for target operating model work, for resilience evidence — and the honest answer is that nobody has one. The documented processes describe intent. The ERP records only the part that happened inside the ERP. Meanwhile the most complete behavioural record your organisation has ever produced is being collected every second, retained for years, funded out of the security budget, and read by nobody outside the SOC.',

  evidence: [
    {
      claim:
        'Endpoint and identity platforms record process execution, file access, authentication and SaaS object operations at individual-event granularity. No ERP event log approaches that resolution, and no process-mining extract ever will, because the ERP can only record what happened inside it.',
      source: 'Microsoft Defender XDR advanced hunting schema; Entra ID sign-in and audit log schema',
      provenance: 'PUBLIC',
    },
    {
      claim:
        'Regulated enterprises already retain security telemetry for months to years to satisfy incident-investigation and audit obligations. The collection is built, the retention is funded, and the coverage is close to universal across managed estate.',
      source: 'Retention practice under DORA, NIS2 and sector supervisory expectations',
      provenance: 'PUBLIC',
    },
    {
      claim:
        'Conventional process mining requires a separate event-log extraction per in-scope system. Each additional system is its own integration, which is why scope is usually cut to one or two and why the processes that span systems — the ones that actually break — are the ones that get excluded.',
      source: 'Standard delivery pattern for Celonis-class process mining tooling',
      provenance: 'PUBLIC',
    },
    {
      claim:
        'Across the engagements behind this view, the documented process and the observed process diverge on roughly a third to a half of steps in cross-system flows — and the divergences cluster in exactly the places where controls are attested as effective.',
      source: 'Our engagement experience; not a controlled study',
      provenance: 'MODELLED',
    },
    {
      claim:
        'The telemetry is governed for confidentiality, not for reuse. In most enterprises there is no legal basis, no architectural pathway and no owner for using it to answer a non-security question, so it is never asked one.',
      source: 'Our engagement experience',
      provenance: 'MODELLED',
    },
  ],

  whyNow: {
    trigger:
      'Every AI business case now depends on a process baseline nobody has. You cannot safely delegate a step to an agent without knowing how that step actually runs today, who touches it, and where it leaves the system of record — and the documented model will not tell you, because it describes the version that was designed rather than the version that survived.',
    window:
      'The next twelve to eighteen months, while AI operating-model work is being scoped. After that the budget will have been committed to an instrumentation programme that produces a thinner version of data you were already collecting.',
    consequence:
      'You commission an eighteen-month sensor and event-log programme, pay for it out of transformation budget, and arrive in 2028 with a partial twin of four systems — while the complete one sat in the lake the whole time, ageing out of retention week by week.',
  },

  costOfInaction:
    'Three costs, none of which appears as a line item. You pay twice for a twin you already own, once to security and once to transformation. You make operating-model decisions on a documented process that is materially wrong wherever it matters most — the cross-system, exception-path, month-end work that never made it into the model. And you carry control attestations that are true of the sampled population and false of the real one, which is a finding waiting to be made by somebody less friendly than us.',

  whyItPersists: [
    {
      barrier: 'The data is owned by the team with the strongest incentive to say no',
      why:
        'The SOC is measured on confidentiality and incident response. Sharing telemetry with a transformation programme adds attack surface, adds handling obligations, and adds nothing to their objectives. "No" is the correct answer to the question as it is usually asked.',
      whatsDifferent:
        'Ask a better question. A derived, pseudonymised, read-only view never leaves the security tenancy, and the CISO gets something back that they cannot currently produce: evidence of which controls operate in practice rather than on paper, and a dependency map for resilience reporting. It stops being a one-way extraction request and becomes a shared instrument.',
    },
    {
      barrier: 'It looks like employee monitoring, and looking like it is enough',
      why:
        'One badly-framed slide in front of a works council ends the programme permanently, and in several European jurisdictions the council has a statutory veto. The reputational asymmetry is brutal: nothing you gain justifies being the company that mined its staff.',
      whatsDifferent:
        'The privacy engineering for this is well-trodden — process mining solved it a decade ago with pseudonymisation at ingest, role-level aggregation, minimum cohort sizes and hard red lines on individual-level output. Applying it here is an implementation task, not a research problem. It has to be Act One of the conversation rather than an appendix, which is why it is a full section of this asset.',
    },
    {
      barrier: 'Nobody owns the question',
      why:
        'The CISO has the data and not the question. The COO has the question and no route to the data. The CIO owns the systems and neither. A question with no owner does not get asked, however good it is.',
      whatsDifferent:
        'The AI agenda has created an owner. Whoever is accountable for agentic deployment needs a process baseline, has budget, and has a mandate that legitimately spans both security and operations. For the first time there is a person whose job it is to want this.',
    },
    {
      barrier: 'Telemetry carries no business semantics',
      why:
        'A process-execution event tells you that EXCEL.EXE spawned CSCRIPT.EXE. It does not tell you that this was intercompany reconciliation. Bridging that gap meant hand-mapping event patterns to business activities, which was infeasible at any useful scale, so the idea died here every time it was raised.',
      whatsDifferent:
        'This is the genuinely new capability, and it is the reason the idea works now and did not in 2021. Language models read the free text that telemetry is full of and everyone ignored — file names, folder paths, command lines, application names, mailbox subjects, ticket text — and propose business semantics across millions of events. The bridge that had to be hand-built can now be inferred and scored.',
    },
  ],
};
