# POV Kit

A reusable shell for building **point-of-view assets**: a self-contained argument
that takes a client from "I hadn't thought about that" to "here's what we do
Monday", with a working proof embedded in the middle.

Not a demo. Not a deck. Not a prototype. An argument with a working part.

One shell, many fills. Each client topic is a manifest under `povs/<slug>/`;
the shell in `src/` renders it and owns no content of its own.

---

## Why this exists

QIS — the Boeing × Spirit "Quality Intelligence Sensor" at
`/opt/boeing-spirit-dashboard` — worked. It got into rooms and changed
conversations. But it was built as a one-off: the argument, the synthetic data,
the React components and the client's specific quality vocabulary were all
welded together. Building a second one meant either forking 9 bespoke views and
search-and-replacing a client's name through them, or starting over.

This kit is QIS with the argument separated from the topic. What carried over is
the part that was never really about aerospace quality:

- **the five-act shape** an argument has to survive to land with an executive
- **the domain model** — Source / Record / Link / Cluster — which turns out to
  fit any POV of the form *"there is signal on both sides of a seam and nobody
  is connecting it"*
- **the craft rules** that decide whether a proof reads as credible or hollow
  (native field names, narrative arcs, provenance tags, confirmatory evidence)
- **the production server** — magic-link auth, rate limiting, audit log,
  server-side model proxy — which is identical for every asset

The second POV should take days, not weeks, and its quality should not depend on
whoever builds it remembering all of the above.

---

## Documentation map

| Doc | What it covers | Read it when |
|---|---|---|
| **`README.md`** (this) | What the kit is, how to run it, where things live | Starting anywhere |
| **`docs/CONCEPT.md`** | What a POV asset is, the seam pattern, the five acts and the job each does | You want the *why* behind the structure |
| **`docs/DESIGN.md`** | Design objectives, the decisions taken and what each trades away | You're about to change how the kit works |
| **`docs/STATUS.md`** | What is built, what is unfinished, what is undecided | Picking the work back up |
| **`AGENT.md`** | Build manual — how to fill a manifest, in what order, to what standard | You are writing a POV |
| **`schema/types.js`** | The contract. Every field, with the reason it exists | Filling any file in `povs/<slug>/` |
| **`schema/validate.js`** | The rules, each carrying the failure it protects against | A validation message doesn't make sense |

---

## Quick start

```bash
npm install
npm run dev                            # runs whichever POV pov.config.js names
```

`ACTIVE_POV` in `pov.config.js` selects which POV this checkout serves — set it to
`example-release-seam` for the worked reference, which is a complete POV you can
read and drive before writing anything. To start your own:

```bash
cp -r povs/_template povs/my-topic     # start a new POV
# set ACTIVE_POV = 'my-topic' in pov.config.js
npm run validate                       # tells you what's missing and why it matters
npm run dev
```

Copy `_template`, not the example. The template is empty on purpose — that is what
lets the validator tell you what is still missing.

### Commands

| Command | Does |
|---|---|
| `npm run validate` | Validate the active POV |
| `npm run validate -- --all` | Validate every POV in `povs/` |
| `npm run smoke` | Render every view in Node — catches what validation can't |
| `npm run check` | Validate, then smoke |
| `npm run dev` | Vite dev server |
| `npm run build` | Validate, then build |
| `npm run serve` | Auth-gated production server |

Validation checks the manifest is well-formed; the smoke test checks it actually
renders. A field of the wrong shape passes validation and then throws — or worse,
renders an empty panel that nobody notices until it is on a screen in front of a
client.

### Serving in production

`server/serve.js` binds to `127.0.0.1` only — put it behind a Cloudflare Tunnel,
never expose a port. Required env:

| Var | For |
|---|---|
| `ANTHROPIC_API_KEY` | the interactive surface (server-side only — never reaches the browser) |
| `RESEND_API_KEY` | magic-link email |
| `AUTH_SECRET` | HMAC key for session cookies (`openssl rand -hex 32`) |
| `ALLOWED_DOMAINS` | comma-separated, e.g. `client.com,ey.com` |
| `ALLOWED_EMAILS` | comma-separated individual addresses |
| `PUBLIC_URL` | e.g. `https://pov.example.com` — used in magic-link emails |

With neither `ALLOWED_DOMAINS` nor `ALLOWED_EMAILS` set, **auth is open** and
the server says so on startup. Never run that way in front of a client.

---

## Layout

```
pov.config.js               active POV, theme tokens, module switches
schema/types.js             the contract — read this first
schema/validate.js          the rules, with the reason each one exists
scripts/validate.mjs        CLI wrapper for the validator
scripts/smoke.mjs           renders every view in Node, no browser needed
povs/_template/             copy this to start — empty on purpose
povs/example-release-seam/  the worked reference — read it, don't copy it
povs/<slug>/                one directory per client topic — ALL narrative lives here
src/components/acts/        Acts I, II, IV, V — render the manifest, own no content
src/components/views/       built-in Act III view kinds
src/components/views/custom/  bespoke views, picked up automatically by filename
src/lib/                    pov loader, nav builder, accent tokens, JSON extractor
server/serve.js             magic-link auth, rate limiting, audit log, model proxy
```

---

## The one rule

**No narrative text in components.** Every sentence a client reads lives in
`povs/<slug>/*.js`.

This is the rule the whole kit rests on. Break it once and the next POV starts
from scratch — which is exactly the problem this exists to solve.

---

## Status

Scaffolded and completed 2026-08-12. The shell, schema, validator, smoke test,
template, worked example and server all run: `npm run check` is clean and
`npm run build` succeeds. The first client POV (`cyber-twin`) is partly written and
is the next piece of work.

See **`docs/STATUS.md`** for the current picture, the decisions taken, and what is
still open.
