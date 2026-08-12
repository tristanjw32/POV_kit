# Concept

What a POV asset is, why it has this shape, and the pattern underneath it.

---

## 1. The asset

A **point-of-view asset** is a self-contained argument, delivered as a private
web app, that moves a client from *"I hadn't thought about that"* to *"here's
what we do Monday"* — with a working proof embedded in the middle.

It sits in a gap that nothing else fills well:

| Artefact | What it does | Where it fails |
|---|---|---|
| Slide deck | Carries an argument | Nothing works; every claim is assertion |
| Demo / prototype | Something works | No argument; "nice, so what?" |
| Written POV / whitepaper | Carries an argument at depth | Nobody reads it, nothing works |
| **POV asset** | Argument *and* working part, in one place, driven by the client | — |

The distinguishing feature is that the client **drives** it. There is at least
one surface where they type in their own situation and watch it flow through the
model. That is the moment people remember, and it is also the best discovery
instrument in the engagement: what they type in is what they actually care
about — pay more attention to that than to anything they say about the rest of
the asset.

---

## 2. The seam pattern

Most POVs worth having share one shape:

> There is signal on both sides of a seam, and nobody is connecting it.

A seam is any boundary where information stops: two companies, two ERPs, two
functions, two regulatory perimeters, security and operations, HR and delivery.
Both sides are usually well-run. Neither side is the problem. The value is in
the join — which is precisely why nobody owns it.

That shape reduces to four objects, and they are the reusable spine of every
proof this kit builds:

| Object | Is | Notes |
|---|---|---|
| **Source** | A system of record | Described in its *own* vocabulary — real tables, real field names |
| **Record** | One observation from it | Including a free-text human `narrative` |
| **Link** | An **inference** joining two records across the seam | Carries a confidence score and a plain-language mechanism |
| **Cluster** | A root-cause grouping | Turns N incidents into one story |

**The Link is the invented object. It is the product.** Everything else is
context that makes the Link believable. A POV that cannot articulate what its
Link is has not found its idea yet.

Two supporting structures matter as much as the objects:

- **`trend[]` — the arc.** Not filler. A deliberate story across periods,
  typically deterioration → stabilisation → improvement, with every metric
  moving consistently. A snapshot proves you can draw a chart; an arc proves you
  understand the operation.
- **Confirmatory links.** Links with high status and zero impact that show a fix
  worked. Representing "resolved" as *evidence* rather than a status flag is the
  difference between a model that feels alive and a list of problems.

---

## 3. The five acts

Fixed order. Each act earns the next. The order is not editorial preference — it
is the order the argument has to survive, and skipping a step means the later
ones are defending ground that was never taken.

| Act | Beats | The job it does |
|---|---|---|
| **I — Tension** | problem · why now · cost of inaction · why it persists | They recognise themselves, described more precisely than they'd manage |
| **II — Idea** | insight · what changes · how it works (4 steps) · what this is not | One sentence that travels to people who weren't in the room |
| **III — Proof** | views · **an interactive surface** · methodology · data statement | It's real, and they can drive it |
| **IV — Reality** | data required · security · deployment · straight answers · limits | The practical questions, answered before they're asked |
| **V — Move** | value model · roadmap · success criteria · next steps · operating model | Monday |

Three of these carry more weight than they look:

**Act I's `whyItPersists`.** "If this is so valuable, why has nobody done it?" is
the loudest unspoken objection in the room. Naming the barrier *and* what has
changed to make it tractable is what separates a POV from an observation.

**Act IV is the act that beats a demo.** Anyone can show a working thing. Very
few show a working thing alongside an honest account of what it needs, what it
costs politically, where it is weakest and what it does not do. Volunteering
limits is the cheapest credibility available.

**Act V's `successCriteria`.** Stated exit conditions are what convert a pilot
into a phase 2. Their absence is the single most common failure of this format —
the work gets done, everyone is pleased, and nothing follows because nobody
agreed in advance what "it worked" meant.

Optional modules switch on per topic in `pov.config.js`: `privacy`,
`regulatory`, `buildVsBuy`, `caseEvidence`. Turn on `privacy` whenever the POV
touches personal, behavioural or employee data — in the EU that is a gating
conversation, not an FAQ item, and a works council can end an engagement before
anyone opens an architecture diagram.

---

## 4. Credibility mechanics

The things that decide whether a technical audience leans in or checks out. Each
is enforced somewhere in `schema/validate.js` rather than left to memory.

**Native vocabulary.** Use the source system's real field names, table names and
identifier formats. `QMNUM: "000300045801"` beats `id: "ncr-1"` every time. The
people who live in that system recognise it instantly, and that recognition is
most of your credibility. Look up the real schema — do not invent field names
that merely sound plausible.

**Textured narratives.** The free-text `narrative` is the richest signal in the
model and the one nobody mines. Written properly it is what makes an expert lean
forward:

> ✗ "Holes were oversized on the stringer splice."
>
> ✓ "Holes #14-17 on stringer splice at STA 1040 measure 0.257in dia vs spec
> 0.250in +/- 0.003in. Elongation visible on #15 and #16. Drill bit serial
> DB-4472 has 47 cycles, approaching 50-cycle replacement limit. Recommend
> immediate bit replacement and inspection of prior 3 fuselages drilled with
> this bit. Shift B, mechanic KBROWN."

Volume matters less than texture. Forty records written like the second beat two
hundred written like the first.

**Provenance on every number.** `SYNTHETIC`, `PUBLIC`, `CLIENT` or `MODELLED`,
shown on screen. Volunteering that data is synthetic buys credibility; having it
discovered costs you the room.

**Show the method.** Signal weights that sum to 1.0 and a stated confidence
threshold say "we have thought about being wrong". With a technical buyer that
is the whole game.

**Name the hard part honestly.** It is usually who owns the data, not how to
move it. Writing "we'll need read access to your SIEM" as though it were a
technical task — when it is a political negotiation with a team that has no
incentive to say yes — reads as naive to anyone who has tried it.

**Respectful framing.** Never position the client's existing team as the
problem. QIS's line is the tone: *"both organisations have strong processes; the
value is connecting them."* You are adding a layer, not indicting anyone.

**Lead with time-to-live, not cost.** Weeks to a working thing, not dollars.
Cost invites procurement into a conversation that should be about value.

---

## 5. Where it came from

QIS — "See Across the Seam" — was a read-only intelligence layer over Spirit
AeroSystems' SAP ECC and Boeing's S/4HANA: cross-system NCR traceability, root
cause clustering, FAA compliance mapping, and an AI scenario engine, built on
synthetic data for a Boeing executive audience. It lives at
`/opt/boeing-spirit-dashboard` and serves `qis.aerosensei.com`.

It is the reference build. Everything in `AGENT.md`'s craft rules is lifted from
what worked and what didn't there. The generalisation was straightforward once
the question was asked properly: *what part of this was about aerospace quality,
and what part was about arguing across a seam?* Almost all of the structure
turned out to be the second.

What is deliberately **not** carried over: QIS's Boeing-blue palette, its
quality-specific vocabulary ("escape", NCR, QMEL), its nine hand-built views,
and its static landing/overview/report pages. Those are topic, not shape.
