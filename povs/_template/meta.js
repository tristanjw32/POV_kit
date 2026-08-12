/** @type {import('../../schema/types.js').PovMeta} */
export default {
  id: 'template',
  title: '',        // product/asset name — e.g. "QIS — Quality Intelligence Sensor"
  tagline: '',      // <= 60 chars — e.g. "See across the seam"
  thesis: '',       // ONE sentence. The whole POV. Write this before anything else.
  client: 'Generic',
  industry: '',
  audience: [],     // e.g. ['COO', 'Head of Quality', 'CISO']
  confidentiality: 'Confidential — prepared for discussion',
  preparedBy: '',
  version: '0.1',
  date: '',

  // At least two. An exec who has 5 minutes and a reviewer who has an afternoon
  // are not the same person and should not be given the same route.
  readingPaths: [
    { id: 'exec',  label: 'Executive — 5 minutes', minutes: 5,  route: [] },
    { id: 'deep',  label: 'Full review — 25 minutes', minutes: 25, route: [] },
  ],
};
