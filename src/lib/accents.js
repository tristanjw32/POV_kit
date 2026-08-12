/**
 * Tailwind scans source for literal class strings, so `bg-${accent}` silently
 * produces no CSS. Every accent class the app can use is spelled out here and
 * looked up by key.
 */
const ACCENTS = {
  upstream: {
    dot: 'bg-upstream',
    text: 'text-upstream',
    bg: 'bg-upstream',
    bgSoft: 'bg-upstream/10',
    border: 'border-upstream/25',
    ring: 'ring-upstream/20',
    chip: 'bg-upstream/10 text-upstream border-upstream/20',
  },
  downstream: {
    dot: 'bg-downstream',
    text: 'text-downstream',
    bg: 'bg-downstream',
    bgSoft: 'bg-downstream/10',
    border: 'border-downstream/25',
    ring: 'ring-downstream/20',
    chip: 'bg-downstream/10 text-downstream border-downstream/20',
  },
  inference: {
    dot: 'bg-inference',
    text: 'text-inference',
    bg: 'bg-inference',
    bgSoft: 'bg-inference/10',
    border: 'border-inference/25',
    ring: 'ring-inference/20',
    chip: 'bg-inference/10 text-inference border-inference/20',
  },
};

export function accent(key) {
  return ACCENTS[key] ?? ACCENTS.inference;
}

/** Hex values for chart libraries, which need a colour not a class. */
export const ACCENT_VARS = {
  upstream: 'var(--pov-upstream)',
  downstream: 'var(--pov-downstream)',
  inference: 'var(--pov-inference)',
};
