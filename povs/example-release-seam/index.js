/**
 * EXAMPLE POV — "Release Seam".
 *
 * The kit's worked reference: a complete, valid manifest that exercises every
 * built-in view kind and the optional privacy module. Run it to see the shell
 * work; read it to see how each field is meant to sound.
 *
 * For real work, copy povs/_template instead. The template is empty on purpose —
 * that is what lets `npm run validate` tell you what is missing and why it matters.
 * Copying a filled manifest and editing it around the edges is how you end up with
 * someone else's argument wearing your client's name.
 *
 * The seam: engineering knows what changed, support knows what broke, and the two
 * facts live in different systems with no shared key.
 */
import meta from './meta.js';
import tension from './tension.js';
import idea from './idea.js';
import proof from './proof.js';
import reality from './reality.js';
import move from './move.js';
import domain from './domain.js';
import privacy from './privacy.js';

export default { meta, tension, idea, proof, reality, move, domain, optional: { privacy } };
