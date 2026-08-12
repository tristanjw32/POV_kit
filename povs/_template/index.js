/**
 * TEMPLATE — copy this directory to povs/<your-slug>/ and fill it.
 *
 *   cp -r povs/_template povs/my-topic
 *   # set ACTIVE_POV = 'my-topic' in pov.config.js
 *   npm run validate
 *
 * Fill in this order. It is the order the argument has to survive:
 *
 *   1. meta.thesis      — if you can't write one sentence, stop. You don't have a POV yet.
 *   2. tension.js       — why this matters, why now, why nobody has fixed it
 *   3. domain.js        — the proof needs data before it needs screens
 *   4. proof.js         — the views, and the one surface the client drives
 *   5. reality.js       — data, security, deployment, straight answers, limits
 *   6. move.js          — value, roadmap, success criteria, next steps
 *
 * Run `npm run validate` after each file. It will tell you what is missing and why
 * it matters. Do not silence a warning you do not understand.
 */
import meta from './meta.js';
import tension from './tension.js';
import idea from './idea.js';
import proof from './proof.js';
import reality from './reality.js';
import move from './move.js';
import domain from './domain.js';

export default { meta, tension, idea, proof, reality, move, domain, optional: {} };
