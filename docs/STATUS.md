# Status

**Last updated:** 2026-08-12

Where the kit actually is, so the next session doesn't have to reverse-engineer
it. Update this when the picture changes, not when individual edits land.

---

## Summary

The kit is **complete and proven**. It was scaffolded on 2026-08-12 and finished
the same day: dependencies installed, every known inconsistency resolved, a worked
example POV written, and the whole thing run end to end for the first time.

`npm run check` is clean. `npm run build` succeeds. All 18 views across the five
acts render. The production server starts, serves, and enforces its guards.

The first client POV — **`cyber-twin`** — is now complete as well. Both POVs
validate clean and render all 18 views. `ACTIVE_POV` currently points at
`cyber-twin`; switch it to `example-release-seam` for the worked reference.

---

## Built

| Piece | Files | State |
|---|---|---|
| Contract | `schema/types.js` | Complete — every act, the domain model, optional modules, `SCHEMA_VERSION 1.0.0` |
| Validator | `schema/validate.js` | Complete — errors + craft-note warnings across all five acts, referential integrity across the domain model, view-kind and KPI-key checks |
| Validator CLI | `scripts/validate.mjs` | Complete — active POV, named slug, or `--all` |
| Smoke test | `scripts/smoke.mjs` | Complete — renders every view in Node via Vite SSR, no browser required |
| App shell | `src/App.jsx`, `src/store.js`, `src/lib/*` | Complete — glob-based POV loader, zustand store with scenario injection, generated nav, accent tokens, brace-counting JSON extractor |
| Act components | `src/components/acts/*` (4 files) | Complete — Tension, Idea, Reality (6 exports), Move (3 exports) |
| Layout | `src/components/layout/*`, `src/components/shared/Primitives.jsx` | Complete |
| View kinds | `src/components/views/*` (7 files) | Complete — summary, records, clusters, lineage, interactive, compliance, modules |
| Custom views | `src/components/views/custom/` | Complete — auto-discovered by filename, no registration step |
| Template | `povs/_template/` (8 files) | Complete — copy-to-start, empty on purpose |
| Worked example | `povs/example-release-seam/` (9 files) | Complete — validates clean, exercises every view kind and the privacy module |
| Server | `server/serve.js` | Complete — magic-link auth, HMAC sessions, rate limiting, audit log, CSP + security headers, model proxy, scanner-safe confirm page |
| Build manual | `AGENT.md` | Complete |
| Concept / design docs | `README.md`, `docs/CONCEPT.md`, `docs/DESIGN.md`, `docs/STATUS.md` | Complete |

### Verified on 2026-08-12

- `npm install` — 84 packages, **0 vulnerabilities**
- `npm run validate` — clean on the example, 45 errors on the blank template (the
  feedback loop works in both directions)
- `npm run smoke` — 18/18 views render with distinct content; all four value-model
  compute functions return numbers
- `npm run build` — succeeds, 1.3 MB / 360 kB gzipped
- `npm run serve` — starts, warns correctly when auth is open, serves the SPA and
  its assets with the right MIME types, applies all six security headers, returns
  the SPA shell rather than a file for path-traversal attempts, and refuses the
  model endpoint cleanly when `ANTHROPIC_API_KEY` is unset

---

## Decisions taken

The five inconsistencies the previous status recorded are resolved. Each needed a
choice, not just a fix.

| # | Was | Resolved |
|---|---|---|
| 1 | `vite.config.js` set `base: '/app/'` for static landing/report pages that were never built, and `public/` was empty | **Dropped the prefix.** The React app is the whole asset and is served at the root. The server's vestigial `/app` strip went with it. `public/` kept with a `.gitkeep` for future assets |
| 2 | `package.json` had a `lint` script with no eslint dependency or config | **Dropped the script.** The validator and the smoke test are the real quality gates; a misconfigured lint is worse than none. Add eslint deliberately if the repo grows contributors |
| 3 | `.gitignore` un-ignored a `.env.example` that did not exist | **Written**, from the env table in `README.md`, with the warning about open auth |
| 4 | `MODULES.privacy = true` with no privacy content in the active POV | **Resolved by the example**, which has a full privacy module. See below for what happened to the other three switches |
| 5 | `types.js` pointed custom views at a directory that did not exist | **Created**, with a README, and wired to auto-discover by filename via `import.meta.glob` — so adding a custom view needs no edit to `App.jsx` |

Three further decisions taken while finishing:

