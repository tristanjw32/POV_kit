/** @type {import('../../schema/types.js').PovMeta} */
export default {
  id: 'cyber-twin',
  title: 'The Twin You Already Own',
  tagline: 'Cyber telemetry as an operating-model sensor',
  thesis:
    'Your security stack already records, at per-event resolution and in real time, how the organisation actually works — the highest-fidelity digital twin you will ever own is sitting in your SIEM, mislabelled as threat data.',
  client: 'Generic',
  industry: 'Cross-industry — regulated enterprises with mature security operations',
  audience: ['COO', 'CIO', 'CISO', 'Transformation / AI lead', 'Head of Internal Audit'],
  confidentiality: 'Confidential — prepared for discussion',
  preparedBy: 'AeroSensei',
  version: '0.1',
  date: '2026-08-12',

  readingPaths: [
    {
      id: 'exec',
      label: 'Executive — 6 minutes',
      minutes: 6,
      route: ['tension', 'idea', 'coverage', 'value', 'next'],
    },
    {
      id: 'security',
      label: 'Security & privacy review — 15 minutes',
      minutes: 15,
      route: ['tension', 'planes', 'data', 'security', 'privacy', 'answers', 'limits'],
    },
    {
      id: 'deep',
      label: 'Full review — 30 minutes',
      minutes: 30,
      route: [
        'tension', 'idea', 'coverage', 'observed', 'realities', 'planes',
        'scenario', 'controls', 'data', 'security', 'privacy', 'deployment',
        'answers', 'limits', 'modules', 'value', 'roadmap', 'next',
      ],
    },
  ],
};
