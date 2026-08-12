# AGENT.md — building a POV with this kit

You are building a **point-of-view asset**: a self-contained argument that takes a
client from "I hadn't thought about that" to "here's what we do Monday", with a
working proof embedded in the middle.

This is not a demo, a deck, or a prototype. It is an argument with a working part.
Read that sentence again before you write anything.

> This file is the **build manual** — how to fill a manifest, in what order, to
> what standard. For the reasoning underneath it: `docs/CONCEPT.md` (what a POV
> asset is and why it has this shape), `docs/DESIGN.md` (the decisions and what
> each trades away), `docs/STATUS.md` (what is built and what is not).

---

## The one rule

**No narrative text in components.** Every sentence a client reads lives in
`povs/<slug>/*.js`. Components render the manifest and nothing else.

If you find yourself typing a sentence inside JSX, stop — it belongs in the
manifest. This is the rule that makes the kit reusable; break it once and the next
POV starts from scratch.

---

## The shape

Five acts. Fixed order. Each earns the next.

| Act | Beats | The job it does |
|---|---|---|
| **I — Tension** | problem · why now · cost of inaction · why it persists | They recognise themselves, described more precisely than they'd manage |
| **II — Idea** | insight · what changes · how it works (4 steps) · what this is not | One sentence that travels to people who weren't in the room |
| **III — Proof** | views · **an interactive surface** · methodology · data statement | It's real, and they can drive it |
| **IV — Reality** | data required · security · deployment · straight answers · limits | The practical questions, answered before they're asked |
| **V — Move** | value model · roadmap · success criteria · next steps · operating model | Monday |

**Turn on `MODULES.privacy` in `pov.config.js` whenever the POV touches personal,
behavioural or employee data**, and add `optional.privacy` to the manifest. In the
EU this is a gating conversation, not an FAQ item — a works council can end the
engagement before anyone opens an architecture diagram. The validator will warn you
if the domain model mentions people and the module is absent.

Two things that look like they should be modules and are not: a named regulatory
regime is an Act III view of kind `compliance`, and "why not just buy this" is a
straight answer tagged `Commercial`. Both read better in the run of the argument
than on a page of their own.

---

## Build order

Do it in this sequence. It is the order the argument has to survive, and each step
kills bad versions of the next one cheaply.

1. **`meta.thesis`** — one sentence. If you can't write it, you don't have a POV
   yet. Say so and stop rather than building around a vague idea.
2. **`tension.js`** — if the tension is weak, nothing downstream saves it.
3. **`domain.js`** — data before screens, always. The views render whatever the
   domain model contains; building views first means inventing data to fit them,
   which is how demos end up feeling hollow.
4. **`proof.js`** — pick view kinds, write the interactive surface.
5. **`reality.js`** — the act that beats a demo.
6. **`move.js`** — success criteria and next steps are not a formality.

Run `npm run validate` after every file. It tells you what is missing *and why it
matters*. Do not silence a warning you don't understand — look up what it's
protecting against.

---

## The domain model

Four objects carry almost any POV of the form *"there is signal on both sides of a
seam and nobody is connecting it"*:

- **Source** — a system of record, described in its own vocabulary
- **Record** — one observation from it, including a free-text human narrative
- **Link** — an **inference** joining two records across the seam, carrying a
  confidence score and a plain-language mechanism
- **Cluster** — a root-cause grouping that turns N incidents into one story

The **Link** is the invented object. It is the product. Everything else is context.

### Three things that decide whether the proof lands

**Native vocabulary.** Use the source system's real field names, real table names,
real identifier formats. `QMNUM: "000300045801"` beats `id: "ncr-1"` every time.
The people who live in that system recognise it instantly, and that recognition is
most of your credibility. Look up the real schema. Do not invent field names that
merely sound plausible.

**A narrative arc.** `trend[]` is not filler. Run a deliberate story across the
periods — typically deterioration → stabilisation → improvement — and make every
metric move consistently with it. A snapshot proves you can draw a chart. An arc
proves you understand the operation.

**Confirmatory links.** Include links with high status and zero impact that show a
fix worked. Representing "resolved" as evidence rather than a status flag is the
difference between a model that feels alive and a list of problems.

### Writing narratives

The `narrative` field is the richest signal in the whole model and the one nobody
mines. Write it as the person on the ground would: specific measurements, real
reference numbers, shift and name detail, mild time pressure. Compare:

> ✗ "Holes were oversized on the stringer splice."
>
> ✓ "Holes #14-17 on stringer splice at STA 1040 measure 0.257in dia vs spec 0.250in
> +/- 0.003in. Elongation visible on #15 and #16. Drill bit serial DB-4472 has 47
> cycles, approaching 50-cycle replacement limit. Recommend immediate bit
> replacement and inspection of prior 3 fuselages drilled with this bit. Shift B,
> mechanic KBROWN."