- **`MODULES` reduced to `privacy` alone.** `regulatory`, `buildVsBuy` and
  `caseEvidence` were declared but wired to nothing. A flag that silently does
  nothing is a trap — someone sets it and waits for a page that never appears. A
  named regime is now an Act III `compliance` view; build-vs-buy is a straight
  answer tagged `Commercial`. Both read better inside the argument than on a page
  of their own. `pov.config.js` records why.
- **Vite patched 8.0.3 → 8.2.1** for a high-severity path-traversal advisory in
  the dev server, pinned exactly. Audit is now clean.
- **A worked example was added rather than making the template validate.** Filling
  the template with schema-valid placeholder content would make `validate` report
  "clean" on a POV that says nothing, destroying the feedback loop. The template
  stays empty; the example carries the reference.

---

## `povs/cyber-twin/` — the first client POV

**"The Twin You Already Own"** — thesis: your security stack already records, at
per-event resolution and in real time, how the organisation actually works; the
highest-fidelity digital twin you will ever own is sitting in your SIEM,
mislabelled as threat data. Generic (unbranded), cross-industry, aimed at
COO / CIO / CISO / transformation lead / internal audit.

Complete as of 2026-08-12. Validates clean, renders all 18 views.

**Three commitments run through every act.** Anything added later has to honour all
three or the argument comes apart — they are recorded at the top of `index.js`:

1. A derived, pseudonymised, read-only view that never leaves the security
   tenancy. Hourly batch, no live query path, no write path.
2. Privacy is Act One, not an appendix. No individual-level output, cohorts below
   five suppressed in the view definition, and the analysis layer refuses
   individual-level requests rather than omitting the feature.
3. It is a trade with the security function, not an extraction request.

Two consequences worth knowing before editing it:

- **Deployment options differ on operating model, not architecture.** The usual
  our-tenancy / client-tenancy / air-gapped trio does not apply, because commitment
  1 fixes where this runs. The three options differ on who operates it and where
  the *model* runs. An option that moved data outside the boundary would be easier
  to sell and would dismantle the argument.
- **Success criteria cannot use divergence count.** The trend rises through week
  five as coverage improves, then falls — that is the instrument coming into focus
  and it is the honest shape. Criteria key off coverage, precision and closure
  instead. A "reduce divergences" target would make week five read as failure.

Fixed while completing it: `LK-010` cited `TLM-0109` (the settlement post-change
observation) as evidence for a claim about procurement approval traffic. It passed
every referential check and was still wrong. A new `TLM-0106` supplies the
behavioural half of that confirmation. Currency standardised to USD throughout —
the kit hardcodes `$` in `Summary.jsx` and `MetricCard`, so a GBP POV would
misrender. That is a kit limitation, noted below.

---

## Open

- **Currency is hardcoded to `$`.** `Summary.jsx` (total impact line) and
  `MetricCard`'s `currency` format both assume dollars, as does `ValueModel`'s `$`
  unit. A GBP or EUR POV renders with the wrong symbol. The fix is a currency token
  in `THEME`; until then, POVs must be written in USD. This bit `cyber-twin`, which
  originally carried a GBP figure.
- **Reading-path validation.** `meta.readingPaths[].route` entries are still not
  checked against actual view ids. A typo produces a route that silently skips a
  page. Both current POVs were checked by hand and are correct.
- **Where this gets served.** `server/serve.js` defaults to port **3020**, which is
  **already occupied on this VPS** by an unrelated `next-server` process (and that
  process is bound to `*:3020`, not loopback, which is worth a separate look). Any
  deployment needs a fresh port allocation, a PM2 entry in
  `/opt/eve/ecosystem.config.js`, a dedicated `app-*` service user, and a
  Cloudflare Tunnel hostname.
- **Bundle size.** 1.3 MB raw / 360 kB gzipped, dominated by `import * as Icons
  from 'lucide-react'` in the sidebar. That wildcard is deliberate — icon names
  come from the manifest, so tree-shaking cannot apply — but if it matters, the fix
  is an explicit icon map rather than a dynamic lookup.
- **Whether QIS gets migrated onto the kit.** The kit was extracted *from* QIS but
  QIS still runs its own bespoke build at `/opt/boeing-spirit-dashboard`. Porting
  it would prove the abstraction and test whether nine hand-built views survive the
  seven built-in kinds. It would also risk a live client-facing asset for no
  client-visible gain.

---

## Next actions

1. Decide serving for `cyber-twin`: port (3020 is taken on the VPS), PM2 entry,
   `app-*` service user, Cloudflare Tunnel hostname
2. Exercise the interactive surface against a live model — it is the one part of
   either POV that has never been run end to end, because it needs `ANTHROPIC_API_KEY`
3. Add the currency token, and the reading-path validator rule
4. Read `cyber-twin` on a phone before it goes in front of anyone
