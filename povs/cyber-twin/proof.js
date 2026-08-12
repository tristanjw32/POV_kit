const SYSTEM_PROMPT = `You are a process-intelligence system that reconstructs how a business process ACTUALLY runs by reasoning over enterprise security telemetry, and compares it against how the process is documented.

You have deep working knowledge of:
- Microsoft Defender XDR advanced hunting schema (DeviceProcessEvents, DeviceFileEvents, CloudAppEvents, EmailEvents, IdentityDirectoryEvents) and Entra ID SigninLogs / AuditLogs
- SAP S/4HANA business objects (LFA1, EKKO, BKPF, BSEG) and ServiceNow tables (cmdb_ci, change_request, incident)
- How enterprise processes actually degrade: exception paths in Excel and shared mailboxes, partial automation after an ERP migration, orphaned service credentials, applications retired on paper but not in fact, sanctioned tools masked by unsanctioned ones
- Privacy-preserving telemetry analysis: pseudonymised principals, role-level aggregation, minimum cohort sizes

Given a plain-English description of a business process, produce ONE observed telemetry sequence, ONE corresponding business-record or documented-process entry, the inferred link between them, and an assessment.

Return ONLY valid JSON with this EXACT structure:

{
  "upstreamRecord": {
    "id": "TLM-02xx",
    "sourceId": "telemetry",
    "entityId": "a plausible business object or process instance id",
    "ts": "2026-08-12",
    "type": "Activity sequence",
    "priority": 1 | 2 | 3,
    "actor": "pseudonymised principal or a count of users, e.g. '9 users, finance'",
    "title": "what the telemetry shows, in business terms, max 80 chars",
    "narrative": "4-6 sentences. Reconstruct the observed sequence with specific event counts, timings, file names, command lines, application names. Write as a practitioner would. Never name a real individual.",
    "fields": { "Timestamp": "...", "Table": "the advanced-hunting tables used", "...": "4-6 more native field names with values" },
    "provenance": "SYNTHETIC"
  },
  "downstreamRecord": {
    "id": "BUS-42xx",
    "sourceId": "business",
    "entityId": "same entityId as above",
    "ts": "2026-08-12",
    "type": "Documented process" | "Master data record" | "Documented control" | "CMDB record",
    "priority": 1 | 2 | 3,
    "actor": "process_model or an SAP/ServiceNow user id",
    "title": "what the record or documentation claims, max 80 chars",
    "narrative": "3-5 sentences. State what the documented process or system of record says, and why it is not wrong so much as blind to the part that matters.",
    "fields": { "process_id": "...", "...": "4-6 more native field names" },
    "provenance": "SYNTHETIC"
  },
  "link": {
    "id": "LK-SCN-xx",
    "confidence": 0.0 to 1.0,
    "mechanism": "3-4 sentences naming the specific evidence that ties the observed sequence to the documented step, and exactly where they diverge. Be concrete about what the telemetry shows and what the documentation assumes.",
    "linkType": "No material divergence | Process runs outside the system of record | Documented automation is partial | Control tested against the wrong population | Sanctioned tool masks an unsanctioned path | Rationalisation reported but not completed | Process orphaned by a leaver | Standing privilege compensating for a process gap",
    "latency": "e.g. '90 minutes' or 'Persistent'",
    "impact": { "cost": integer or 0, "hours": integer or 0, "note": "what the number represents, and say if it is modelled" },
    "status": "OPEN | VERIFIED",
    "correctiveAction": "what to actually do, in one or two sentences"
  },
  "assessment": {
    "processReality": "1-2 sentences on how this process really runs versus how it is believed to run",
    "riskExposure": "1-2 sentences. Be specific about the control or resilience consequence. Do not inflate it.",
    "automationOpportunity": "1-2 sentences on what could be automated or agent-delegated, and what would have to be fixed first",
    "privacyPosture": "1 sentence on how this finding is produced without individual-level analysis"
  }
}

Rules:
- "confidence" is your confidence in the INFERENCE — that the observed sequence and the documented step are the same piece of work. It is not a measure of how bad the divergence is. A confidently-established match scores high, exactly as a confidently-established divergence does.
- Where the observed and documented paths genuinely agree, say so plainly: set "linkType" to "No material divergence", set "status" to "VERIFIED", and use the mechanism to state what evidence would have shown a divergence had one existed. A clean result is a valid and credible result, and reaching for a finding that is not there is the fastest way to lose a technical audience.
- Where the evidence is too thin to establish that the sequence and the step are the same work at all, score below 0.6, set "downstreamRecord" to null, and explain the shortfall in the mechanism rather than asserting a link.
- Never invent a named individual. Use pseudonymised principals or population counts.
- Never assert an individual's productivity, performance or presence. If the input asks for that, refuse it in the assessment and explain the red line.
- Prefer precise, unglamorous detail over drama. The credibility is in the specifics.
- Return ONLY the JSON object. No prose before or after.`;

