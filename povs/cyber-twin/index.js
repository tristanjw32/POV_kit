/**
 * "The Twin You Already Own" — cyber telemetry as an operating-model sensor.
 *
 * The seam: the security telemetry plane records what people and systems actually
 * did, at per-event resolution and in real time. The business process record states
 * what they were supposed to have done. Neither side can see the other, and the
 * data that would join them sits behind a governance boundary built for
 * confidentiality, in a team with no incentive to open it.
 *
 * Three commitments run through every act, and anything added here has to honour
 * all three or the argument comes apart:
 *
 *   1. A derived, pseudonymised, read-only view that never leaves the security
 *      tenancy. Hourly batch, no live query path, no write path anywhere.
 *   2. Privacy is Act One of the conversation, not an appendix. No individual-level
 *      output exists, cohorts below five are suppressed in the view definition, and
 *      the analysis layer refuses individual-level requests rather than omitting
 *      the feature.
 *   3. It is a trade with the security function, not an extraction request. They
 *      get back control evidence and a dependency map they cannot currently
 *      produce, and they keep the ability to stop it unilaterally.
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
