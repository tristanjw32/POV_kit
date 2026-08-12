/**
 * POV Kit — the contract.
 *
 * Everything a point-of-view asset says lives in a manifest that satisfies these
 * shapes. No narrative text belongs in a component. If you are tempted to write a
 * sentence inside JSX, it belongs here instead.
 *
 * The manifest is five acts plus a domain model:
 *
 *   I   Tension   — why this matters, why now, why it hasn't been solved
 *   II  Idea      — the reframe, in one sentence
 *   III Proof     — a working thing, with at least one surface the client can drive
 *   IV  Reality   — data, security, deployment, straight answers, limits
 *   V   Move      — value, roadmap, success criteria, next steps
 *
 * The domain model (Source / Record / Link / Cluster) is the reusable spine of the
 * proof. It generalises "there is signal on both sides of a seam and nobody is
 * connecting it", which is the shape of most POVs worth having.
 *
 * These are JSDoc typedefs, not TypeScript — editors give you completion, and
 * `npm run validate` enforces them at build time with human-readable errors.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Meta
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} PovMeta
 * @property {string}  id             kebab-case slug; must match the povs/ directory name
 * @property {string}  title          product or asset name, e.g. "QIS — Quality Intelligence Sensor"
 * @property {string}  tagline        <= 60 chars, sits under the title, e.g. "See across the seam"
 * @property {string}  thesis         THE POV, in one sentence. If you can't, you don't have one yet.
 * @property {string}  client         prospect name, or "Generic" for an unbranded asset
 * @property {string}  industry
 * @property {string[]} audience      roles this is written for, e.g. ["COO", "CISO", "Head of Quality"]
 * @property {string}  confidentiality e.g. "Confidential — prepared for {client}"
 * @property {string}  preparedBy
 * @property {string}  version
 * @property {string}  date           ISO date
 * @property {ReadingPath[]} readingPaths  at least two: a short exec route and a deep route
 */

/**
 * @typedef {Object} ReadingPath
 * @property {string}   id
 * @property {string}   label      e.g. "Executive — 5 minutes"
 * @property {number}   minutes
 * @property {string[]} route      ordered view ids to walk
 */

// ─────────────────────────────────────────────────────────────────────────────
// Act I — Tension
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} ActTension
 * @property {string}   headline           the problem stated as the client would state it
 * @property {Claim[]}  evidence           2-5 supporting facts; every one needs provenance
 * @property {WhyNow}   whyNow             the forcing function. Without this it is interesting, not urgent.
 * @property {string}   costOfInaction     what it costs to keep doing nothing, in their units
 * @property {Barrier[]} whyItPersists     why smart people haven't already fixed it.
 *                                         Pre-empts the loudest unspoken objection in the room.
 */

/**
 * @typedef {Object} Claim
 * @property {string} claim
 * @property {string} source          citation or system of origin
 * @property {Provenance} provenance
 */

/**
 * @typedef {Object} WhyNow
 * @property {string} trigger      regulation, incident, deadline, cost shock, tech shift
 * @property {string} window       how long the opportunity stays open
 * @property {string} consequence  what happens to them if they miss it
 */

/**
 * @typedef {Object} Barrier
 * @property {string} barrier   e.g. "The data lives in two organisations with different lawyers"
 * @property {string} why       why it has blocked people until now
 * @property {string} whatsDifferent  what has changed that makes it tractable today
 */

// ─────────────────────────────────────────────────────────────────────────────
// Act II — Idea
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} ActIdea
 * @property {string}   insight      the reframe. One paragraph. The thing they haven't considered.
 * @property {Shift[]}  whatChanges  3-5 before/after pairs
 * @property {Step[]}   howItWorks   exactly 4 steps. More than 4 and it stops being a mental model.
 * @property {string[]} notThis      explicit scope guards. "This is not X" prevents half the bad questions.
 */

/**
 * @typedef {Object} Shift
 * @property {string} from
 * @property {string} to
 */

/**
 * @typedef {Object} Step
 * @property {string} title    one verb, e.g. "Extract", "Match", "Infer", "Act"
 * @property {string} detail   one sentence
 */

