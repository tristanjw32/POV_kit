/**
 * EXAMPLE POV — Act II, the Idea.
 *
 * One reframe, four steps. The sentence someone repeats to a colleague who was not
 * in the room is the only part of an asset that travels, so it has to be here and
 * it has to be short.
 *
 * @type {import('../../schema/types.js').ActIdea}
 */
export default {
  insight:
    'The attribution problem is usually treated as a data-integration problem, and that framing is why it has never been solved: there is no shared key to integrate on, so every attempt stalls at the schema. But the key is not missing — it is written in prose, in the agent\'s first comment, by someone who already worked out which part of the product was misbehaving. The join is an inference, not a lookup. Once you accept that, the work stops being a pipeline project and becomes a reading problem, and reading at volume is the one thing that got dramatically cheaper in the last two years.',

  whatChanges: [
    {
      from: 'A weekly meeting reconciles tickets against releases by hand',
      to: 'Every ticket is scored against the release window on arrival, and the meeting reviews the exceptions',
    },
    {
      from: 'Attribution takes eleven days and an escalation',
      to: 'Attribution is proposed within the hour, with a confidence and a stated mechanism',
    },
    {
      from: 'Risk is assessed at merge time by the person who wrote the change',
      to: 'Risk is assessed against what actually happened the last forty times a change like this shipped',
    },
    {
      from: 'Support tells engineering something is wrong',
      to: 'Support tells engineering which change is wrong, and can show the reasoning',
    },
  ],

  // Exactly four. Four verbs is the limit of what someone repeats accurately after
  // seeing it once, and this list is the thing they will repeat.
  howItWorks: [
    {
      title: 'Extract',
      detail: 'Pull releases and tickets from their own systems, read-only, keeping every native field name intact.',
    },
    {
      title: 'Read',
      detail: 'Parse the agent narrative for the component, the symptom and the timing the customer describes.',
    },
    {
      title: 'Infer',
      detail: 'Score each ticket against the releases in its window and assert a link only above a stated confidence.',
    },
    {
      title: 'Explain',
      detail: 'Return the causal chain in plain language, so the engineer can agree or disagree with the reasoning rather than the number.',
    },
  ],

  notThis: [
    'This is not observability. It reads records after the fact; it does not instrument anything or sit in the request path.',
    'This is not a replacement for post-incident review. It shortens the search, it does not draw the conclusion.',
    'This is not automated rollback. Nothing here takes an action on a production system.',
    'This is not a support quality tool. It does not score agents, and the deployment section makes that a red line rather than a promise.',
  ],
};
