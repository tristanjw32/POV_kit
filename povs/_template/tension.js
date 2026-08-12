/**
 * Act I — The Tension.
 *
 * The client must recognise their own situation here, described more precisely
 * than they would describe it themselves. If they don't, nothing downstream lands.
 *
 * @type {import('../../schema/types.js').ActTension}
 */
export default {
  // State the problem the way they would state it, not the way you would sell it.
  headline: '',

  // 2-5 facts. Every one carries a source and a provenance tag. Unsourced numbers
  // are the fastest way to lose a technical audience.
  evidence: [
    // { claim: '', source: '', provenance: 'PUBLIC' },
  ],

  // The forcing function. No trigger means no urgency, and no urgency means
  // "interesting, let's revisit next quarter".
  whyNow: {
    trigger: '',
    window: '',
    consequence: '',
  },

  costOfInaction: '',

  // Answers "if this is so obvious and so valuable, why hasn't someone done it?"
  // Every barrier needs whatsDifferent — otherwise you have argued yourself out of the deal.
  whyItPersists: [
    // { barrier: '', why: '', whatsDifferent: '' },
  ],
};
