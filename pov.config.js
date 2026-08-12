/**
 * Which POV this instance serves.
 *
 * One shell, many fills. Each client topic lives in povs/<slug>/ and is selected
 * here. Fork the content per prospect; never fork the shell.
 *
 * Ships pointing at the worked example so a fresh clone runs. Change this to your
 * own slug — and copy povs/_template rather than the example, so the validator can
 * tell you what is still missing.
 */
export const ACTIVE_POV = 'example-release-seam';

/** Theme tokens. Two accents — one per side of the seam — plus a colour for the inference itself. */
export const THEME = {
  // Named for the parties, not the hue. Changing a client's colour should be a
  // one-line edit here, never a search-and-replace through components.
  upstream: '#0F766E',
  downstream: '#4338CA',
  inference: '#7C3AED',
};

/**
 * Feature switches.
 *
 * Only switches that actually gate something belong here. A flag that quietly does
 * nothing is worse than no flag, because someone sets it and waits for a page that
 * is never going to appear.
 */
export const MODULES = {
  // Adds the Privacy & ethics page in Act IV. Requires optional.privacy in the
  // manifest — turn it on whenever the POV touches personal, behavioural or
  // employee data. In the EU that is a gating conversation, not an FAQ item.
  privacy: true,
};

/**
 * Three things that were once switches here and are not, because the manifest
 * already carries them better:
 *
 *   regulatory   — a named regime driving the decision is an Act III view of
 *                  kind 'compliance', configured with the standard and its
 *                  obligations. See the example's 'change' view.
 *   buildVsBuy   — "why not just buy this" is a straight answer, tagged
 *                  'Commercial'. It belongs in the run of questions you are
 *                  actually asked, not on a page of its own where it reads
 *                  defensively.
 *   caseEvidence — prior engagements you are allowed to name have no renderer
 *                  yet. Add one as a custom view when a POV genuinely needs it.
 */
