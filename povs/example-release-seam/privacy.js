/**
 * EXAMPLE POV — the optional privacy module.
 *
 * Included because this POV reads text written by named support agents about
 * named customers. That makes it a works-council conversation in the EU, and a
 * works-council conversation is a gate, not an FAQ item — it can end an
 * engagement retrospectively, after the architecture everyone liked is built.
 *
 * Switched on via MODULES.privacy in pov.config.js.
 *
 * @type {import('../../schema/types.js').PrivacyModule}
 */
export default {
  posture:
    'Two categories of personal data are in scope and they are not equivalent. Customer identifiers in ticket bodies are incidental to the purpose and are removed. Agent identifiers are the sensitive category, because a system that reads what agents write could trivially be turned into a system that measures how agents write — and the fact that we do not intend to do that is worth less than the fact that we have built so that we cannot.',

  lawfulBasis:
    'Legitimate interest under GDPR Art. 6(1)(f): identifying which software change caused a customer-visible defect is a necessary quality-assurance activity, and the processing is limited to what that requires. The balancing test turns on agent data specifically, which is why pseudonymisation happens at ingest rather than at presentation — the interest does not extend to anything that would identify an individual agent, so neither does the data. A DPIA under Art. 35 is warranted on the basis that the source material is unstructured text about identifiable people, and should be completed before the first extract rather than during the pilot.',

  regimes: [
    {
      name: 'GDPR (EU/UK)',
      applies:
        'Ticket bodies contain customer names, contact details and free text written by identifiable employees. Both data subjects are covered.',
      treatment:
        'Legitimate interest with a documented balancing test, pseudonymisation at ingest, purpose limitation stated in the DPA, and deletion at pilot end. DPIA completed before extraction.',
    },
    {
      name: 'Works council / employee representation',
      applies:
        'In Germany, the Netherlands, France and similar regimes, systems capable of monitoring employee performance require consultation regardless of intent.',
      treatment:
        'Consult before any extract. Bring the red lines below as written commitments; the technical claim that no per-agent output exists is far more persuasive than an assurance that none is intended.',
    },
    {
      name: 'CCPA/CPRA (California)',
      applies:
        'Where ticket bodies contain personal information of California residents, as a service-provider processing activity.',
      treatment:
        'Covered by existing service-provider terms. No sale or sharing; no cross-context behavioural use; processing limited to the stated business purpose.',
    },
    {
      name: 'Model provider terms',
      applies:
        'Ticket text sent for inference in the hosted and client-tenancy deployment options.',
      treatment:
        'Zero-retention arrangement, no training use. Where that is contractually insufficient for the client, the air-gapped option is the only one that satisfies the requirement.',
    },
  ],

  safeguards: [
    {
      technique: 'Pseudonymisation at ingest',
      appliedTo: 'Agent identifiers, requester names, email addresses',
      effect:
        'Stable surrogates replace identifiers before storage. Re-identification requires a mapping held client-side that is never transmitted, so the processing system cannot perform it.',
    },
    {
      technique: 'Entity redaction',
      appliedTo: 'Free-text bodies and agent comments',
      effect:
        'Names, phone numbers, addresses and account numbers are stripped from the text before inference. The component and symptom signal survives redaction; the identity does not.',
    },
    {
      technique: 'No per-agent aggregation',
      appliedTo: 'The data model itself',
      effect:
        'No table, view or output is keyed by agent. Producing an agent-level metric would require a schema change, not a configuration change — which is what makes the red line checkable.',
    },
    {
      technique: 'Purpose-limited retention',
      appliedTo: 'All ingested records',
      effect:
        'Deleted at pilot end. Currently enforced by a scheduled manual step, which is why the corresponding security control is labelled PLANNED rather than LIVE.',
    },
    {
      technique: 'Server-side inference with delimited input',
      appliedTo: 'Every model call',
      effect:
        'No key reaches the browser, and client-supplied text is wrapped as data rather than instruction, which blunts a prompt-injection payload pasted into the interactive surface.',
    },
  ],

  stakeholders: [
    {
      group: 'Works council / employee representatives',
      concern:
        'A system that reads everything support agents write is one configuration change away from grading them, and the assurance that it will not is exactly what they have heard before.',
      response:
        'Show the red lines as commitments in the contract, and show that per-agent output requires a schema change rather than a setting. Offer the client-tenancy deployment so the claim is verifiable by their own people rather than trusted.',
    },
    {
      group: 'Data protection officer',
      concern:
        'Unstructured text about identifiable people, processed by a third-party model, under legitimate interest rather than consent.',
      response:
        'DPIA before the first extract, documented balancing test, pseudonymisation at ingest rather than at presentation, and a retention schedule with a date on it.',
    },
    {
      group: 'Support leadership',
      concern:
        'That attribution numbers become a stick, and agents start writing defensively — which would destroy the signal the whole method depends on.',
      response:
        'The dependency runs the other way and is worth stating plainly: candid agent narratives are the input. A system that changes how agents write degrades itself, so its own accuracy is the argument against misusing it.',
    },
    {
      group: 'Engineering leadership',
      concern: 'That links become a blame record used in performance conversations.',
      response:
        'Links are held against components, not authors, and no output names an individual engineer. Disputes are logged as signal for the weights rather than as exceptions against a person.',
    },
    {
      group: 'Customer-facing legal',
      concern: 'Customer text traversing a third-party model under an agreement the customer never saw.',
      response:
        'Zero-retention terms, redaction before inference, and the air-gapped option where a client position rules out external processing entirely.',
    },
  ],

  redLines: [
    'No per-agent metrics, rankings or quality scores will be produced, in any deployment, at any price.',
    'No output will name an individual engineer as the cause of a defect.',
    'Ticket text will not be used to train or fine-tune any model, ours or a provider\'s.',
    'No data will be extracted before the DPIA is complete and, where applicable, the works council has been consulted.',
    'Nothing here writes back to a production system or takes an automated action on one.',
    'If the capability is used in a performance process, we will say so publicly and withdraw from the engagement.',
  ],
};