The second one is what makes an expert lean forward. Volume matters less than
texture: 40 records written like the second example beat 200 written like the first.

---

## The interactive surface

**Every POV must have one.** A POV without a surface the client drives is a slide
deck with extra steps.

It is also your best discovery instrument. What the client types in is what they
actually care about — pay more attention to that than to anything they say about
the rest of the asset.

Requirements:
- Server-side model call only. Never ship an API key to the browser.
- The system prompt must specify an **exact JSON contract**. Extract the response
  with the brace-counting extractor in `src/lib/extractJson.js`, never a greedy
  regex — `\{[\s\S]*\}` swallows trailing prose and fails at the worst moment.
- 4–6 one-click demo inputs. Most clients click; the free-text box is for the one
  person who wants to test you.
- Generated results should visibly enter the model — the kit highlights new records
  for 6 seconds. Watching their own scenario flow through the system is the moment
  people remember.

---

## Craft rules

These are lifted from what worked and what didn't in the reference build.

**Lead with time-to-live, not cost.** Weeks to a working thing, not dollars. Cost
invites procurement into a conversation that should be about value.

**Question pills on every view.** Three or four literal questions the page answers,
rendered as pills under the heading. They do more work than the charts.

**Provenance on every number.** Tag it `SYNTHETIC`, `PUBLIC`, `CLIENT` or
`MODELLED`, and show the tag. Volunteering that data is synthetic buys credibility;
having it discovered costs you the room.

**Show the method.** Signal weights that sum to 1 and a stated confidence threshold
say "we have thought about being wrong". With a technical buyer that is the whole game.

**Respectful framing.** Never position the client's existing team as the problem.
The reference build's line — *"both organisations have strong processes; the value
is connecting them"* — is the tone. You are adding a layer, not indicting anyone.

**Name the hard part honestly.** It is usually who owns the data, not how to move
it. Writing "we'll need read access to your SIEM" as though it were a technical
task, when it is a political negotiation with a team that has no incentive to say
yes, reads as naive to anyone who has tried.

**Colour tokens are named for parties, not hues** — `upstream`, `downstream`,
`inference`. Re-theming for a client is a one-line edit in `pov.config.js`.

**Mobile matters.** Executives open links on phones. The shell is responsive; keep
custom views that way.

---

## What you are not asked to do

- Don't invent client data. Everything is `SYNTHETIC` unless the client supplied it.
- Don't fabricate case studies, logos, named references or regulatory citations. If
  you need a statistic, find a real one and cite it, or drop the claim.
- Don't build views the manifest doesn't call for. More surfaces is not more
  persuasive; it is more to defend.
- Don't touch `src/` for content changes. If a view can't express something, extend
  the schema and the view kind — deliberately, once — rather than hardcoding.

---

## Commands

```bash
npm install
npm run validate            # validate the active POV
npm run validate -- --all   # validate every POV in povs/
npm run smoke               # render every view in Node — catches what validation can't
npm run check               # validate + smoke
npm run dev                 # Vite dev server
npm run build               # validate, then build
npm run serve               # auth-gated production server (server/serve.js)
```

`validate` checks the manifest is well-formed. `smoke` checks it actually renders:
a field of the wrong shape passes validation and then throws, or worse renders an
empty panel nobody notices until it is on a screen in front of a client. Run
`check` before you call a POV done.

## Layout

```
pov.config.js               active POV, theme tokens, module switches
schema/types.js             the contract — read this first
schema/validate.js          the rules, with the reason each one exists
povs/_template/             copy this to start — empty on purpose
povs/example-release-seam/  the worked reference — read it, don't copy it
povs/<slug>/                one directory per client topic
src/components/views/       built-in view kinds — render the manifest, own no content
src/components/views/custom/  bespoke views, picked up automatically by filename
server/serve.js             magic-link auth, rate limiting, audit log, model proxy
docs/                       concept, design decisions, current status
```

**Copy `_template`, not the example.** The template is empty so the validator can
tell you what is missing and why it matters. Copying a filled manifest and editing
around the edges is how you end up shipping someone else's argument wearing your
client's name. Read the example when you want to see how a field is meant to sound.

## Definition of done

- `npm run check` passes — zero validation errors, no warning you can't justify,
  every view renders
- `npm run build` succeeds
- Every act renders with real content — no lorem, no TODO, no placeholder
- The interactive surface works end to end against the live model
- The asset reads correctly on a phone
- A colleague who wasn't involved can read Act I and Act V and explain the pitch
