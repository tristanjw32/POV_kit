/**
 * EXAMPLE POV — metadata.
 *
 * This manifest is the kit's worked reference. It is a complete, valid POV that
 * exercises every built-in view kind and the optional privacy module, so the shell
 * can be run and read before you write anything of your own.
 *
 * It is not a client asset. Copy povs/_template for real work — the template is
 * empty on purpose, so the validator can tell you what is missing. Copy from here
 * when you want to see how a field is meant to read.
 *
 * @type {import('../../schema/types.js').PovMeta}
 */
export default {
  id: 'example-release-seam',
  title: 'Release Seam — worked example',
  tagline: 'What shipped, and what it cost you to find out',
  thesis:
    'Your support desk already knows which release broke what, but the evidence is written in prose in one system and the cause is written in fields in another, so nobody joins them until a customer forces it.',
  client: 'Generic',
  industry: 'Software & technology',
  audience: ['COO', 'VP Engineering', 'VP Customer Support', 'Head of Product Operations'],
  confidentiality: 'Example asset — synthetic data, safe to share',
  preparedBy: 'POV Kit',
  version: '1.0',
  date: '2026-08-12',

  // Two audiences, two routes. An exec with six minutes and a reviewer with an
  // afternoon should not be handed the same path through the same argument.
  readingPaths: [
    {
      id: 'exec',
      label: 'Executive — 6 minutes',
      minutes: 6,
      route: ['tension', 'idea', 'summary', 'value', 'next'],
    },
    {
      id: 'practitioner',
      label: 'Engineering & support — 15 minutes',
      minutes: 15,
      route: ['tension', 'idea', 'summary', 'records', 'clusters', 'lineage', 'scenario', 'data', 'limits'],
    },
    {
      id: 'full',
      label: 'Full review — 30 minutes',
      minutes: 30,
      route: [
        'tension', 'idea', 'summary', 'records', 'clusters', 'lineage', 'scenario', 'change',
        'data', 'security', 'privacy', 'deployment', 'answers', 'limits', 'modules',
        'value', 'roadmap', 'next',
      ],
    },
  ],
};
