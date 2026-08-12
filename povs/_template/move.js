/**
 * Act V — The Move.
 *
 * Everything before this is why. This is what happens on Monday. If the client
 * leaves without a dated, owned first step and a named artefact, the asset failed
 * regardless of how good the proof looked.
 *
 * @type {import('../../schema/types.js').ActMove}
 */
export default {
  // The client changes the inputs live and the outputs move. Let them argue with it —
  // a model they have argued with is a model they have adopted.
  valueModel: {
    inputs: [
      // { id: 'units', label: '', value: 100, unit: '', min: 0, max: 1000, basis: 'where this default came from' },
    ],
    outputs: [
      // { label: '', unit: '', compute: (i) => i.units * 12, note: '' },
    ],
    assumptions: [
      // List every one. The assumption you left out is the one they find in week three.
    ],
  },

  // Phases with decision gates, not a Gantt chart. The gate is the point.
  roadmap: [
    // { name: '', weeks: 'Weeks 1-4', outcome: '', gate: '' },
  ],

  // The most commonly missing beat in this whole format, and the one that converts
  // a pilot into a phase 2. Stated up front, it also stops scope drift.
  successCriteria: [
    // { metric: '', target: '', measuredBy: '', by: '' },
  ],

  nextSteps: [
    // { seq: 1, action: '', owner: 'joint', when: '', artefact: '' },
    // owner is 'client' | 'us' | 'joint'. Every step names the thing that changes hands.
  ],

  operatingModel: {
    dayTwo: '',    // who runs this once the pilot ends — the second question every exec asks
    team: [],      // [{ role: '', fte: 0.5 }]
    runCost: '',
    handover: '',
  },

  ask: '',   // the single thing you want them to say yes to
};
