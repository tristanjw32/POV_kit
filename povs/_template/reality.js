/**
 * Act IV — The Reality Check.
 *
 * This act is why the asset beats a demo. It answers the questions that get asked
 * after everyone is impressed and the room turns practical.
 *
 * @type {import('../../schema/types.js').ActReality}
 */
export default {
  dataRequired: {
    sources: [],   // usually the same objects as domain.js sources — import them

    // The client scores themselves. A readiness number they generated is one they
    // will act on; a gap list you generated is one they will argue with.
    readiness: [
      // { id: '', question: '', weight: 3, ifNo: '' },
    ],

    // Name the real blocker. It is usually who owns the data, not how to move it.
    // Pretending the hard part is technical when it is political reads as naive.
    hardPart: '',
  },

  security: {
    posture: '',
    standards: [],
    controls: [
      // { id: '', name: '', status: 'LIVE', standard: '', detail: '' },
      // Mix LIVE and PLANNED honestly. An all-green list reads as marketing.
    ],
  },

  // 2-4 options with real downsides. An option with no cons is a pitch.
  deployment: [
    // { name: '', summary: '', timeToLive: '8 weeks', effort: 'MEDIUM',
    //   pros: [], cons: [], bestWhen: '' },
  ],

  // Never call these objections, in the file or in the room. They are the questions
  // you already know are coming; answering them first is a display of confidence.
  // Each answer carries its honest caveat — that is what makes it land.
  straightAnswers: [
    // { tag: 'Commercial', question: '', answer: '', caveat: '' },
  ],

  limitations: [
    // { item: '', why: '', mitigation: '' },
  ],

  // Adjacent capabilities — the value x ease bubble chart. Mark the one this POV
  // demonstrates with isCurrent: true.
  modules: [
    // { id: '', title: '', shortTitle: '', value: 8, ease: 7, weeksToLive: 10,
    //   category: '', problem: '', solution: '' },
  ],
};
