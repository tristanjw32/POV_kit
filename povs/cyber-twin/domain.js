/**
 * Domain model — cyber telemetry as digital twin.
 *
 * The seam: the security telemetry plane records what people and systems actually
 * did, at per-event resolution, in real time. The business process record states
 * what they are supposed to have done. Neither side can see the other.
 *
 * Records use the native vocabulary of each plane — Defender XDR advanced-hunting
 * table names and Entra sign-in fields on one side, SAP MM/FI and ServiceNow
 * fields on the other. Anyone who lives in either system should recognise their
 * own screens here.
 *
 * All records are SYNTHETIC. They are modelled on patterns that recur across
 * engagements, not drawn from any client environment.
 */

/** @type {import('../../schema/types.js').Source[]} */
export const sources = [
  {
    id: 'telemetry',
    name: 'Security telemetry plane',
    org: 'Security operations',
    system: 'Defender XDR + Entra ID + network / SaaS audit',
    extraction: 'Read-only derived views over the existing lake (KQL / scheduled export)',
    refresh: 'Hourly batch — no live query path into the SOC platform',
    objects: ['DeviceProcessEvents', 'CloudAppEvents', 'SigninLogs', 'DeviceFileEvents', 'EmailEvents'],
    accent: 'upstream',
    notes:
      'Already collected, already retained, already funded. Governed for confidentiality rather than reuse, which is why no non-security pathway to it exists today.',
  },
  {
    id: 'business',
    name: 'Business process record',
    org: 'Finance, procurement, IT service management',
    system: 'SAP S/4HANA + ServiceNow + the documented process model',
    extraction: 'Standard CDS views and ServiceNow Table API, read-only',
    refresh: 'Daily',
    objects: ['EKKO', 'LFA1', 'BKPF', 'sn_cmdb_ci', 'sn_change_request', 'process_model'],
    accent: 'downstream',
    notes:
      'Carries business meaning and ownership but records only what was transacted inside the system of record — which is precisely the part of the process that was never in question.',
  },
];

