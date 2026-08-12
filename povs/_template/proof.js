/**
 * Act III — The Proof.
 *
 * The rule: at least one surface the client drives themselves. Everything else on
 * this act can be replaced by a screenshot; that surface cannot. It is also where
 * you learn what they will actually pay for, because what they type in is what
 * they care about.
 *
 * @type {import('../../schema/types.js').ActProof}
 */
export default {
  // Built-in kinds render straight from domain.js — you get them free:
  //   summary  — KPI row + trend + distribution + "how this works"
  //   records  — unified cross-source table with search, filter, expandable detail
  //   clusters — root-cause groupings with flow diagrams
  //   lineage  — field-level mapping between sources
  //   interactive — the surface below
  //   compliance — controls mapped to a named standard
  //   modules  — value x ease bubble chart of adjacent capabilities
  //   custom   — your own component in src/components/views/custom/
  views: [
    // {
    //   id: 'summary', label: 'Executive Summary', icon: 'BarChart3', kind: 'summary',
    //   heading: '', sub: '',
    //   questions: ['', '', ''],   // "what does this page answer?" — shown as pills
    // },
  ],

  interactive: {
    kind: 'scenario',
    heading: '',
    prompt: '',        // the invitation, e.g. "Describe a situation from your own operation"
    systemPrompt: '',  // MUST specify an exact JSON contract or the response won't render
    model: 'claude-haiku-4-5-20251001',
    demos: [
      // { id: '', title: '', input: '' },   // 4-6 of these; most clients click rather than type
    ],
    outputSections: [],
  },

  // Show the method openly. Weights that sum to 1 and a stated threshold say
  // "we have thought about being wrong", which is the whole game with a technical buyer.
  methodology: {
    approach: '',
    signals: [
      // { name: '', description: '', weight: 0.4, confidence: 'HIGH' },
    ],
    threshold: 0.55,
    caveat: '',   // where this is weakest. Say it first.
  },

  dataStatement: '',  // exactly what is synthetic and what is real
};
