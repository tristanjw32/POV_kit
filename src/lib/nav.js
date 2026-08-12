import { pov, MODULES } from './pov.js';

/**
 * The sidebar is generated from the manifest, grouped by act. Act III expands to
 * whatever proof.views declares; everything else is fixed because the argument has
 * a fixed shape.
 */
export function buildNav() {
  const acts = [
    {
      act: 'I',
      title: 'The Tension',
      items: [
        { id: 'tension', label: 'The problem', icon: 'AlertTriangle' },
        { id: 'idea', label: 'The idea', icon: 'Lightbulb' },
      ],
    },
    {
      act: 'III',
      title: 'The Proof',
      items: pov.proof.views.map((v) => ({ id: v.id, label: v.label, icon: v.icon, badge: v.kind === 'interactive' ? 'AI' : null })),
    },
    {
      act: 'IV',
      title: 'Reality Check',
      items: [
        { id: 'data', label: 'Data required', icon: 'Database' },
        { id: 'security', label: 'Security', icon: 'Lock' },
        MODULES.privacy && { id: 'privacy', label: 'Privacy & ethics', icon: 'UserCheck' },
        { id: 'deployment', label: 'Deployment options', icon: 'Server' },
        { id: 'answers', label: 'Straight answers', icon: 'MessageCircleQuestion' },
        { id: 'limits', label: 'What it does not do', icon: 'CircleSlash' },
        pov.reality.modules?.length && { id: 'modules', label: "What's next", icon: 'Rocket' },
      ].filter(Boolean),
    },
    {
      act: 'V',
      title: 'The Move',
      items: [
        { id: 'value', label: 'Value model', icon: 'Calculator' },
        { id: 'roadmap', label: 'Roadmap & success', icon: 'Map' },
        { id: 'next', label: 'Next steps', icon: 'ArrowRightCircle' },
      ],
    },
  ];

  // Act II is folded into Act I's group — 'the idea' reads as the turn in the
  // same argument rather than a separate chapter.
  return acts;
}

export const allViewIds = () => buildNav().flatMap((g) => g.items.map((i) => i.id));