/** @type {import('../../schema/types.js').Record[]} */
export const records = [
  // ═══ RP-001 — supplier onboarding outside the system of record ═══
  {
    id: 'TLM-0101',
    sourceId: 'telemetry',
    entityId: 'LIFNR-0000010042',
    ts: '2026-01-14',
    type: 'Activity sequence',
    priority: 2,
    actor: 'a.okafor@contoso.com',
    title: 'Vendor approval assembled in Excel and a shared mailbox, not in Ariba',
    narrative:
      'Reconstructed 41-event sequence over 3 days. User opened NewVendor_Q1_v7.xlsx from \\\\fs01\\procurement\\_working, edited it across four sessions, attached it to eleven messages in the shared mailbox procurement-approvals@contoso.com, and received four replies containing the word "approved". No corresponding session against the Ariba supplier request module. Excel was launched from OUTLOOK.EXE each time, so the workbook is circulating as an attachment rather than living in a controlled location. Sequence terminates 90 minutes before the vendor master record is created in SAP.',
    fields: {
      Timestamp: '2026-01-14T09:12:44Z',
      AccountUpn: 'a.okafor@contoso.com',
      DeviceName: 'LT-PROC-2291',
      FileName: 'NewVendor_Q1_v7.xlsx',
      InitiatingProcessFileName: 'OUTLOOK.EXE',
      FolderPath: '\\\\fs01\\procurement\\_working',
      EventCount: 41,
      Table: 'DeviceFileEvents + EmailEvents',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'TLM-0102',
    sourceId: 'telemetry',
    entityId: 'LIFNR-0000010042',
    ts: '2026-01-16',
    type: 'Activity sequence',
    priority: 1,
    actor: 'a.okafor@contoso.com',
    title: 'Bank detail change sourced from an email attachment',
    narrative:
      'Inbound message from an external domain carried BankDetails_PrecisionMet.pdf. The attachment was opened, and 22 minutes later the same user authenticated to SAP GUI and amended vendor bank data. No ticket, no callback verification event, and no second approver in the sequence. The documented control requires an independent telephone callback before any bank change — there is no artefact anywhere in either plane showing that it happened. This is the single highest-consequence divergence in the set and it is invisible to both teams: procurement sees a completed change, the SOC sees an ordinary attachment.',
    fields: {
      Timestamp: '2026-01-16T14:38:02Z',
      SenderFromAddress: 'billing@precisionmet-aero.com',
      RecipientEmailAddress: 'a.okafor@contoso.com',
      Subject: 'Updated remittance details — PrecisionMet',
      AttachmentCount: 1,
      AppDisplayName: 'SAP GUI for Windows',
      ConditionalAccessStatus: 'success',
      Table: 'EmailEvents + SigninLogs',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'BUS-4101',
    sourceId: 'business',
    entityId: 'LIFNR-0000010042',
    ts: '2026-01-14',
    type: 'Master data record',
    priority: 3,
    actor: 'AOKAFOR',
    title: 'Vendor master created — no upstream approval object referenced',
    narrative:
      'Vendor 0000010042 (PrecisionMet Aerospace) created in company code 1000, purchasing organisation 1000, account group KRED. The record is complete and correctly formed. The documented process states that vendor creation is triggered by an approved supplier request in Ariba carrying a request ID, and that the ID is written to the reference field. The field is blank. Nothing in the system of record is wrong; everything that mattered happened before it.',
    fields: {
      LIFNR: '0000010042',
      NAME1: 'PrecisionMet Aerospace Ltd',
      BUKRS: '1000',
      EKORG: '1000',
      KTOKK: 'KRED',
      ERNAM: 'AOKAFOR',
      ERDAT: '2026-01-14',
      REF_REQUEST: '(blank)',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'BUS-4102',
    sourceId: 'business',
    entityId: 'LIFNR-0000010042',
    ts: '2026-01-16',
    type: 'Documented control',
    priority: 1,
    actor: 'process_model',
    title: 'Control P2P-07 — bank detail change requires independent callback',
    narrative:
      'Documented control P2P-07 states that any change to vendor bank data must be verified by telephone callback to a number held on file, performed by someone other than the requester, and evidenced in the supplier request record. Control owner is the Head of Procurement Operations. Last attested as operating effectively in the Q4 controls cycle. The attestation was based on a sample of changes that had request records — that is, on the population that by construction excludes this one.',
    fields: {
      control_ref: 'P2P-07',
      process_id: 'P2P.03.SupplierMaintenance',
      owner: 'Head of Procurement Operations',
      system_of_record: 'Ariba Supplier Request',
      last_attested: '2025-12-18',
      attestation_result: 'Effective',
    },
    provenance: 'SYNTHETIC',
  },

  // ═══ RP-002 — month-end close runs on one laptop ═══
  {
    id: 'TLM-0103',
    sourceId: 'telemetry',
    entityId: 'FIN-CLOSE-2026-02',
    ts: '2026-02-03',
    type: 'Activity sequence',
    priority: 1,
    actor: 'm.brennan@contoso.com',
    title: 'Close reconciliation executed by a local macro, not by the ERP job',
    narrative:
      'Between 19:40 and 02:15 on three consecutive nights, EXCEL.EXE on a single laptop spawned CSCRIPT.EXE with a command line referencing Close_Recon_MASTER.xlsm. The workbook reads six extracts from the finance share and writes a consolidated journal file that is then uploaded through the SAP front end. The same pattern appears in every close period going back as far as retention allows. The workbook exists in one location, on one machine, and its author left the company in 2023 — the current operator inherited it and has never modified it.',
    fields: {
      Timestamp: '2026-02-03T19:41:18Z',
      DeviceName: 'LT-FIN-0417',
      AccountUpn: 'm.brennan@contoso.com',
      InitiatingProcessFileName: 'EXCEL.EXE',
      FileName: 'CSCRIPT.EXE',
      ProcessCommandLine: 'cscript //nologo Close_Recon_MASTER.xlsm!RunAll',
      Recurrence: 'Every close period, 14 of 14 observed',
      Table: 'DeviceProcessEvents',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'TLM-0104',
    sourceId: 'telemetry',
    entityId: 'FIN-CLOSE-2026-02',
    ts: '2026-02-04',
    type: 'Activity sequence',
    priority: 2,
    actor: 'm.brennan@contoso.com',
    title: 'Privileged role activated for routine close work',
    narrative:
      'Privileged Identity Management shows the SAP_FI_SUPER role activated 11 times in 12 close cycles, each time with the justification field reading "close" or "month end". Activation windows align exactly with the macro execution above. The role grants posting rights well beyond what reconciliation requires. This is not misuse — it is a person using the only access that reliably works, because the standard role fails on two of the six extracts. The control finding and the process finding are the same finding, which is the point.',
    fields: {
      Timestamp: '2026-02-04T20:02:55Z',
      UserPrincipalName: 'm.brennan@contoso.com',
      RoleName: 'SAP_FI_SUPER',
      ActivationJustification: 'month end',
      ActivationCount: 11,
      ObservedCycles: 12,
      Table: 'AuditLogs (PIM)',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'BUS-4103',
    sourceId: 'business',
    entityId: 'FIN-CLOSE-2026-02',
    ts: '2026-02-05',
    type: 'Documented process',
    priority: 2,
    actor: 'process_model',
    title: 'Close step R2R.04 documented as automated in S/4HANA',
    narrative:
      'Process model records step R2R.04 "Intercompany reconciliation" as fully automated within S/4HANA, executed by scheduled job ZFI_ICREC, owned by the Financial Control team, with a stated run time of 40 minutes. The job does exist and does run. It covers four of the six reconciliation streams. The remaining two have been handled by the workbook since the S/4 migration in 2023, and nobody recorded that because nothing formally changed — the gap was absorbed by a person.',
    fields: {
      process_id: 'R2R.04',
      activity: 'Intercompany reconciliation',
      documented_mode: 'Automated (ZFI_ICREC)',
      owner: 'Financial Control',
      stated_runtime: '40 min',
      last_reviewed: '2024-06-11',
    },
    provenance: 'SYNTHETIC',
  },

  // ═══ RP-003 — contract drafting has moved to unsanctioned AI ═══
  {
    id: 'TLM-0105',
    sourceId: 'telemetry',
    entityId: 'APP-CLM-01',
    ts: '2026-02-17',
    type: 'Activity sequence',
    priority: 1,
    actor: '9 users, legal and commercial',
    title: 'Contract text leaving through consumer AI tools',
    narrative:
      'CloudAppEvents shows 340 upload actions across four consumer generative-AI domains over six weeks, from nine users, seven of them in Legal or Commercial. Payload sizes and the preceding DeviceFileEvents indicate whole clause libraries and at least two draft master services agreements. Sessions are personal accounts on managed devices, so no tenant policy applies. Each upload is preceded within minutes by a read from the contract template share. Nobody is being reckless: the sanctioned CLM tool has no drafting assistant and the deadline pressure is real.',
    fields: {
      Timestamp: '2026-02-17T11:24:07Z',
      Application: '4 consumer AI domains',
      ActionType: 'FileUploaded',
      DistinctAccounts: 9,
      UploadCount: 340,
      PrecedingRead: '\\\\fs01\\legal\\templates\\MSA',
      Table: 'CloudAppEvents + DeviceFileEvents',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'BUS-4104',
    sourceId: 'business',
    entityId: 'APP-CLM-01',
    ts: '2026-02-18',
    type: 'Documented process',
    priority: 2,
    actor: 'process_model',
    title: 'Drafting documented as taking place entirely within the CLM platform',
    narrative:
      'Process CTR.02 "Draft and negotiate agreement" is documented as executing wholly inside the contract lifecycle management platform, with clause selection from the approved library and version control handled by the tool. Platform usage statistics support this — sessions are healthy and rising. What the platform cannot see is that the drafting now happens elsewhere and the finished text is pasted back in, which is why usage looks fine and cycle time has improved.',
    fields: {
      process_id: 'CTR.02',
      activity: 'Draft and negotiate agreement',
      system_of_record: 'CLM (Icertis-class)',
      owner: 'General Counsel — Commercial',
      documented_ai_use: 'None permitted',
      cycle_time_trend: '-18% YoY',
    },
    provenance: 'SYNTHETIC',
  },

  // ═══ RP-004 — retired application still carries live process ═══
  {
    id: 'TLM-0107',
    sourceId: 'telemetry',
    entityId: 'APP-LEGACY-QMS',
    ts: '2026-02-24',
    type: 'Activity sequence',
    priority: 2,
    actor: '23 users, quality',
    title: 'Sustained sign-ins to an application the CMDB records as retired',
    narrative:
      'Entra sign-in logs show 1,180 successful interactive sign-ins to LegacyQMS over eight weeks from 23 distinct users, with a consistent weekday shape and a clear month-end spike. Sessions average 26 minutes and are followed in 61% of cases by a file write to the quality share. The application was formally decommissioned in the FY25 rationalisation programme, its licences were surrendered, and its support contract lapsed. It is running on an unpatched host that nobody owns, carrying a process that nobody has migrated.',
    fields: {
      Timestamp: '2026-02-24T08:31:12Z',
      AppDisplayName: 'LegacyQMS',
      SignInCount: 1180,
      DistinctUsers: 23,
      MeanSessionMinutes: 26,
      ConditionalAccessStatus: 'notApplied',
      Table: 'SigninLogs',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'BUS-4105',
    sourceId: 'business',
    entityId: 'APP-LEGACY-QMS',
    ts: '2026-01-09',
    type: 'CMDB record',
    priority: 3,
    actor: 'svc_cmdb_sync',
    title: 'CMDB state: retired, decommissioned FY25',
    narrative:
      'Configuration item LegacyQMS carries install_status "Retired" with a decommission date of 2025-11-30, recorded by the application rationalisation programme. The programme reported $340K of annual licence and support saving on the strength of this record and closed. Two of the three business capabilities it supported were migrated. The third was scheduled for "phase 2", which was never funded, and the shutdown never happened because someone raised an exception that was never tracked.',
    fields: {
      sys_class_name: 'cmdb_ci_appl',
      name: 'LegacyQMS',
      install_status: 'Retired',
      decommission_date: '2025-11-30',
      owned_by: '(vacant)',
      support_group: '(dissolved)',
      claimed_saving: 'USD 340,000 p.a.',
    },
    provenance: 'SYNTHETIC',
  },

  // ═══ RP-005 — leaver orphaned a process step (resolved) ═══
  {
    id: 'TLM-0108',
    sourceId: 'telemetry',
    entityId: 'CHG0041882',
    ts: '2026-01-27',
    type: 'Activity sequence',
    priority: 2,
    actor: 'svc_batch_rec@contoso.com',
    title: 'Process step running under a departed employee\'s service credential',
    narrative:
      'A scheduled task on SRV-APP-14 continued to authenticate as svc_batch_rec, a credential created and personally managed by an engineer who left in October. The account has no owner in the identity directory, its password has not rotated in 512 days, and it holds write access to the settlement file share. The task itself is a legitimate and necessary step in the daily settlement process — the divergence is that the process depends on a credential the organisation has no record of and no way to govern.',
    fields: {
      Timestamp: '2026-01-27T02:00:04Z',
      AccountName: 'svc_batch_rec',
      DeviceName: 'SRV-APP-14',
      PasswordAgeDays: 512,
      OwnerAttribute: '(null)',
      LastInteractiveOwner: 'departed 2025-10-17',
      Table: 'IdentityDirectoryEvents + DeviceProcessEvents',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'BUS-4106',
    sourceId: 'business',
    entityId: 'CHG0041882',
    ts: '2026-03-10',
    type: 'Change record',
    priority: 3,
    actor: 'r.desai@contoso.com',
    title: 'Change CHG0041882 — settlement step reassigned to a governed identity',
    narrative:
      'Change implemented to migrate the daily settlement task from the orphaned credential to a managed service principal with a named owner, rotation policy and least-privilege scope on the settlement share. Implemented in the standard window with no incident. The change record explicitly cites the twin finding as its origin, which matters: it is the first artefact in this programme where a discovered divergence produced a governed correction inside the client\'s own change process.',
    fields: {
      number: 'CHG0041882',
      state: 'Closed complete',
      assignment_group: 'Identity Engineering',
      cmdb_ci: 'SRV-APP-14',
      opened_by: 'r.desai@contoso.com',
      close_code: 'Successful',
      u_origin: 'Process twin — divergence RP-005',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'TLM-0109',
    sourceId: 'telemetry',
    entityId: 'CHG0041882',
    ts: '2026-03-17',
    type: 'Activity sequence',
    priority: 3,
    actor: 'mi_settlement_prod',
    title: 'Post-change observation — settlement now runs under the governed identity',
    narrative:
      'Seven consecutive daily cycles observed running under the managed identity mi_settlement_prod with no fallback to the old credential and no failure events. The orphaned account shows zero authentications since the change. This is a confirmatory observation rather than a finding: it exists to show that the twin can evidence a fix as readily as it can surface a problem, which is what makes it a monitoring capability and not a one-off audit.',
    fields: {
      Timestamp: '2026-03-17T02:00:02Z',
      AccountName: 'mi_settlement_prod',
      DeviceName: 'SRV-APP-14',
      ConsecutiveCleanCycles: 7,
      LegacyAccountAuths: 0,
      Table: 'IdentityDirectoryEvents',
    },
    provenance: 'SYNTHETIC',
  },
  {
    // Confirmatory telemetry for RP-001. The procurement correction has to be
    // evidenced on the telemetry side too, or the confirmatory link is asserting
    // a change in behaviour from a business record that cannot see behaviour.
    id: 'TLM-0106',
    sourceId: 'telemetry',
    entityId: 'LIFNR-0000010042',
    ts: '2026-03-19',
    type: 'Activity sequence',
    priority: 3,
    actor: '6 users, procurement',
    title: 'Approval traffic has moved from the shared mailbox into the platform',
    narrative:
      'Across the four weeks since the correction, messages to procurement-approvals@contoso.com carrying spreadsheet attachments fall from a mean of 14 per week to 1, while authenticated sessions against the Ariba supplier request module rise from 2 per week to 19. The residual mailbox traffic is two threads, both chasing requests that already exist in the platform. Workbook edits under \\\\fs01\\procurement\\_working drop to zero. This is the behavioural half of the confirmation: the business record shows the reference field populated, and the telemetry shows the work that populates it happening where it is supposed to.',
    fields: {
      Timestamp: '2026-03-19T10:07:31Z',
      AppDisplayName: 'SAP Ariba',
      MailboxAttachmentsPerWeek: '14 → 1',
      AriabSessionsPerWeek: '2 → 19',
      WorkingFolderEdits: 0,
      DistinctAccounts: 6,
      Table: 'EmailEvents + SigninLogs + DeviceFileEvents',
    },
    provenance: 'SYNTHETIC',
  },
  {
    id: 'BUS-4107',
    sourceId: 'business',
    entityId: 'LIFNR-0000010042',
    ts: '2026-03-20',
    type: 'Master data record',
    priority: 3,
    actor: 'SPATEL',
    title: 'Vendor creation now carries its approval reference',
    narrative:
      'Four vendor masters created since the process correction, all four carrying a populated Ariba request reference and a matching approval object. The telemetry sequences for the same period show the approval traffic moving out of the shared mailbox and into the platform. Confirmatory: the divergence closed, and the twin can show it closed rather than asserting it on the strength of a memo.',
    fields: {
      LIFNR: '0000010067',
      NAME1: 'Aldridge Composites Ltd',
      BUKRS: '1000',
      ERNAM: 'SPATEL',
      ERDAT: '2026-03-20',
      REF_REQUEST: 'SR-2026-00814',
      SampleSize: '4 of 4 conforming',
    },
    provenance: 'SYNTHETIC',
  },
];

/** @type {import('../../schema/types.js').Link[]} */
export const links = [
  {
    id: 'LK-001',
    clusterId: 'RP-001',
    fromRecord: 'TLM-0101',
    toRecord: 'BUS-4101',
    confidence: 0.91,
    mechanism:
      'The observed sequence terminates 90 minutes before the vendor master is created, by the same identity, referencing the same supplier name in the workbook filename and in eight message subjects. The documented trigger — an approved Ariba request — has no corresponding session anywhere in the telemetry for this vendor. The approval happened; it happened in Excel and a mailbox, and the system of record has no way to know that.',
    linkType: 'Process runs outside the system of record',
    latency: '90 minutes',
    impact: { cost: 0, hours: 0, note: 'No loss event — this is the control gap that permits one' },
    status: 'IN_PROGRESS',
    correctiveAction:
      'Move supplier approval into Ariba with the request ID written to the vendor master reference field, and make that field mandatory at creation.',
  },
  {
    id: 'LK-002',
    clusterId: 'RP-001',
    fromRecord: 'TLM-0102',
    toRecord: 'BUS-4102',
    confidence: 0.87,
    mechanism:
      'An externally-originated attachment is opened and a bank detail amendment follows 22 minutes later from the same session, with no telephony, ticket or second-approver artefact in either plane. Control P2P-07 was attested effective on a sample drawn from requests that had records — a population that structurally excludes exactly this path. The control is not failing; it is being tested against the wrong population.',
    linkType: 'Control tested against the wrong population',
    latency: '22 minutes',
    impact: { cost: 480000, hours: 0, note: 'Modelled single-event exposure for one fraudulent redirection' },
    status: 'IN_PROGRESS',
    correctiveAction:
      'Re-scope the P2P-07 test population to all bank-data changes observed in the ERP, not to those with a request record. Add callback evidence as a required artefact.',
  },
  {
    id: 'LK-003',
    clusterId: 'RP-002',
    fromRecord: 'TLM-0103',
    toRecord: 'BUS-4103',
    confidence: 0.94,
    mechanism:
      'Step R2R.04 is documented as fully automated. Telemetry shows the automated job covering four of six reconciliation streams, with the remaining two executed nightly by a local macro on one laptop, in every one of the fourteen close cycles held in retention. The documentation was accurate when written and became wrong silently, because absorbing the gap into a person is not a change anyone raises.',
    linkType: 'Documented automation is partial',
    latency: 'Persistent — 14 of 14 cycles',
    impact: { cost: 0, hours: 312, note: '~26 hours per close, unrecorded, on one person' },
    status: 'IN_PROGRESS',
    correctiveAction:
      'Extend ZFI_ICREC to the two uncovered streams; until then, register the workbook as a controlled asset with a named owner and a tested fallback.',
  },
  {
    id: 'LK-004',
    clusterId: 'RP-002',
    fromRecord: 'TLM-0104',
    toRecord: 'BUS-4103',
    confidence: 0.79,
    mechanism:
      'Privileged role activations align to the minute with macro execution across eleven of twelve cycles. The elevation is not misuse — the standard role fails on two extracts, so the only access that reliably works is the one that grants far more than the task needs. The access finding and the process finding are the same finding, and neither team could have seen it alone.',
    linkType: 'Standing privilege compensating for a process gap',
    latency: 'Concurrent',
    impact: { cost: 0, hours: 0, note: 'Excess standing privilege on the financial posting path' },
    status: 'IN_PROGRESS',
    correctiveAction:
      'Fix the two failing extract authorisations in the standard role, then remove SAP_FI_SUPER from the close runbook entirely.',
  },
  {
    id: 'LK-005',
    clusterId: 'RP-003',
    fromRecord: 'TLM-0105',
    toRecord: 'BUS-4104',
    confidence: 0.88,
    mechanism:
      'Process CTR.02 documents drafting as taking place inside the CLM platform, and platform metrics agree. Telemetry shows 340 uploads of clause-library and draft agreement content to consumer AI services, each preceded by a read from the template share, by users whose CLM sessions look entirely normal. The finished text returns to the platform, so the tool sees a healthy process and an improving cycle time.',
    linkType: 'Sanctioned tool masks an unsanctioned path',
    latency: 'Minutes — read to upload',
    impact: { cost: 0, hours: 0, note: 'Confidential commercial terms leaving the tenancy; no loss event observed' },
    status: 'OPEN',
    correctiveAction:
      'Provide a sanctioned drafting assistant inside the CLM tenancy. Blocking without providing the capability moves the behaviour to personal devices, where nothing is observable.',
  },
  {
    id: 'LK-006',
    clusterId: 'RP-003',
    fromRecord: 'TLM-0105',
    toRecord: 'BUS-4101',
    confidence: 0.71,
    mechanism:
      'Weaker cross-process link. Two of the nine users appear in both the AI upload population and the out-of-system supplier approval population, within the same fortnight. The common factor is time pressure on the same commercial deal rather than any shared mechanism, so this is offered as an association worth a conversation and not as a causal claim.',
    linkType: 'Shared pressure, not shared mechanism',
    latency: '11 days',
    impact: { cost: 0, hours: 0, note: 'Association only — deliberately not asserted as causal' },
    status: 'OPEN',
    correctiveAction:
      'Treat as a signal about workload on the commercial team rather than a control finding. Confirm or discard in the workshop.',
  },
  {
    id: 'LK-007',
    clusterId: 'RP-004',
    fromRecord: 'TLM-0107',
    toRecord: 'BUS-4105',
    confidence: 0.96,
    mechanism:
      'The CMDB records LegacyQMS as retired with a decommission date of 2025-11-30 and a claimed $340K annual saving. Sign-in telemetry shows 1,180 successful authentications from 23 users across the eight weeks after that date, with a month-end shape consistent with a live quality process. The saving was booked, the application was not switched off, and the host is unpatched with no owner.',
    linkType: 'Rationalisation reported but not completed',
    latency: '86 days and continuing',
    impact: { cost: 340000, hours: 0, note: 'Claimed saving not realised, plus an unowned unpatched host' },
    status: 'IN_PROGRESS',
    correctiveAction:
      'Migrate the remaining quality capability, then decommission for real. Re-test the FY25 rationalisation cohort against sign-in telemetry — this is unlikely to be the only one.',
  },
  {
    id: 'LK-008',
    clusterId: 'RP-005',
    fromRecord: 'TLM-0108',
    toRecord: 'BUS-4106',
    confidence: 0.83,
    mechanism:
      'A necessary daily settlement step was executing under a credential created and personally held by an engineer who left in October, with no directory owner and no rotation for 512 days. The joiner-mover-leaver process closed the human account correctly and had no visibility of the service credential the process actually depended on.',
    linkType: 'Process orphaned by a leaver',
    latency: '102 days from departure to detection',
    impact: { cost: 0, hours: 0, note: 'Ungoverned write access on the settlement path' },
    status: 'CLOSED',
    correctiveAction:
      'Migrated to a managed service principal with a named owner and least-privilege scope, under change CHG0041882.',
  },
  {
    id: 'LK-009',
    clusterId: 'RP-005',
    fromRecord: 'TLM-0109',
    toRecord: 'BUS-4106',
    confidence: 0.64,
    mechanism:
      'Confirmatory. Seven consecutive settlement cycles observed under the governed identity with zero authentications against the retired credential and no failures. Deliberately scored low: this asserts only that the change took effect as recorded, which is a weaker claim than the finding that produced it.',
    linkType: 'Fix verified in telemetry',
    latency: '7 days',
    impact: { cost: 0, hours: 0, note: 'No impact — positive verification' },
    status: 'VERIFIED',
    correctiveAction: 'None. Monitoring continues for a further 30 cycles before the finding is retired.',
  },
  {
    id: 'LK-010',
    clusterId: 'RP-001',
    fromRecord: 'TLM-0106',
    toRecord: 'BUS-4107',
    confidence: 0.66,
    mechanism:
      'Confirmatory. Four vendor masters created since the procurement correction, all four carrying a populated request reference, with the approval traffic visibly moved out of the shared mailbox and into the platform. Small sample, so scored accordingly — the point is that the twin can evidence the close as readily as it evidenced the gap.',
    linkType: 'Fix verified in telemetry',
    latency: '4 days',
    impact: { cost: 0, hours: 0, note: 'No impact — positive verification' },
    status: 'VERIFIED',
    correctiveAction: 'None. Re-test at 25 vendor creations before closing the divergence.',
  },
];

/** @type {import('../../schema/types.js').Cluster[]} */
export const clusters = [
  {
    id: 'RP-001',
    title: 'Supplier onboarding runs outside the system of record',
    rootCause:
      'The approval step was never built into Ariba for the exception path, so it lives in a shared mailbox and a circulating workbook. Vendor creation in SAP is clean and complete, which is why every control test passes: the tests sample the population that has records, and this path by construction has none.',
    upstreamRecords: ['TLM-0101', 'TLM-0102', 'TLM-0106'],
    downstreamRecords: ['BUS-4101', 'BUS-4102', 'BUS-4107'],
    linkCount: 3,
    status: 'IN_PROGRESS',
    totals: { cost: 480000, hours: 0 },
    affectedEntities: ['LIFNR-0000010042', 'LIFNR-0000010067'],
    timeline: 'Jan 14 – Mar 20 (9 weeks)',
    resolution:
      'Approval moved into Ariba, request reference made mandatory on vendor creation, P2P-07 test population re-scoped to all observed bank changes. Four of four subsequent creations conforming.',
  },
  {
    id: 'RP-002',
    title: 'Month-end close depends on one laptop and one person',
    rootCause:
      'The S/4 migration automated four of six reconciliation streams. The remaining two were absorbed by a person running an inherited macro, and because nothing formally changed nobody recorded it. The elevated privilege exists to make the workaround function, so the access finding and the process finding are one finding.',
    upstreamRecords: ['TLM-0103', 'TLM-0104'],
    downstreamRecords: ['BUS-4103'],
    linkCount: 2,
    status: 'IN_PROGRESS',
    totals: { cost: 0, hours: 312 },
    affectedEntities: ['FIN-CLOSE-2026-02', 'LT-FIN-0417'],
    timeline: 'Observed across 14 close cycles',
    resolution:
      'ZFI_ICREC extension scoped for the two uncovered streams. Workbook registered as a controlled asset with a named owner and tested fallback in the interim. SAP_FI_SUPER removal blocked on the authorisation fix.',
  },
  {
    id: 'RP-003',
    title: 'Contract drafting has moved to unsanctioned AI',
    rootCause:
      'The sanctioned CLM platform has no drafting assistant and the commercial team is under deadline pressure. Draft text goes out to consumer AI services and comes back in, so platform metrics look healthy and cycle time has improved — the tool cannot see the part of the process that now happens outside it.',
    upstreamRecords: ['TLM-0105'],
    downstreamRecords: ['BUS-4104', 'BUS-4101'],
    linkCount: 2,
    status: 'OPEN',
    totals: { cost: 0, hours: 0 },
    affectedEntities: ['APP-CLM-01'],
    timeline: 'Jan 6 – Feb 17 (6 weeks observed)',
    resolution:
      'Not yet resolved. Recommendation is to provide the capability inside the tenancy rather than block it — blocking moves the behaviour to personal devices where nothing is observable and the exposure is unchanged.',
  },
  {
    id: 'RP-004',
    title: 'A retired application still carries a live process',
    rootCause:
      'The FY25 rationalisation programme migrated two of three capabilities, booked the saving and closed. The third migration was deferred to an unfunded phase two, an untracked exception kept the application running, and the CMDB was updated to reflect the plan rather than the outcome.',
    upstreamRecords: ['TLM-0107'],
    downstreamRecords: ['BUS-4105'],
    linkCount: 1,
    status: 'IN_PROGRESS',
    totals: { cost: 340000, hours: 0 },
    affectedEntities: ['APP-LEGACY-QMS'],
    timeline: 'Dec 1 – ongoing (86 days)',
    resolution:
      'Remaining quality capability being scoped for migration. The FY25 rationalisation cohort is being re-tested against sign-in telemetry, on the assumption that this is not the only one.',
  },
  {
    id: 'RP-005',
    title: 'A leaver orphaned a step in daily settlement',
    rootCause:
      'A necessary process step ran under a service credential created and personally held by one engineer. Joiner-mover-leaver closed the human account correctly and had no line of sight to the credential the process actually depended on.',
    upstreamRecords: ['TLM-0108', 'TLM-0109'],
    downstreamRecords: ['BUS-4106'],
    linkCount: 2,
    status: 'CLOSED',
    totals: { cost: 0, hours: 0 },
    affectedEntities: ['CHG0041882', 'SRV-APP-14'],
    timeline: 'Oct 17 – Mar 17 (5 months, 7 weeks to close from detection)',
    resolution:
      'Migrated to a managed service principal with a named owner and least-privilege scope. Seven consecutive clean cycles verified in telemetry; monitoring continues for 30 before the finding is retired.',
  },
];

/**
 * Twelve weeks of a discovery programme.
 *
 * The arc is deliberate and it is not the usual one: divergences RISE through the
 * first five weeks because the twin is getting better at seeing, peak, then fall
 * as they are closed. Coverage climbs throughout. Presenting the rise as a problem
 * would be dishonest — it is the instrument coming into focus, and saying so is
 * more persuasive than a line that only ever goes the right way.
 */
/** @type {import('../../schema/types.js').TrendPoint[]} */
export const trend = [
  { period: 'W01', label: 'Jan 5',  periodStart: '2026-01-05', metrics: { coverage: 0.12, divergences: 4,  shadowPaths: 6,  processesMapped: 3,  automationHours: 40,   keyPersonRisk: 12 } },
  { period: 'W02', label: 'Jan 12', periodStart: '2026-01-12', metrics: { coverage: 0.21, divergences: 9,  shadowPaths: 9,  processesMapped: 7,  automationHours: 180,  keyPersonRisk: 12 } },
  { period: 'W03', label: 'Jan 19', periodStart: '2026-01-19', metrics: { coverage: 0.34, divergences: 16, shadowPaths: 14, processesMapped: 12, automationHours: 420,  keyPersonRisk: 11 } },
  { period: 'W04', label: 'Jan 26', periodStart: '2026-01-26', metrics: { coverage: 0.45, divergences: 23, shadowPaths: 17, processesMapped: 17, automationHours: 760,  keyPersonRisk: 11 } },
  { period: 'W05', label: 'Feb 2',  periodStart: '2026-02-02', metrics: { coverage: 0.54, divergences: 27, shadowPaths: 19, processesMapped: 21, automationHours: 1050, keyPersonRisk: 10 } },
  { period: 'W06', label: 'Feb 9',  periodStart: '2026-02-09', metrics: { coverage: 0.61, divergences: 25, shadowPaths: 18, processesMapped: 25, automationHours: 1290, keyPersonRisk: 9  } },
  { period: 'W07', label: 'Feb 16', periodStart: '2026-02-16', metrics: { coverage: 0.67, divergences: 22, shadowPaths: 16, processesMapped: 28, automationHours: 1480, keyPersonRisk: 8  } },
  { period: 'W08', label: 'Feb 23', periodStart: '2026-02-23', metrics: { coverage: 0.72, divergences: 19, shadowPaths: 14, processesMapped: 31, automationHours: 1660, keyPersonRisk: 7  } },
  { period: 'W09', label: 'Mar 2',  periodStart: '2026-03-02', metrics: { coverage: 0.77, divergences: 16, shadowPaths: 12, processesMapped: 34, automationHours: 1810, keyPersonRisk: 6  } },
  { period: 'W10', label: 'Mar 9',  periodStart: '2026-03-09', metrics: { coverage: 0.81, divergences: 13, shadowPaths: 10, processesMapped: 37, automationHours: 1940, keyPersonRisk: 5  } },
  { period: 'W11', label: 'Mar 16', periodStart: '2026-03-16', metrics: { coverage: 0.84, divergences: 11, shadowPaths: 8,  processesMapped: 39, automationHours: 2030, keyPersonRisk: 4  } },
  { period: 'W12', label: 'Mar 23', periodStart: '2026-03-23', metrics: { coverage: 0.86, divergences: 9,  shadowPaths: 7,  processesMapped: 41, automationHours: 2100, keyPersonRisk: 3  } },
];

export default { sources, records, links, clusters, trend };
