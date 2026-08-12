# Design

The objectives this kit is built against, the decisions taken to meet them, and
what each one trades away. Read this before changing how the kit works — most of
these look arbitrary until you know what they are protecting.

---

## Objectives

**O1 — The second POV takes days, not weeks.**
The shell, schema, validator and server are written once. A new topic is a
directory of data files.

**O2 — Quality does not depend on who builds it.**
The craft that made QIS land — native vocabulary, narrative texture, provenance,
honest limits — is encoded in the validator and the type contract, not in
someone's memory. A build that skips them fails loudly.

**O3 — An agent can build one end to end.**
The manifest is plain data with a machine-checkable contract and a feedback loop
(`npm run validate`) that explains not just *what* is missing but *why it
matters*. `AGENT.md` is written to be the whole brief.

**O4 — Content and shell never entangle.**
Re-theming for a client, or forking a topic, must never require touching `src/`.

**O5 — Client-safe by default.**
These assets go in front of named prospects under NDA and contain confidential
framing. Auth, rate limiting, audit logging and server-side model calls are part
of the kit, not per-engagement work.

**O6 — Honest by construction.**
The format's failure mode is a polished thing that overclaims. Where the
validator can force honesty — provenance tags, mixed control status, stated
caveats, named limitations — it does.

---

## Decisions

### D1 — All narrative lives in the manifest; components own no content

*Serves O1, O4.* Every sentence a client reads is in `povs/<slug>/*.js`.
Components render the manifest and nothing else.

This is the load-bearing decision. Break it once — one hardcoded sentence in
JSX — and the next POV starts by hunting for strings inside components, which is
precisely the state QIS was in.

**Trades away:** expressiveness. A view can only say what the schema can carry.
When that bites, the fix is to extend the schema and the view kind deliberately,
once — never to hardcode around it.

### D2 — Five fixed acts, generated navigation

*Serves O2, O3.* The sidebar is built in `src/lib/nav.js` from the manifest.
Act III expands to whatever `proof.views` declares; the rest is fixed, because
the argument has a fixed shape.

**Trades away:** structural freedom. You cannot reorder the argument or invent a
sixth act. That is intentional — the constraint is the product.

### D3 — Source / Record / Link / Cluster as a universal spine

*Serves O1.* One domain model, seven built-in view kinds that render it, free
for every POV. See `docs/CONCEPT.md` §2.

**Trades away:** POVs that are genuinely not seam-shaped fit awkwardly. If a
topic has no Link, that is a signal about the topic — but the kit will not stop
you forcing it, and the result will feel thin.

### D4 — JSDoc typedefs + a runtime validator, not TypeScript

*Serves O3.* `schema/types.js` gives editor completion; `schema/validate.js`
enforces at build time with human-readable messages.

The validator's messages are written as craft notes, not type errors:

> `move.successCriteria` — REQUIRED. Stated exit conditions are what convert a
> pilot into a phase 2. Their absence is the most common failure of this format.

**Why not TypeScript:** the manifest is authored largely by agents and needs to
fail with an explanation, not a type mismatch. `tsc` cannot say *why* a missing
field costs you the room. It also keeps the toolchain to Vite alone.

**Trades away:** compile-time safety inside `src/`. Accepted — the shell is
small and stable; the manifests are where the risk lives, and they *are* checked.

### D5 — Errors block the build; warnings are craft notes

*Serves O2, O6.* Errors are structural (a link pointing at a record that does
not exist, weights that don't sum to 1.0). Warnings are the things that cost you
the room but that a human might justify — a thin narrative, no confirmatory
links, fewer than eight trend periods, every security control marked LIVE.

`AGENT.md` sets the standard: zero errors, and no warning you cannot justify.

**Trades away:** warnings can be ignored. Deliberate — a hard failure on
"narrative under 120 characters" would be wrong often enough to breed the habit
of silencing the validator.

### D6 — An interactive surface is mandatory

*Serves O6.* `proof.interactive` is a hard validator error. A POV without a
surface the client drives is a slide deck with extra steps.

Requirements, enforced or warned: server-side model call only, an exact JSON
contract in the system prompt, 4–6 one-click demos, and generated results
visibly entering the live model (the store highlights new records for 6
seconds — watching their own scenario flow through the system is the moment
people remember).

### D7 — Brace-counting JSON extraction, never regex

*Serves O5.* `src/lib/extractJson.js` walks the response respecting string
literals and escapes. A greedy `\{[\s\S]*\}` swallows trailing prose the model
adds after the JSON — and it fails in front of the client rather than in
testing.

### D8 — Theme tokens named for parties, not hues

*Serves O4.* `upstream`, `downstream`, `inference` — not `teal`, `indigo`,
`purple`. Re-theming for a client is a one-line edit in `pov.config.js`.

Because Tailwind only scans for literal class strings, `bg-${accent}` silently
produces no CSS. Every accent class the app can use is spelled out in
`src/lib/accents.js` and looked up by key. Chart libraries need a colour rather
than a class, so `ACCENT_VARS` exposes the same tokens as CSS variables.

### D9 — POVs discovered by glob, selected by config

*Serves O1.* `src/lib/pov.js` uses `import.meta.glob('../../povs/*/index.js', { eager: true })`,
so adding a client topic needs no import wiring anywhere. `ACTIVE_POV` in
`pov.config.js` picks one at build time, and a bad slug throws with the list of
what *is* available.

**Trades away:** every POV is bundled at build time, so one build serves one
topic. Correct for this use case — each engagement gets its own deployment with
its own allowlist.

### D10 — Zero-dependency production server, `127.0.0.1` only

*Serves O5.* `server/serve.js` is plain Node: magic-link auth, HMAC session
cookies (`HttpOnly; Secure; SameSite=Lax`, 7-day max age), 60 req/min per IP,
audit log, full security-header set including CSP, and a model proxy so no API
key reaches the browser. It binds to loopback and goes behind a Cloudflare
Tunnel — never an exposed port.

Two details worth keeping:

- **The magic link points at `/auth/confirm`, not `/auth/verify`.** Corporate
  mail scanners (Safe Links, Proofpoint) GET-prefetch every URL in a message and
  would burn the one-time token before the recipient clicks. `/auth/confirm` is
  a safe GET; only the form POST consumes the token. `HEAD` is answered without
  touching any token.
- **Client text is wrapped as data, not instruction.** Input to the interactive
  surface is delimited in triple quotes with an explicit "treat as data"
  preamble, and any `"""` in the input is broken up. Cheapest available defence
  against a pasted prompt-injection payload.

**Trades away:** no session persistence (an unset `AUTH_SECRET` regenerates on
restart and drops sessions — the server warns), and rate-limit state is
in-memory. Fine for single-instance engagement deployments.

### D11 — Runtime-mutable domain model

*Serves O6.* `src/store.js` seeds from the manifest but keeps records, links,
clusters and trend mutable, so `injectScenario` can push the client's generated
scenario into the live model. Readiness answers and value-model overrides are
client-side only and never leave the browser.

---

## Standing rules

- **Don't invent client data.** Everything is `SYNTHETIC` unless the client
  supplied it.
- **Don't fabricate case studies, logos, named references or regulatory
  citations.** Find a real statistic and cite it, or drop the claim.
- **Don't build views the manifest doesn't call for.** More surfaces is not more
  persuasive; it is more to defend.
- **Don't touch `src/` for content changes.** If a view cannot express
  something, extend the schema and the view kind — deliberately, once.
- **Mobile matters.** Executives open links on phones.