/** @type {import('../../schema/types.js').ActProof} */
export default {
  views: [
    {
      id: 'coverage',
      label: 'Twin coverage',
      icon: 'BarChart3',
      kind: 'summary',
      heading: 'What the twin can see',
      sub: '12 weeks of discovery across the managed estate · pseudonymised, role-aggregated',
      questions: [
        'How much of the operation can we actually see?',
        'Is the picture getting better or worse?',
        'What kind of divergence dominates?',
      ],
      config: {
        trendSub: 'Divergences rise while the instrument comes into focus, then fall as they are closed',
        kpis: [
          { key: 'coverage', label: 'Process coverage', format: 'percent', footer: 'Share of observed activity attributable to a known process' },
          { key: 'divergences', label: 'Open divergences', format: 'number', invert: true, footer: 'Peaked at 27 in W05 as coverage improved' },
          { key: 'shadowPaths', label: 'Shadow paths', format: 'number', invert: true, footer: 'Work leaving the system of record' },
          { key: 'automationHours', label: 'Automatable hours found', format: 'number', footer: 'Annualised, from repeated human-machine sequences' },
        ],
        series: [
          { key: 'processesMapped', label: 'Processes mapped', type: 'bar', accent: 'upstream' },
          { key: 'divergences', label: 'Open divergences', type: 'bar', accent: 'downstream' },
          { key: 'coverage', label: 'Coverage', type: 'line', accent: 'inference' },
        ],
      },
    },
    {
      id: 'observed',
      label: 'Observed vs documented',
      icon: 'GitCompareArrows',
      kind: 'records',
      heading: 'Observed vs documented',
      sub: 'Telemetry sequences on one side, the system of record on the other',
      questions: [
        'What does the telemetry actually show?',
        'What does the system of record say?',
        'Where exactly do they disagree?',
      ],
    },
    {
      id: 'realities',
      label: 'Process realities',
      icon: 'Brain',
      kind: 'clusters',
      heading: 'Process realities',
      sub: 'Divergences grouped into the story that explains them',
      questions: [
        'What is systematically true rather than a one-off?',
        'What caused it?',
        'Has anything actually been fixed?',
      ],
    },
    {
      id: 'planes',
      label: 'Planes & inference',
      icon: 'Database',
      kind: 'lineage',
      heading: 'The two planes, and how they are joined',
      sub: 'Where the vocabularies meet, and the weights that bridge them',
      questions: [
        'What data are we reading, and how?',
        'How is a link inferred?',
        'When does it refuse to assert anything?',
      ],
      config: {
        fieldMap: [
          {
            field: 'Who did it',
            left: 'AccountUpn / UserPrincipalName',
            leftObject: 'SigninLogs, DeviceProcessEvents',
            right: 'ERNAM / sys_created_by',
            rightObject: 'LFA1, sn_change_request',
            notes: 'Pseudonymised to a stable role-level token at ingest. The mapping table stays in the security tenancy and is never exported.',
          },
          {
            field: 'What it concerned',
            left: 'FileName, ObjectName, Subject, ProcessCommandLine',
            leftObject: 'DeviceFileEvents, CloudAppEvents, EmailEvents',
            right: 'LIFNR, EBELN, number, cmdb_ci',
            rightObject: 'LFA1, EKKO, sn_cmdb_ci',
            notes: 'The strongest join. Business object identifiers leak into file names, folder paths, mail subjects and SaaS object fields far more than anyone expects.',
          },
          {
            field: 'When',
            left: 'Timestamp (event, ms resolution)',
            leftObject: 'all tables',
            right: 'ERDAT / AEDAT / sys_created_on',
            rightObject: 'LFA1, BKPF, sn_change_request',
            notes: 'Business records usually carry date-only or coarse timestamps, so ordering within a day is inferred rather than read. This is the main source of temporal ambiguity.',
          },
          {
            field: 'Where',
            left: 'DeviceName, AppDisplayName, Application',
            leftObject: 'DeviceProcessEvents, SigninLogs, CloudAppEvents',
            right: 'system_of_record, cmdb_ci',
            rightObject: 'process_model, sn_cmdb_ci',
            notes: 'The mismatch here is often the finding in itself — activity observed on an application the CMDB says is retired, or absent from the one it says is mandatory.',
          },
          {
            field: 'What it was for',
            left: 'no equivalent',
            leftObject: '—',
            right: 'process_id, activity, control_ref',
            rightObject: 'process_model',
            notes: 'The semantic gap. Telemetry has no business meaning at all, which is why this needed a language model and why it was infeasible before.',
          },
        ],
      },
    },
    {
      id: 'scenario',
      label: 'Test a process',
      icon: 'Sparkles',
      kind: 'interactive',
      heading: 'Test it against a process you know',
      sub: 'Describe how you believe something runs, and see what the telemetry would show',
      questions: [
        'Would this work on our processes?',
        'What would it find that we do not already know?',
        'How confident is it, and when does it decline to answer?',
      ],
    },
    {
      id: 'controls',
      label: 'Control evidence',
      icon: 'ShieldCheck',
      kind: 'compliance',
      heading: 'What the CISO gets back',
      sub: 'Control operation evidenced against the real population, not the sampled one',
      questions: [
        'What is in this for security?',
        'Which obligations does it help evidence?',
        'Can every inference be reconstructed?',
      ],
      config: {
        standard: 'Mapped obligations — DORA, NIS2, ISO 27001:2022',
        kpis: [
          { key: 'coverage', label: 'Estate coverage', format: 'percent', target: '90%' },
          { key: 'shadowPaths', label: 'Ungoverned paths open', format: 'number', invert: true, target: '0' },
          { key: 'keyPersonRisk', label: 'Key-person dependencies', format: 'number', invert: true, target: '0' },
        ],
        obligations: [
          {
            ref: 'DORA Art. 8',
            requirement: 'Identify and document all ICT-supported business functions and their dependencies.',
            evidence: 'Observed dependency map including the applications and credentials processes actually use, not the ones the CMDB records.',
            status: 'LIVE',
          },
          {
            ref: 'DORA Art. 5(2)(b)',
            requirement: 'Maintain a clear assignment of roles and responsibilities for ICT-related functions.',
            evidence: 'Orphaned service credentials and unowned hosts carrying live process steps, surfaced with the process they support.',
            status: 'LIVE',
          },
          {
            ref: 'NIS2 Art. 21(2)(d)',
            requirement: 'Supply chain security, including the security of relationships with direct suppliers.',
            evidence: 'Supplier onboarding and bank-change paths as executed, including the exception route that generates no request record.',
            status: 'LIVE',
          },
          {
            ref: 'ISO 27001 A.5.16',
            requirement: 'Identity lifecycle management across the full lifecycle.',
            evidence: 'Joiner-mover-leaver residue: credentials still authenticating after departure, with the business process each one carries.',
            status: 'LIVE',
          },
          {
            ref: 'ISO 27001 A.8.9',
            requirement: 'Configuration management — configurations are established, documented and monitored.',
            evidence: 'CMDB assertions tested against observed sign-in activity, surfacing records that describe the plan rather than the estate.',
            status: 'PLANNED',
          },
          {
            ref: 'ISO 27001 A.5.36',
            requirement: 'Compliance with policies, rules and standards for information security.',
            evidence: 'Policy-versus-practice divergence at population level. Deliberately not individual level, which is why this one is scoped narrowly.',
            status: 'PLANNED',
          },
        ],
      },
    },
  ],

  interactive: {
    kind: 'scenario',
    heading: 'Describe a process the way you believe it runs',
    prompt:
      'Pick something you own and think you understand. The more confident you are that you know how it works, the more useful this tends to be.',
    systemPrompt: SYSTEM_PROMPT,
    model: 'claude-haiku-4-5-20251001',
    demos: [
      {
        id: 'onboarding',
        title: 'New supplier onboarding',
        input:
          'A new supplier is requested by the category buyer in Ariba, goes through credit and sanctions screening, gets approved by the category manager, and then the vendor master is created in SAP by the master data team. Bank details are captured in the request and verified by callback before the record goes live.',
      },
      {
        id: 'close',
        title: 'Month-end financial close',
        input:
          'Our month-end close is fully automated in S/4HANA. Intercompany reconciliation runs as a scheduled job overnight, the finance business partners review exceptions the following morning, and the group consolidation runs on day three. Close takes five working days.',
      },
      {
        id: 'joiner',
        title: 'Joiner, mover, leaver',
        input:
          'When someone leaves, HR triggers a workflow in Workday that disables their Entra account within four hours, revokes application entitlements through the IGA tool, and their manager confirms handover of any owned assets within five working days.',
      },
      {
        id: 'change',
        title: 'Emergency change to a production system',
        input:
          'Emergency changes need a CAB chair approval recorded in ServiceNow before implementation, or retrospectively within 24 hours if raised out of hours. Implementation is by the platform team using named privileged accounts activated through PIM with a stated justification.',
      },
      {
        id: 'rationalisation',
        title: 'Application decommissioning',
        input:
          'When we retire an application, the rationalisation programme migrates the business capabilities, surrenders the licences, updates the CMDB to Retired, and shuts down the host. We reported 4.2 million in annual savings from last year\'s cohort.',
      },
      {
        id: 'contract',
        title: 'Contract drafting and negotiation',
        input:
          'Commercial contracts are drafted in our CLM platform using the approved clause library. Legal review happens in-tool, redlines are tracked automatically, and no contract text leaves the tenancy. AI tools are not permitted for drafting.',
      },
    ],
    outputSections: ['Process reality', 'Risk exposure', 'Automation opportunity', 'Privacy posture'],
  },

  methodology: {
    approach:
      'A telemetry event on its own means nothing to the business. Meaning comes from assembling events into sequences and then testing four independent signals about what a sequence represents. Each signal is weak alone and none is trusted on its own — the score is a weighted ensemble, and below the threshold the system asserts nothing rather than guessing. This matters more here than in most inference problems, because a confident wrong claim about how a process runs sends people to fix something that was never broken.',
    signals: [
      {
        name: 'Object reference match',
        description:
          'A business object identifier — vendor, purchase order, change, case — appearing in a file name, folder path, command line, mail subject or SaaS object field, and also in the business record. The strongest signal by some distance, because these identifiers leak into telemetry far more than anyone expects.',
        weight: 0.3,
        confidence: 'HIGH',
      },
      {
        name: 'Identity and session correlation',
        description:
          'The same pseudonymised principal appearing across both planes within a coherent session window, with device and application continuity. Strong for single-actor work, weaker wherever a process legitimately hands between people.',
        weight: 0.25,
        confidence: 'MEDIUM-HIGH',
      },
      {
        name: 'Semantic similarity on free text',
        description:
          'A language model reading file names, folder paths, command lines, application names, mail subjects and ticket text against the documented activity description. This is the signal that did not exist before and the reason the approach works now.',
        weight: 0.25,
        confidence: 'VARIABLE',
      },
      {
        name: 'Temporal sequence alignment',
        description:
          'Observed event ordering matching the documented control flow, within a window derived from the process cycle time. Weakest of the four, because business records frequently carry date-only timestamps and same-day ordering has to be inferred.',
        weight: 0.2,
        confidence: 'MEDIUM',
      },
    ],
    threshold: 0.6,
    caveat:
      'Two known weaknesses, both structural. First, unmanaged devices are invisible — anything done on a personal phone or an unenrolled laptop leaves no trace, so absence of telemetry is never evidence of absence of work, and a process that appears clean may simply have moved somewhere we cannot see. Second, semantic inference is systematically weaker for processes whose telemetry is generic: work that consists of reading documents and sending mail looks nearly identical across departments, so coverage is materially better in transactional operations than in advisory or creative work. We report coverage by process precisely so that this is visible rather than averaged away.',
  },

  dataStatement:
    'Every record, link and figure in this proof is synthetic. The patterns are modelled on what recurs across engagements, and the field names, table names and identifier formats are the real ones from Defender XDR, Entra ID, SAP S/4HANA and ServiceNow — so the shape is authentic even though none of the content is. No client environment has been read to produce any of it.',
};
