/**
 * POV Kit — runtime validator.
 *
 * This is the feedback loop. An agent filling a manifest runs `npm run validate`
 * and gets told exactly what is missing, in the order that matters. Errors block
 * the build; warnings are craft notes that are usually worth fixing.
 *
 * The rules encode the things that, when absent, cost you the room.
 */

const ok = (v) => v !== undefined && v !== null && v !== '';
const arr = (v) => Array.isArray(v) && v.length > 0;

/** Must stay in step with PROOF_KINDS in src/App.jsx. */
const VIEW_KINDS = ['summary', 'records', 'clusters', 'lineage', 'interactive', 'compliance', 'modules', 'custom'];

export function validatePov(pov) {
  const errors = [];
  const warnings = [];
  const E = (path, msg) => errors.push({ path, msg });
  const W = (path, msg) => warnings.push({ path, msg });

  if (!pov || typeof pov !== 'object') {
    return { errors: [{ path: 'pov', msg: 'manifest is empty or not an object' }], warnings: [] };
  }

  // ── meta ──────────────────────────────────────────────────────────────────
  const m = pov.meta || {};
  for (const f of ['id', 'title', 'tagline', 'thesis', 'client', 'industry', 'confidentiality', 'preparedBy', 'version', 'date']) {
    if (!ok(m[f])) E(`meta.${f}`, 'required');
  }
  if (ok(m.id) && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.id)) E('meta.id', 'must be kebab-case');
  if (ok(m.tagline) && m.tagline.length > 60) W('meta.tagline', `${m.tagline.length} chars — keep it under 60 or it wraps in the header`);
  if (ok(m.thesis)) {
    const sentences = m.thesis.split(/[.!?]+\s/).filter(Boolean).length;
    if (sentences > 2) W('meta.thesis', 'the thesis should be one sentence — if it takes three, the POV is not sharp yet');
    if (m.thesis.length > 320) W('meta.thesis', `${m.thesis.length} chars — a thesis nobody can repeat back is not a thesis`);
  }
  if (!arr(m.audience)) E('meta.audience', 'name at least one role this is written for');
  if (!arr(m.readingPaths) || m.readingPaths.length < 2) {
    E('meta.readingPaths', 'need at least two — an exec route and a deep route. One path means one audience.');
  }

  // ── Act I: tension ────────────────────────────────────────────────────────
  const t = pov.tension || {};
  if (!ok(t.headline)) E('tension.headline', 'required');
  if (!arr(t.evidence)) E('tension.evidence', 'need 2-5 supporting facts');
  (t.evidence || []).forEach((e, i) => {
    if (!ok(e.claim)) E(`tension.evidence[${i}].claim`, 'required');
    if (!ok(e.source)) E(`tension.evidence[${i}].source`, 'every claim needs a source');
    if (!isProvenance(e.provenance)) E(`tension.evidence[${i}].provenance`, `must be one of SYNTHETIC|PUBLIC|CLIENT|MODELLED`);
  });
  if (!t.whyNow || !ok(t.whyNow.trigger)) {
    E('tension.whyNow.trigger', 'no forcing function means the POV is interesting, not urgent');
  }
  if (t.whyNow && !ok(t.whyNow.window)) W('tension.whyNow.window', 'say how long the opportunity stays open');
  if (!ok(t.costOfInaction)) E('tension.costOfInaction', 'required — in their units, not yours');
  if (!arr(t.whyItPersists)) {
    E('tension.whyItPersists', 'answer "if this is so valuable, why has nobody done it?" — it is the loudest unspoken objection');
  }
  (t.whyItPersists || []).forEach((b, i) => {
    if (!ok(b.whatsDifferent)) E(`tension.whyItPersists[${i}].whatsDifferent`, 'naming a barrier without saying what changed leaves them where they started');
  });

  // ── Act II: idea ──────────────────────────────────────────────────────────
  const idea = pov.idea || {};
  if (!ok(idea.insight)) E('idea.insight', 'required — the reframe, one paragraph');
  if (!arr(idea.whatChanges)) E('idea.whatChanges', 'need 3-5 from/to pairs');
  if (!arr(idea.howItWorks)) E('idea.howItWorks', 'required');
  else if (idea.howItWorks.length !== 4) {
    W('idea.howItWorks', `${idea.howItWorks.length} steps — four is the limit of a mental model someone can repeat after one viewing`);
  }
  if (!arr(idea.notThis)) W('idea.notThis', 'scope guards prevent half the bad questions');

  // ── Act III: proof ────────────────────────────────────────────────────────
  const p = pov.proof || {};
  if (!arr(p.views)) E('proof.views', 'required');
  const viewIds = new Set();
  (p.views || []).forEach((v, i) => {
    for (const f of ['id', 'label', 'icon', 'kind', 'heading']) {
      if (!ok(v[f])) E(`proof.views[${i}].${f}`, 'required');
    }
    if (viewIds.has(v.id)) E(`proof.views[${i}].id`, `duplicate view id "${v.id}"`);
    viewIds.add(v.id);
    if (ok(v.kind) && !VIEW_KINDS.includes(v.kind)) {
      E(`proof.views[${i}].kind`, `"${v.kind}" is not a view kind — use one of ${VIEW_KINDS.join(', ')}`);
    }
    if (v.kind === 'custom' && !ok(v.config?.component)) {
      E(`proof.views[${i}].config.component`, "kind 'custom' must name a file in src/components/views/custom/, e.g. config: { component: 'CapacityCurve' }");
    }
    if (!arr(v.questions)) {
      W(`proof.views[${i}].questions`, 'state what this page answers — the pills do more work than the charts');
    } else if (v.questions.length > 4) {
      W(`proof.views[${i}].questions`, 'more than 4 questions reads as uncertainty about the page');
    }

    // KPI and series keys read from domain.trend[].metrics. A key that is not
    // there renders as an em dash or an empty chart rather than an error, which
    // is the kind of thing you discover in the room.
    const metricKeys = Object.keys(pov.domain?.trend?.[0]?.metrics ?? {});
    if (metricKeys.length) {
      for (const [field, list] of [['kpis', v.config?.kpis], ['series', v.config?.series]]) {
        (list ?? []).forEach((item, j) => {
          if (ok(item.key) && !metricKeys.includes(item.key)) {
            E(
              `proof.views[${i}].config.${field}[${j}].key`,
              `"${item.key}" is not a key in domain.trend[].metrics (${metricKeys.join(', ')}) — it would render blank, not fail`
            );
          }
        });
      }
    }
  });

  if (!p.interactive) {
    E('proof.interactive', 'REQUIRED. Every POV needs one surface the client drives themselves — without it this is a slide deck with extra steps.');
  } else {
    const it = p.interactive;
    for (const f of ['kind', 'heading', 'prompt', 'systemPrompt', 'model']) {
      if (!ok(it[f])) E(`proof.interactive.${f}`, 'required');
    }
    if (!arr(it.demos)) E('proof.interactive.demos', 'need 4-6 one-click examples — most clients use these, not free text');
    else if (it.demos.length < 4) W('proof.interactive.demos', 'fewer than 4 examples leaves gaps in the demo');
    if (ok(it.systemPrompt) && !/json/i.test(it.systemPrompt)) {
      W('proof.interactive.systemPrompt', 'no JSON contract in the prompt — the response will not render reliably');
    }
  }

  const meth = p.methodology;
  if (!meth) E('proof.methodology', 'required — showing the method openly is a trust device, not an implementation detail');
  else {
    if (!ok(meth.approach)) E('proof.methodology.approach', 'required');
    if (!arr(meth.signals)) E('proof.methodology.signals', 'required');
    else {
      const sum = meth.signals.reduce((s, x) => s + (Number(x.weight) || 0), 0);
      if (Math.abs(sum - 1) > 0.001) E('proof.methodology.signals', `weights sum to ${sum.toFixed(3)}, must be 1.0`);
    }
    if (typeof meth.threshold !== 'number') E('proof.methodology.threshold', 'required — state the confidence below which you assert nothing');
    if (!ok(meth.caveat)) E('proof.methodology.caveat', 'name where the method is weakest before they find it');
  }
  if (!ok(p.dataStatement)) {
    E('proof.dataStatement', 'say what is synthetic and what is real. Stated by you it buys credibility; discovered by them it costs the room.');
  }

  // ── Act IV: reality ───────────────────────────────────────────────────────
  const r = pov.reality || {};
  const dr = r.dataRequired || {};
  if (!arr(dr.sources)) E('reality.dataRequired.sources', 'required');
  if (!arr(dr.readiness)) {
    E('reality.dataRequired.readiness', 'a self-assessment turns a static page into a qualification instrument');
  }
  (dr.readiness || []).forEach((q, i) => {
    if (!ok(q.ifNo)) W(`reality.dataRequired.readiness[${i}].ifNo`, 'say what to do when the answer is no, or the score is just a scold');
  });
  if (!ok(dr.hardPart)) {
    E('reality.dataRequired.hardPart', 'name the real blocker. It is usually political, not technical, and pretending otherwise reads as naive.');
  }

  const sec = r.security || {};
  if (!ok(sec.posture)) E('reality.security.posture', 'required');
  if (!arr(sec.controls)) E('reality.security.controls', 'required');
  (sec.controls || []).forEach((c, i) => {
    if (!['LIVE', 'PLANNED', 'N/A'].includes(c.status)) {
      E(`reality.security.controls[${i}].status`, 'must be LIVE, PLANNED or N/A — label honestly, mixed status is more credible than all-green');
    }
  });
  if (arr(sec.controls) && sec.controls.every((c) => c.status === 'LIVE')) {
    W('reality.security.controls', 'every control LIVE reads as marketing — a real posture has planned items');
  }

  if (!arr(r.deployment)) E('reality.deployment', 'need 2-4 options');
  (r.deployment || []).forEach((d, i) => {
    if (!arr(d.cons)) E(`reality.deployment[${i}].cons`, 'an option with no downsides is not an option, it is a pitch');
    if (!ok(d.bestWhen)) W(`reality.deployment[${i}].bestWhen`, 'say when this is the right pick');
    if (/[$£€]/.test(d.timeToLive || '')) W(`reality.deployment[${i}].timeToLive`, 'lead with weeks, not money — value-deal positioning');
  });

  if (!arr(r.straightAnswers)) E('reality.straightAnswers', 'required');
  else if (r.straightAnswers.length < 6) W('reality.straightAnswers', 'fewer than 6 suggests you have not been in enough of these rooms');
  (r.straightAnswers || []).forEach((a, i) => {
    if (!ok(a.answer)) E(`reality.straightAnswers[${i}].answer`, 'required');
    if (!ok(a.caveat)) E(`reality.straightAnswers[${i}].caveat`, 'the honest qualification is what makes the answer land');
  });

  if (!arr(r.limitations)) E('reality.limitations', 'what this does NOT do. Volunteering limits is the cheapest credibility you can buy.');

  (r.modules || []).forEach((mod, i) => {
    if (ok(mod.shortTitle) && mod.shortTitle.length > 16) {
      W(`reality.modules[${i}].shortTitle`, `${mod.shortTitle.length} chars — bubble chart labels overlap past 16`);
    }
    for (const f of ['value', 'ease', 'weeksToLive']) {
      if (typeof mod[f] !== 'number') E(`reality.modules[${i}].${f}`, 'must be a number');
    }
  });

  // ── Act V: move ───────────────────────────────────────────────────────────
  const mv = pov.move || {};
  const vm = mv.valueModel || {};
  if (!arr(vm.inputs)) E('move.valueModel.inputs', 'required — the client must be able to change these and argue with the result');
  (vm.inputs || []).forEach((inp, i) => {
    if (!ok(inp.basis)) W(`move.valueModel.inputs[${i}].basis`, 'say where the default came from or it looks invented');
    if (typeof inp.value !== 'number') E(`move.valueModel.inputs[${i}].value`, 'must be a number');
  });
  if (!arr(vm.outputs)) E('move.valueModel.outputs', 'required');
  (vm.outputs || []).forEach((o, i) => {
    if (typeof o.compute !== 'function') E(`move.valueModel.outputs[${i}].compute`, 'must be a function of the input ids');
  });
  if (!arr(vm.assumptions)) E('move.valueModel.assumptions', 'list every one. Hidden assumptions kill deals at the second meeting.');

  if (!arr(mv.roadmap)) E('move.roadmap', 'required');
  (mv.roadmap || []).forEach((ph, i) => {
    if (!ok(ph.gate)) E(`move.roadmap[${i}].gate`, 'every phase needs a go/no-go decision, otherwise it is a wish list');
  });

  if (!arr(mv.successCriteria)) {
    E('move.successCriteria', 'REQUIRED. Stated exit conditions are what convert a pilot into a phase 2. Their absence is the most common failure of this format.');
  }
  (mv.successCriteria || []).forEach((c, i) => {
    if (!ok(c.target)) E(`move.successCriteria[${i}].target`, 'a criterion without a number is an aspiration');
    if (!ok(c.measuredBy)) E(`move.successCriteria[${i}].measuredBy`, 'say who measures it and how');
  });

  if (!arr(mv.nextSteps)) E('move.nextSteps', 'required');
  (mv.nextSteps || []).forEach((s, i) => {
    if (!ok(s.artefact)) E(`move.nextSteps[${i}].artefact`, 'name the thing that changes hands — "a conversation" is not an artefact');
    if (!['client', 'us', 'joint'].includes(s.owner)) E(`move.nextSteps[${i}].owner`, "must be 'client', 'us' or 'joint'");
    if (!ok(s.when)) E(`move.nextSteps[${i}].when`, 'undated steps do not happen');
  });
  if (!mv.operatingModel || !ok(mv.operatingModel.dayTwo)) {
    E('move.operatingModel.dayTwo', 'who owns this once the pilot ends — the second question every exec asks');
  }
  if (!ok(mv.ask)) E('move.ask', 'the single thing you want them to agree to');

  // ── Domain model ──────────────────────────────────────────────────────────
  const d = pov.domain || {};
  const sourceIds = new Set((d.sources || []).map((s) => s.id));
  const recordIds = new Set((d.records || []).map((x) => x.id));
  const clusterIds = new Set((d.clusters || []).map((c) => c.id));

  if (!arr(d.sources)) E('domain.sources', 'required');
  if (!arr(d.records)) E('domain.records', 'required');
  if (!arr(d.links)) E('domain.links', 'required');
  if (!arr(d.clusters)) E('domain.clusters', 'required — clusters are what turn N incidents into one story');
  if (!arr(d.trend)) E('domain.trend', 'required — the arc is the argument');

  (d.records || []).forEach((rec, i) => {
    if (!sourceIds.has(rec.sourceId)) E(`domain.records[${i}].sourceId`, `"${rec.sourceId}" does not match any domain.sources id`);
    if (!ok(rec.entityId)) E(`domain.records[${i}].entityId`, 'the join key is what makes cross-source inference possible');
    if (!ok(rec.narrative)) E(`domain.records[${i}].narrative`, 'the free-text account is the richest signal and the one nobody mines');
    else if (rec.narrative.length < 120) W(`domain.records[${i}].narrative`, 'thin narrative — write it like a real person under time pressure');
    if (!isProvenance(rec.provenance)) E(`domain.records[${i}].provenance`, 'must be SYNTHETIC|PUBLIC|CLIENT|MODELLED');
    if (![1, 2, 3].includes(rec.priority)) E(`domain.records[${i}].priority`, 'must be 1, 2 or 3');
  });

  (d.links || []).forEach((l, i) => {
    if (!recordIds.has(l.fromRecord)) E(`domain.links[${i}].fromRecord`, `"${l.fromRecord}" is not a known record id`);
    if (!recordIds.has(l.toRecord)) E(`domain.links[${i}].toRecord`, `"${l.toRecord}" is not a known record id`);
    if (l.clusterId && !clusterIds.has(l.clusterId)) E(`domain.links[${i}].clusterId`, `"${l.clusterId}" is not a known cluster id`);
    if (typeof l.confidence !== 'number' || l.confidence < 0 || l.confidence > 1) {
      E(`domain.links[${i}].confidence`, 'must be a number between 0 and 1');
    }
    if (meth && typeof meth.threshold === 'number' && typeof l.confidence === 'number' && l.confidence < meth.threshold) {
      W(`domain.links[${i}].confidence`, `${l.confidence} is below your stated threshold of ${meth.threshold} — either raise it or explain why this link is asserted`);
    }
    if (!ok(l.mechanism)) E(`domain.links[${i}].mechanism`, 'the plain-language causal chain is the whole product');
    if (!['OPEN', 'IN_PROGRESS', 'VERIFIED', 'CLOSED'].includes(l.status)) {
      E(`domain.links[${i}].status`, 'must be OPEN, IN_PROGRESS, VERIFIED or CLOSED');
    }
  });

  const confirmatory = (d.links || []).filter((l) => (l.impact?.cost ?? 0) === 0 && ['VERIFIED', 'CLOSED'].includes(l.status));
  if (arr(d.links) && confirmatory.length === 0) {
    W('domain.links', 'no confirmatory links — showing that a fix worked is what makes the model feel alive rather than a list of problems');
  }

  (d.clusters || []).forEach((c, i) => {
    [...(c.upstreamRecords || []), ...(c.downstreamRecords || [])].forEach((rid) => {
      if (!recordIds.has(rid)) E(`domain.clusters[${i}]`, `references unknown record "${rid}"`);
    });
    if (!ok(c.rootCause)) E(`domain.clusters[${i}].rootCause`, 'required');
    if (!ok(c.resolution)) W(`domain.clusters[${i}].resolution`, 'a cluster with no resolution leaves the story unfinished');
  });

  // trend consistency — every point must carry the same metric keys
  if (arr(d.trend)) {
    const keys = Object.keys(d.trend[0].metrics || {}).sort().join(',');
    d.trend.forEach((pt, i) => {
      const k = Object.keys(pt.metrics || {}).sort().join(',');
      if (k !== keys) E(`domain.trend[${i}].metrics`, 'every trend point must carry the same metric keys');
    });
    if (d.trend.length < 8) W('domain.trend', 'fewer than 8 periods is hard to read as an arc');
  }

  // ── Optional modules ──────────────────────────────────────────────────────
  const touchesPeople = JSON.stringify(pov.domain || {}).match(/employee|person|user|identity|behaviour|behavior|staff|worker/i);
  if (touchesPeople && !pov.optional?.privacy) {
    W('optional.privacy', 'this POV appears to touch personal or behavioural data but has no privacy module. In the EU that is a gating conversation, not an FAQ item.');
  }
  if (pov.optional?.privacy) {
    const pr = pov.optional.privacy;
    if (!ok(pr.lawfulBasis)) E('optional.privacy.lawfulBasis', 'required once personal data is in scope');
    if (!arr(pr.redLines)) E('optional.privacy.redLines', 'state what you will refuse to do — it wins more than it costs');
    if (!arr(pr.stakeholders)) W('optional.privacy.stakeholders', 'name the groups who get a veto, works councils included');
  }

  return { errors, warnings };
}

function isProvenance(v) {
  return ['SYNTHETIC', 'PUBLIC', 'CLIENT', 'MODELLED'].includes(v);
}
