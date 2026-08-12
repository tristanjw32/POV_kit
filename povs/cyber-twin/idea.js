/** @type {import('../../schema/types.js').ActIdea} */
export default {
  insight:
    'Security telemetry was collected to answer one question — did something bad happen — and it answers a different one far better. Every authentication, process execution, file write and SaaS object operation is a record of work being done. Stitched into sequences and given business meaning, that exhaust is a behavioural model of the enterprise with three properties no purpose-built twin can match: it is already complete across the managed estate, it is already real-time, and it is already paid for. The reason nobody uses it this way is not technical. It is that the data sits behind a governance boundary built for confidentiality, in a team with no incentive to open it, described in a vocabulary with no business meaning — and until language models could read that vocabulary, there was no way across.',

  whatChanges: [
    {
      from: 'A process model that describes how work was designed to happen',
      to: 'A model of how work actually happens, refreshed hourly, including the parts that leave the system of record',
    },
    {
      from: 'Instrumenting systems one at a time to produce event logs, at 6–12 months per system',
      to: 'Reading the telemetry that already spans every managed endpoint, identity and SaaS application',
    },
    {
      from: 'Controls attested against the population that has records',
      to: 'Controls tested against the population that actually exists, including the paths that generate no record',
    },
    {
      from: 'Shadow IT discovered by survey, and shadow process not discovered at all',
      to: 'Both observed directly, with the business activity they support identified rather than just the tool',
    },
    {
      from: 'AI deployment scoped against documented process, and surprised by reality in production',
      to: 'AI deployment scoped against observed process, with the exception paths visible before anything is automated',
    },
  ],

  howItWorks: [
    {
      title: 'Ingest',
      detail:
        'Read-only derived views over telemetry that already exists. Pseudonymised at the boundary, never leaving the security tenancy, with no live query path into the SOC platform.',
    },
    {
      title: 'Stitch',
      detail:
        'Events are resolved into activity sequences by identity, asset, session and object reference — turning a million disconnected records into a few thousand recognisable pieces of work.',
    },
    {
      title: 'Interpret',
      detail:
        'A language model reads the free text telemetry is full of — file names, command lines, app names, subjects — and proposes which business activity each sequence represents, with a confidence score.',
    },
    {
      title: 'Compare',
      detail:
        'Observed activity is set against the documented process and the system of record. Where they disagree is the output: shadow paths, orphaned steps, partial automation, controls tested against the wrong population.',
    },
  ],

  notThis: [
    'Not employee monitoring. No individual-level output exists in the system, and productivity, presence and performance metrics are explicit red lines rather than features we chose to leave out.',
    'Not a SIEM, a UEBA tool, or an insider-threat capability. It does not detect attacks, it does not raise security alerts, and it is not on the incident response path.',
    'Not a replacement for process mining where you already have clean ERP event logs. Where the process lives inside one system, mine that system — this is for the work that spans systems and leaves them.',
    'Not real-time. It runs on hourly batch by design, because a live query path into the security platform is a risk nobody needs to take for an operating-model question.',
    'Not a control framework or an audit opinion. It produces evidence that people who own controls and audits can use; it does not form a view on their behalf.',
  ],
};
