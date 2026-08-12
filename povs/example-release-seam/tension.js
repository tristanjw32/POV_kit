/**
 * EXAMPLE POV — Act I, the Tension.
 *
 * Note the shape rather than the words. The client has to recognise their own
 * situation here, described more precisely than they would describe it themselves.
 * Every claim carries a source and a provenance tag; every barrier carries a
 * whatsDifferent, because naming a problem without naming what changed leaves the
 * room exactly where it started.
 *
 * @type {import('../../schema/types.js').ActTension}
 */
export default {
  headline:
    'Support knows what broke. Engineering knows what changed. It takes two weeks and an angry customer to put those two facts in the same room.',

  evidence: [
    {
      claim:
        'Change-related incidents are the largest single category of service disruption, and the lag between the change and its attribution is where most of the cost sits.',
      source: 'Illustrative, drawn from the pattern common to public post-incident reviews',
      provenance: 'MODELLED',
    },
    {
      claim:
        'In this dataset, the median time from first customer ticket to correct attribution was 14.6 days at its worst — long enough for the same defect to reach eight more customers.',
      source: 'domain.trend, W04',
      provenance: 'SYNTHETIC',
    },
    {
      claim:
        'The two highest-cost clusters were both introduced by changes explicitly assessed as low risk at merge time: a flag flip with no code, and an internal refactor.',
      source: 'domain.clusters CL-01, CL-02 — customfield_10042 on both releases',
      provenance: 'SYNTHETIC',
    },
    {
      claim:
        'The signal that identified both was free text written by a support agent, in a field no dashboard reads.',
      source: 'domain.records — Zendesk first-comment narratives',
      provenance: 'SYNTHETIC',
    },
  ],

  whyNow: {
    trigger:
      'Deploy frequency has risen faster than the ability to attribute consequences to deploys. Teams shipping daily are still reconciling weekly, by hand, in a meeting.',
    window:
      'Until the next reorganisation of either function. Both sides currently agree there is a problem, which is a condition that does not survive a change of leadership on either side.',
    consequence:
      'Attribution stays manual and stays slow. The cost is not the incident, which is unavoidable; it is the eleven days between the first ticket and the fix, during which the same defect keeps reaching customers.',
  },

  costOfInaction:
    'On this dataset, roughly $191k per quarter in rework, credits and manual re-invoicing, plus 268 support hours — before counting the customers who did not write in and simply used the product less.',

  whyItPersists: [
    {
      barrier: 'The evidence is unstructured on one side and structured on the other',
      why:
        'Release data is fields — component, commit range, flag state. Support data is prose written under time pressure. Joining them needs something that reads the prose, and until recently that meant a human reading every ticket.',
      whatsDifferent:
        'Language models read the prose at the volume support generates it, and cheaply enough to run on every ticket rather than on a sample.',
    },
    {
      barrier: 'The two systems have no shared key',
      why:
        'A deploy knows its component. A ticket knows a customer and a subject line. Nothing in the ticket names the component, so no join exists to write — which is why every integration attempt has stalled at the data model.',
      whatsDifferent:
        'The component is named implicitly in the agent narrative. Inferring the key rather than requiring it removes the blocker that stopped the last three attempts.',
    },
    {
      barrier: 'Nobody owns the seam',
      why:
        'Engineering is measured on delivery, support on resolution time. Attribution is work that makes one team look worse and neither team look better, so it lands with whoever is most annoyed that week.',
      whatsDifferent:
        'Nothing technical. This is why the deployment section names an owner and the roadmap has a gate on it — an unowned capability here decays within a quarter regardless of how well it works.',
    },
  ],
};
