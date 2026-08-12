/**
 * Loads the POV named in pov.config.js.
 *
 * import.meta.glob with eager:true lets Vite bundle every POV in povs/ and pick
 * one at build time, so adding a client topic needs no import wiring anywhere.
 */
import { ACTIVE_POV, THEME, MODULES } from '../../pov.config.js';

const manifests = import.meta.glob('../../povs/*/index.js', { eager: true });

const entry = manifests[`../../povs/${ACTIVE_POV}/index.js`];

if (!entry) {
  throw new Error(
    `pov.config.js names ACTIVE_POV = "${ACTIVE_POV}" but povs/${ACTIVE_POV}/index.js does not exist. ` +
      `Available: ${Object.keys(manifests)
        .map((k) => k.split('/')[3])
        .join(', ')}`
  );
}

export const pov = entry.default;
export { THEME, MODULES };

export function applyTheme() {
  const root = document.documentElement;
  root.style.setProperty('--pov-upstream', THEME.upstream);
  root.style.setProperty('--pov-downstream', THEME.downstream);
  root.style.setProperty('--pov-inference', THEME.inference);
}

/** Resolve a source id to its display name and accent token. */
export function sourceOf(id) {
  return pov.domain.sources.find((s) => s.id === id) ?? { id, name: id, accent: 'inference' };
}