// ─────────────────────────────────────────────────────────────────────────────
// Act III — Proof
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} ActProof
 * @property {View[]}       views         the interactive surfaces, in sidebar order
 * @property {Interactive}  interactive   REQUIRED. The surface the client drives themselves.
 *                                        A POV without one is a slide deck with extra steps.
 * @property {Methodology}  methodology   how the inference works, shown openly. This is a trust device.
 * @property {string}       dataStatement one sentence on what is synthetic and what is real.
 *                                        Stated by you it buys credibility; discovered by them it costs the room.
 */

/**
 * @typedef {Object} View
 * @property {string} id
 * @property {string} label       sidebar label
 * @property {string} icon        lucide-react icon name
 * @property {ViewKind} kind
 * @property {string} heading
 * @property {string} sub
 * @property {string[]} questions  "what does this page answer?" — shown as pills. 3-4 of them.
 * @property {Object} [config]     kind-specific configuration
 */

/**
 * Built-in view kinds render straight from the domain model — you get them free.
 * Use 'custom' only when the POV genuinely needs a bespoke surface, and add the
 * component to src/components/views/custom/.
 *
 * @typedef {'summary'|'records'|'clusters'|'lineage'|'interactive'|'compliance'|'modules'|'custom'} ViewKind
 */

/**
 * @typedef {Object} Interactive
 * @property {'scenario'|'calculator'|'assessment'} kind
 * @property {string}   heading
 * @property {string}   prompt          the invitation, e.g. "Describe a situation from your own operation"
 * @property {string}   systemPrompt    sent to the model server-side. Must specify an exact JSON contract.
 * @property {string}   model           e.g. "claude-haiku-4-5-20251001"
 * @property {Demo[]}   demos           4-6 one-click examples. Most clients use these, not free text.
 * @property {string[]} outputSections  labels for the panels the response renders into
 */

/**
 * @typedef {Object} Demo
 * @property {string} id
 * @property {string} title
 * @property {string} input
 */

/**
 * @typedef {Object} Methodology
 * @property {string}  approach   one paragraph
 * @property {Signal[]} signals    the inputs to the inference, with weights that sum to 1
 * @property {number}  threshold  confidence below which no link is asserted
 * @property {string}  caveat     where this method is weakest. Say it before they find it.
 */

/**
 * @typedef {Object} Signal
 * @property {string} name
 * @property {string} description
 * @property {number} weight       0-1; all weights must sum to 1.0
 * @property {'HIGH'|'MEDIUM-HIGH'|'MEDIUM'|'VARIABLE'} confidence
 */

// ─────────────────────────────────────────────────────────────────────────────
// Act IV — Reality check
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} ActReality
 * @property {DataRequired}   dataRequired
 * @property {Security}       security
 * @property {Deployment[]}   deployment      2-4 options, honestly compared
 * @property {StraightAnswer[]} straightAnswers  the questions you get asked. Never call these objections.
 * @property {Limitation[]}   limitations     what this does NOT do
 * @property {Module[]}       [modules]       adjacent capabilities — the "what's next" bubble chart
 */

/**
 * @typedef {Object} DataRequired
 * @property {Source[]}    sources
 * @property {ReadinessQ[]} readiness   a self-assessment the client scores themselves.
 *                                      Turns a static page into a qualification instrument.
 * @property {string}      hardPart     the real blocker — often political, not technical. Name it.
 */

/**
 * @typedef {Object} ReadinessQ
 * @property {string} id
 * @property {string} question    answerable yes/partly/no by someone in the room
 * @property {number} weight      relative importance
 * @property {string} ifNo        what to do when the answer is no
 */

/**
 * @typedef {Object} Security
 * @property {string}   posture   one paragraph on the overall stance
 * @property {Control[]} controls  live and planned, honestly labelled
 * @property {string[]} standards  frameworks mapped, e.g. ["NIST 800-53", "ISO 27001"]
 */

/**
 * @typedef {Object} Control
 * @property {string} id
 * @property {string} name
 * @property {'LIVE'|'PLANNED'|'N/A'} status
 * @property {string} standard
 * @property {string} detail
 */

