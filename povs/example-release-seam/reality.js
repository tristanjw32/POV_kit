/**
 * EXAMPLE POV — Act IV, the Reality Check.
 *
 * This act is why the asset beats a demo. It answers the questions that get asked
 * after everyone is impressed and the room turns practical — and it answers them
 * before they are asked, which is a different thing from answering them well.
 *
 * @type {import('../../schema/types.js').ActReality}
 */
import { sources } from './domain.js';

export default {
  dataRequired: {
    // The same objects the proof runs on. Importing rather than restating means the
    // two can never drift apart, which they otherwise always do.
    sources,

    // The client scores themselves. A readiness number they generated is one they
    // act on; a gap list you generated is one they argue with.
    readiness: [
      {
        id: 'deploy-register',
        question: 'Is every production change recorded somewhere queryable, with a component and a timestamp?',
        weight: 5,
        ifNo: 'Start here and nowhere else. Without a change record there is nothing to attribute to, and this becomes a six-week logging project before it is an inference project.',
      },
      {
        id: 'ticket-text',
        question: 'Can support ticket bodies and agent comments be exported, not just ticket metadata?',
        weight: 5,
        ifNo: 'Check the API tier rather than assuming. Comment bodies sit behind a higher plan on some desks, and metadata alone will not carry this.',
      },
      {
        id: 'component-vocab',
        question: 'Do engineering and support use recognisably the same words for the parts of the product?',
        weight: 3,
        ifNo: 'Not a blocker. It lowers the component-match signal, which raises the share of tickets that fall below threshold and land in the review queue rather than being attributed automatically.',
      },
      {
        id: 'history',
        question: 'Do you have at least two quarters of both systems retained?',
        weight: 3,
        ifNo: 'Run it forward-only. You lose the ability to show the arc on your own data during the pilot, which is the single most persuasive artefact for the phase-2 decision.',
      },
      {
        id: 'owner',
        question: 'Is there a named person who would own attribution once it works?',
        weight: 4,
        ifNo: 'Settle this before the pilot, not after. An unowned capability across two functions decays inside a quarter no matter how well it performs.',
      },
      {
        id: 'works-council',
        question: 'If support staff are in scope, has the works council or employee representative body been consulted?',
        weight: 4,
        ifNo: 'Consult before any data moves. In the EU this can end the engagement retrospectively, and it is far cheaper to have the conversation with red lines in hand than to have it after an extract.',
      },
    ],

    hardPart:
      'Not the integration — both systems have adequate read APIs and a competent engineer connects them in a fortnight. The hard part is that attribution makes one team\'s work look worse in a number the other team can see. Until someone owns the seam and both directors have agreed what the number is for, the capability gets quietly starved regardless of accuracy. Every failed version of this we have seen died there, not in the data.',
  },

  security: {
    posture:
      'Read-only against both systems, least-privilege tokens scoped to the two projects and one Zendesk view that matter. No write path exists back to either system and none is planned — the asset proposes, a human acts. Ticket text is the sensitive material here, not the release data, and it is handled accordingly: pseudonymised on ingest, retained for the pilot only, never used to train anything.',
    standards: ['SOC 2 Type II', 'ISO/IEC 27001:2022', 'GDPR (Art. 6(1)(f), Art. 35)'],
    controls: [
      {
        id: 'CTL-01',
        name: 'Read-only credentials',
        status: 'LIVE',
        standard: 'ISO 27001 A.5.15',
        detail: 'Jira PAT scoped to two projects; Zendesk token limited to a single view. Neither can write, and both are revocable by the client without our involvement.',
      },
      {
        id: 'CTL-02',
        name: 'Pseudonymisation at ingest',
        status: 'LIVE',
        standard: 'GDPR Art. 32(1)(a)',
        detail: 'Agent and requester identifiers are replaced with stable surrogates before storage. The mapping is held client-side and is not transmitted.',
      },
      {
        id: 'CTL-03',
        name: 'Model calls server-side only',
        status: 'LIVE',
        standard: 'ISO 27001 A.8.24',
        detail: 'No API key reaches the browser. Client-supplied text is delimited as data before it reaches the model, which blunts a pasted prompt-injection payload.',
      },
      {
        id: 'CTL-04',
        name: 'Access audit log',
        status: 'LIVE',
        standard: 'SOC 2 CC6.1',
        detail: 'Every authentication and every model call is logged with the identity, timestamp and outcome. The log is append-only and readable by the client.',
      },
      {
        id: 'CTL-05',
        name: 'Retention and deletion schedule',
        status: 'PLANNED',
        standard: 'GDPR Art. 5(1)(e)',
        detail: 'Automated deletion at pilot end. Currently a manual step on a calendar reminder, which is honest rather than adequate — it becomes a control when it is enforced by the system.',
      },
      {
        id: 'CTL-06',
        name: 'Client-tenancy deployment',
        status: 'PLANNED',
        standard: 'ISO 27001 A.5.23',
        detail: 'Runs in our tenancy during the pilot. The container is built to move and has not yet been deployed into a client subscription, so this is a design intention rather than a demonstrated control.',
      },
      {
        id: 'CTL-07',
        name: 'Penetration test',
        status: 'PLANNED',
        standard: 'SOC 2 CC4.1',
        detail: 'Scheduled before any deployment holding real ticket text. Not yet performed.',
      },
    ],
  },

  deployment: [
    {
      name: 'Hosted pilot — our tenancy',
      summary:
        'We run it, you connect two read-only tokens and a distribution list. Nothing is installed on your side and no infrastructure ticket is raised.',
      timeToLive: '2 weeks',
      effort: 'LOW — one engineer for two days on your side, mostly credential approvals',
      pros: [
        'Fastest route to seeing it against your own data',
        'No change request, no infrastructure queue',
        'We absorb the operating cost during the pilot',
      ],
      cons: [
        'Your ticket text sits in our tenancy for the pilot duration, which for some legal teams ends the conversation on its own',
        'Requires a data processing agreement before any extract',
        'Not a path to production — a successful pilot means a migration, not a switch',
      ],
      bestWhen: 'You want an answer this quarter and the ticket data is not commercially sensitive.',
    },
    {
      name: 'Client tenancy',
      summary:
        'The container runs in your cloud subscription against your own systems. We deploy it, hand over the keys, and never hold your data at any point.',
      timeToLive: '6 weeks',
      effort: 'MEDIUM — platform team involvement for provisioning and network review',
      pros: [
        'No customer data leaves your boundary',
        'Straight path from pilot to production, same artefact',
        'Your security review happens once, at the start, rather than twice',
      ],
      cons: [
        'Blocked behind whatever your platform onboarding takes, which is usually longer than the build',
        'You own the run cost and the on-call from day one',
        'Model access still requires an egress path, which some networks make genuinely difficult',
      ],
      bestWhen: 'Ticket text is sensitive, or you already know a successful pilot has to become production.',
    },
    {
      name: 'Air-gapped, self-hosted model',
      summary:
        'Everything inside your perimeter including the model. No external calls at any point in the pipeline.',
      timeToLive: '12 weeks',
      effort: 'HIGH — GPU capacity, model ops capability, and a longer accuracy tuning cycle',
      pros: [
        'No data leaves the perimeter under any circumstances',
        'Removes the third-party model from the compliance conversation entirely',
        'Viable in environments where the other two options are simply not permitted',
      ],
      cons: [
        'Component-match accuracy drops materially with a smaller self-hosted model, and that is the signal doing most of the work',
        'You need model-ops capability you may not have and will have to keep',
        'Longest path to any evidence at all — three months before the first attributed link',
      ],
      bestWhen: 'Regulatory or contractual constraints rule out external model calls, and you have the platform capability to carry it.',
    },
  ],

  straightAnswers: [
    {
      tag: 'Technical',
      question: 'How accurate is it, really?',
      answer:
        'On this synthetic set the threshold is set so that asserted links are right about nine times in ten, and roughly a quarter of tickets fall below threshold and are left unattributed. That trade is deliberate — an unattributed ticket costs a review, a wrongly attributed one costs an engineer\'s trust, and you only get to lose that once.',
      caveat:
        'Those numbers are from constructed data and you should treat them as an illustration of the shape, not a forecast. Your real accuracy depends almost entirely on how consistently your agents name product areas in prose, which we cannot see until we run it on your tickets.',
    },
    {
      tag: 'Technical',
      question: 'What happens when two releases touch the same component in the same week?',
      answer:
        'It ranks them and shows the scores. Where the top two are close it says so explicitly rather than picking, and the ticket goes to the review queue.',
      caveat:
        'This is the method\'s weakest case, and it is most common in exactly the busy weeks when you most want an answer. Expect the review queue to be longest during your worst weeks.',
    },
    {
      tag: 'Commercial',
      question: 'Why not just buy this? Someone must sell it.',
      answer:
        'Several vendors sell adjacent things — incident correlation, deploy tracking, support analytics — and if one of them already spans both of your systems you should buy it. What they generally do not do is read the agent narrative to infer the component, because that requires understanding your product vocabulary specifically.',
      caveat:
        'This is a genuine build-versus-buy question and we would rather you asked it now than in month four. If your ticket volume is under a few hundred a week, the honest answer may be that the weekly meeting is cheaper than either.',
    },
    {
      tag: 'Commercial',
      question: 'What does it cost to run once the pilot ends?',
      answer:
        'The model calls are the only variable cost and they are small — inference on a week of tickets is measured in single-digit dollars at this volume. The real cost is the half-day a week someone spends on the review queue.',
      caveat:
        'That half-day is not optional and it does not shrink much with volume. If nobody has that half-day, the capability degrades to an unread dashboard within a quarter, which is worse than not having built it.',
    },
    {
      tag: 'Legal',
      question: 'Is this monitoring our support staff?',
      answer:
        'No, and it is built so that it cannot be. Agent identifiers are pseudonymised at ingest, nothing is aggregated by agent, and no output is per-person. Refusing to produce agent-level metrics is a stated red line, not a configuration option.',
      caveat:
        'A red line in a document is not a technical guarantee. If your works council wants that assurance enforced rather than promised, the client-tenancy deployment is the only version where you can verify it yourself.',
    },
    {
      tag: 'Legal',
      question: 'Does customer data go to a model provider?',
      answer:
        'In the hosted and client-tenancy options, ticket text is sent to the model provider under a zero-retention arrangement and is not used for training. In the air-gapped option nothing leaves your perimeter at all.',
      caveat:
        'Zero-retention is contractual, not physical. If your position is that customer text must never traverse a third party under any terms, only the air-gapped option satisfies that, and you should read its accuracy cons carefully before choosing it.',
    },
    {
      tag: 'Organisational',
      question: 'Engineering will say support is blaming them. How do you handle that?',
      answer:
        'By making the mechanism the output rather than the verdict. A link says what happened and why, in language an engineer can disagree with specifically — and disagreement is a useful signal we feed back into the weights.',
      caveat:
        'This helps and does not solve it. If attribution numbers get used in performance conversations the capability will be resisted and eventually worked around, and no amount of careful phrasing survives that.',
    },
    {
      tag: 'Technical',
      question: 'What about incidents from things that never went through a release?',
      answer:
        'Invisible to it. Emergency fixes applied directly, third-party outages, config changes made in a console — none of those are in the release register, so none can be attributed.',
      caveat:
        'This is a real and permanent gap, not a roadmap item. If a large share of your incidents come from outside the register, fix that first and this becomes worth doing afterwards.',
    },
  ],

  limitations: [
    {
      item: 'It does not detect anything in real time',
      why: 'It reads records after they exist. The first ticket still has to be written by a customer who has already been affected.',
      mitigation: 'Pair it with whatever alerting you already run. This shortens the search after detection; it does not move detection earlier.',
    },
    {
      item: 'It cannot see changes outside the release register',
      why: 'Emergency fixes, console config changes and third-party outages leave no record it reads.',
      mitigation: 'Both categories can be brought in later via audit logs, but that is a separate integration and should not be assumed in a pilot scope.',
    },
    {
      item: 'It does not prove causation',
      why: 'The link is an inference from correlation, timing and language. It is a well-argued hypothesis, not an experiment.',
      mitigation: 'Every link states what would confirm it and what argues against it, so the engineer knows which check to run rather than being asked to trust a score.',
    },
    {
      item: 'Accuracy degrades where product vocabulary is inconsistent',
      why: 'Component match carries 30% of the weight and depends on agents naming product areas recognisably.',
      mitigation: 'The review queue absorbs the difference — this shows up as a larger queue rather than as wrong answers, which is the failure mode we chose.',
    },
    {
      item: 'It says nothing about customers who never write in',
      why: 'The downstream side of the seam is the ticket desk. Silent churn leaves no ticket.',
      mitigation: 'Named in the modules list as a separate capability with a different data source. Do not let a pilot quietly acquire it as an expectation.',
    },
  ],

  // Adjacent capabilities — the value x ease bubble chart. The one this POV
  // demonstrates is marked isCurrent so it renders solid among the outlines.
  modules: [
    {
      id: 'attribution',
      title: 'Release attribution',
      shortTitle: 'Attribution',
      value: 9,
      ease: 7,
      weeksToLive: 8,
      category: 'Core',
      isCurrent: true,
      problem: 'Nobody can say which change caused which ticket without a meeting and eleven days.',
      solution: 'Score every ticket against the release window and assert links above a stated confidence.',
    },
    {
      id: 'merge-risk',
      title: 'Risk scoring at merge time',
      shortTitle: 'Merge risk',
      value: 8,
      ease: 5,
      weeksToLive: 14,
      category: 'Prevention',
      problem: 'Risk is assessed by the author, before the fact. Both expensive clusters here were logged as low risk.',
      solution: 'Score a proposed change against what happened the last forty times something similar shipped to that component.',
    },
    {
      id: 'blast-radius',
      title: 'Blast radius reconstruction',
      shortTitle: 'Blast radius',
      value: 7,
      ease: 6,
      weeksToLive: 10,
      category: 'Response',
      problem: 'Counting affected accounts is manual, and it is the first question an executive asks.',
      solution: 'Reconstruct the exposed population from the flag cohort and the ticket organisations.',
    },
    {
      id: 'docs-gaps',
      title: 'Documentation gap detector',
      shortTitle: 'Docs gaps',
      value: 5,
      ease: 8,
      weeksToLive: 6,
      category: 'Support',
      problem: 'Agents answer from memory where documentation is silent, as in the undocumented import limit here.',
      solution: 'Surface the questions agents answer without a documentation source to cite.',
    },
    {
      id: 'silent-churn',
      title: 'Silent churn early warning',
      shortTitle: 'Churn signal',
      value: 8,
      ease: 3,
      weeksToLive: 20,
      category: 'Commercial',
      problem: 'The costly customers are the ones who reduce usage and never write in.',
      solution: 'Join usage decay to release windows to find the impact that never became a ticket.',
    },
  ],
};