/**
 * @typedef {Object} Deployment
 * @property {string}   name        e.g. "Client tenancy", "Our tenancy", "Air-gapped"
 * @property {string}   summary
 * @property {string}   timeToLive  weeks, not dollars — value-deal positioning
 * @property {string}   effort      'LOW'|'MEDIUM'|'HIGH' plus a note
 * @property {string[]} pros
 * @property {string[]} cons
 * @property {string}   bestWhen    the condition under which this is the right pick
 */

/**
 * @typedef {Object} StraightAnswer
 * @property {string} question   in their words, including the uncomfortable ones
 * @property {string} answer
 * @property {string} caveat     the honest qualification. This is what makes the answer land.
 * @property {string} [tag]      grouping, e.g. "Commercial", "Technical", "Legal"
 */

/**
 * @typedef {Object} Limitation
 * @property {string} item
 * @property {string} why
 * @property {string} mitigation
 */

/**
 * @typedef {Object} Module
 * @property {string}  id
 * @property {string}  title
 * @property {string}  shortTitle    <= 16 chars — this is the bubble chart label
 * @property {number}  value         1-10
 * @property {number}  ease          1-10
 * @property {number}  weeksToLive
 * @property {string}  category
 * @property {boolean} [isCurrent]   true for the module this POV demonstrates
 * @property {string}  [problem]
 * @property {string}  [solution]
 */

// ─────────────────────────────────────────────────────────────────────────────
// Act V — The move
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} ActMove
 * @property {ValueModel}  valueModel      the client must be able to change the inputs and argue with it.
 *                                         Arguing with your model means they have adopted it.
 * @property {Phase[]}     roadmap         phases with decision gates, not a Gantt chart
 * @property {Criterion[]} successCriteria how we will know the pilot worked. Non-negotiable.
 * @property {NextStep[]}  nextSteps       concrete, owned, dated, each with an artefact
 * @property {OperatingModel} operatingModel who owns this on day 2
 * @property {string}      ask             the single thing you want them to agree to
 */

/**
 * @typedef {Object} ValueModel
 * @property {ValueInput[]}  inputs
 * @property {ValueOutput[]} outputs
 * @property {string[]}      assumptions   every one of them, listed. Hidden assumptions kill deals.
 */

/**
 * @typedef {Object} ValueInput
 * @property {string} id
 * @property {string} label
 * @property {number} value      the default; the client overrides it live
 * @property {string} unit
 * @property {number} min
 * @property {number} max
 * @property {string} basis      where the default came from
 */

/**
 * @typedef {Object} ValueOutput
 * @property {string}   label
 * @property {string}   unit
 * @property {(i: Record<string, number>) => number} compute  pure function of the input ids
 * @property {string}   note
 */

/**
 * @typedef {Object} Phase
 * @property {string} name
 * @property {string} weeks     e.g. "Weeks 1-4"
 * @property {string} outcome   what exists at the end that did not exist before
 * @property {string} gate      the go/no-go decision taken here
 */

/**
 * @typedef {Object} Criterion
 * @property {string} metric
 * @property {string} target
 * @property {string} measuredBy
 * @property {string} by          when
 */

/**
 * @typedef {Object} NextStep
 * @property {number} seq
 * @property {string} action
 * @property {string} owner     'client' | 'us' | 'joint'
 * @property {string} when
 * @property {string} artefact  the thing that changes hands. "A conversation" is not an artefact.
 */

/**
 * @typedef {Object} OperatingModel
 * @property {string} dayTwo    who runs it once the pilot ends
 * @property {{role: string, fte: number}[]} team
 * @property {string} runCost
 * @property {string} handover
 */

// ─────────────────────────────────────────────────────────────────────────────
// Domain model — the reusable spine of the proof
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A system of record. Speak its native vocabulary — real table names and real
 * field names are what make a proof credible to the people who live in it.
 *
 * @typedef {Object} Source
 * @property {string}   id
 * @property {string}   name            e.g. "Spirit SAP ECC"
 * @property {string}   org             which side of the seam
 * @property {string}   system          exact version, e.g. "SAP ECC 6.0 EHP8"
 * @property {string}   extraction      e.g. "RFC/BAPI (read-only)"
 * @property {string}   refresh
 * @property {string[]} objects         native tables / endpoints / indices
 * @property {string}   accent          theme token name used for this side
 * @property {string}   notes
 */

/**
 * One observation, in the source system's own vocabulary.
 *
 * @typedef {Object} Record
 * @property {string} id          native identifier
 * @property {string} sourceId
 * @property {string} entityId    THE JOIN KEY — the physical or logical thing both sides see
 * @property {string} ts          ISO date
 * @property {string} type
 * @property {1|2|3} priority     1 critical, 2 major, 3 minor
 * @property {string} actor       who raised it
 * @property {string} title
 * @property {string} narrative   the free-text human account. The richest signal, and the one
 *                                nobody mines. Write these like a real person under time pressure.
 * @property {Object<string,string|number>} fields  native fields, keyed by native field name
 * @property {Provenance} provenance
 */

/**
 * An INFERENCE, not a record. The core invented object of the whole pattern.
 *
 * Include confirmatory links (low confidence, zero impact) that show a fix worked —
 * representing "resolved" as evidence rather than a status flag is what makes the
 * model feel alive.
 *
 * @typedef {Object} Link
 * @property {string} id
 * @property {string} clusterId
 * @property {string} fromRecord   upstream record id
 * @property {string} toRecord     downstream record id
 * @property {number} confidence   0-1
 * @property {string} mechanism    plain-language causal chain. 2-3 sentences. No jargon.
 * @property {string} linkType     the taxonomy for this domain, e.g. "Tooling degradation"
 * @property {string} latency      e.g. "5 days"
 * @property {{cost?: number, hours?: number, note?: string}} impact
 * @property {'OPEN'|'IN_PROGRESS'|'VERIFIED'|'CLOSED'} status
 * @property {string} correctiveAction
 */

/**
 * The aggregation that turns N incidents into one story. Supports 1:many, many:1
 * and many:many. This is what makes the proof more than pair-matching.
 *
 * @typedef {Object} Cluster
 * @property {string}   id
 * @property {string}   title
 * @property {string}   rootCause
 * @property {string[]} upstreamRecords
 * @property {string[]} downstreamRecords
 * @property {number}   linkCount
 * @property {'OPEN'|'IN_PROGRESS'|'VERIFIED'|'CLOSED'} status
 * @property {{cost?: number, hours?: number}} totals
 * @property {string[]} affectedEntities
 * @property {string}   timeline
 * @property {string}   resolution
 */

/**
 * The arc. Not noise — a deliberate story across periods, typically
 * deterioration -> stabilisation -> improvement. Every metric must move
 * consistently with that story or the whole proof reads as random.
 *
 * @typedef {Object} TrendPoint
 * @property {string} period      e.g. "W01"
 * @property {string} label       e.g. "Jan 5"
 * @property {string} periodStart ISO date
 * @property {Object<string, number>} metrics
 */

/**
 * Every number on screen carries one of these. Non-negotiable for credibility,
 * and legally material once a POV touches personal or regulated data.
 *
 * @typedef {'SYNTHETIC'|'PUBLIC'|'CLIENT'|'MODELLED'} Provenance
 */

// ─────────────────────────────────────────────────────────────────────────────
// Optional modules — switch on per topic
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Include `privacy` whenever the POV touches personal, behavioural or employee data.
 * In the EU this is a gating conversation, not an FAQ item: a works council can end
 * the engagement before anyone looks at an architecture diagram.
 *
 * @typedef {Object} PrivacyModule
 * @property {string} posture
 * @property {string} lawfulBasis
 * @property {{name: string, applies: string, treatment: string}[]} regimes
 * @property {{technique: string, appliedTo: string, effect: string}[]} safeguards
 * @property {{group: string, concern: string, response: string}[]} stakeholders
 * @property {string[]} redLines   what you will refuse to do. Stating these wins more than it costs.
 */

/**
 * @typedef {Object} Pov
 * @property {PovMeta}     meta
 * @property {ActTension}  tension
 * @property {ActIdea}     idea
 * @property {ActProof}    proof
 * @property {ActReality}  reality
 * @property {ActMove}     move
 * @property {{sources: Source[], records: Record[], links: Link[], clusters: Cluster[], trend: TrendPoint[]}} domain
 * @property {{privacy?: PrivacyModule}} [optional]
 */

export const SCHEMA_VERSION = '1.0.0';
