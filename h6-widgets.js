/* H6 widgets: CLL risk-profile workbench. Five synthetic cases. The learner can edit the inputs (IGHV identity, FISH percentage and cutoff,
   TP53 variant allele fraction, tumor fraction, beta-2 microglobulin, Rai stage, age) and watch the derived IGHV status, TP53 pattern,
   tumor-cell allele fraction and CLL-IPI score change, then makes four calls and checks them against a key.
   Everything here is invented: no real patient, no real variant. Plugs into the lesson engine through window.LESSON_WIDGETS.
   Style rules use the prefix h6-. Pure logic is exposed on window.H6_TEST. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- pure logic (rule card in the lesson text) ---------- */
  var IGHV_UNMUTATED_MIN = 98;   /* ERIC 2022: U-CLL at or above 98% germline identity */
  var IGHV_BORDERLINE_MIN = 97;  /* ERIC 2022: borderline 97 to 97.99% */
  var IPI_WEIGHTS = { tp53: 4, ighv: 2, b2m: 2, rai: 1, age: 1 }; /* CLL-IPI table as reproduced in Parikh 2018 */
  var IPI_B2M_CUT = 3.5, IPI_AGE_CUT = 65;
  var PG_DNA_PER_DIPLOID_CELL = 6; /* ERIC 2024 worked example: about 6 pg per diploid human cell */

  function isNum(x) { return typeof x === 'number' && isFinite(x); }

  function ighvStatus(identityPct) {
    if (!isNum(identityPct) || identityPct < 0 || identityPct > 100) return null;
    if (identityPct >= IGHV_UNMUTATED_MIN) return 'Unmutated';
    if (identityPct >= IGHV_BORDERLINE_MIN) return 'Borderline';
    return 'Mutated';
  }

  /* rearrangements: [{ identity: number, productive: boolean }]. Productive ones decide (ERIC 2022). Discordant double productive: treat as unmutated. */
  function ighvFromRearrangements(list) {
    var prod = (list || []).filter(function (r) { return r && r.productive; });
    if (!prod.length) return { status: 'Not determinable', discordant: false };
    var cats = prod.map(function (r) { var s = ighvStatus(r.identity); return s === null ? null : (s === 'Unmutated' ? 'U' : 'M'); });
    if (cats.indexOf(null) >= 0) return { status: null, discordant: false };
    var discordant = cats.indexOf('U') >= 0 && cats.indexOf('M') >= 0;
    if (discordant) return { status: 'Unmutated', discordant: true };
    return { status: ighvStatus(prod[0].identity), discordant: false };
  }

  function tp53Pattern(del17pPct, fishCutoffPct, vafPct, lodPct) {
    if (![del17pPct, fishCutoffPct, vafPct, lodPct].every(isNum)) return null;
    var del = del17pPct >= fishCutoffPct, mut = vafPct >= lodPct && vafPct > 0;
    var pattern = del && mut ? 'both' : (del ? 'del only' : (mut ? 'mutation only' : 'none'));
    return { del17p: del, mutation: mut, aberrant: del || mut, pattern: pattern };
  }

  /* Fraction of cells carrying the variant, assuming a heterozygous variant, no loss of heterozygosity, all non-tumor cells wild type.
     This is the lesson's teaching convention built on the ERIC 2024 example (10% VAF with 20% tumor cells can be fully clonal). */
  function cellFractionCarrying(vafPct, tumorFractionPct) {
    if (!isNum(vafPct) || !isNum(tumorFractionPct) || tumorFractionPct <= 0 || vafPct < 0) return null;
    return Math.min(100, Math.round((200 * vafPct / tumorFractionPct) * 10) / 10);
  }

  function cllIpiScore(p) {
    if (!p || !isNum(p.b2m) || !isNum(p.rai) || !isNum(p.age)) return null;
    var s = 0;
    if (p.tp53Aberrant) s += IPI_WEIGHTS.tp53;
    if (p.ighvUnmutated) s += IPI_WEIGHTS.ighv;
    if (p.b2m > IPI_B2M_CUT) s += IPI_WEIGHTS.b2m;
    if (p.rai >= 1) s += IPI_WEIGHTS.rai;
    if (p.age > IPI_AGE_CUT) s += IPI_WEIGHTS.age;
    return s;
  }
  function cllIpiGroup(score) {
    if (!isNum(score) || score < 0 || score > 10) return null;
    if (score <= 1) return 'Low';
    if (score <= 3) return 'Intermediate';
    if (score <= 6) return 'High';
    return 'Very high';
  }

  /* ERIC 2024 worked example: 20 supporting reads at 1% VAF with 40% library conversion needs 15 ng of DNA at minimum (twice that is advised). */
  function minDnaInputNg(supportingReads, lodPct, conversionPct) {
    if (![supportingReads, lodPct, conversionPct].every(isNum) || supportingReads <= 0 || lodPct <= 0 || conversionPct <= 0 || conversionPct > 100) return null;
    var allelesToSequence = supportingReads / (lodPct / 100);
    var inputAlleles = allelesToSequence / (conversionPct / 100);
    var cells = inputAlleles / 2;
    return Math.round(cells * PG_DNA_PER_DIPLOID_CELL / 1000 * 10) / 10;
  }

  function derive(v) {
    var ighv = ighvFromRearrangements(v.rearr.map(function (r) { return { identity: r.identity, productive: r.productive }; }));
    var tp = tp53Pattern(v.del17p, v.fishCutoff, v.vaf, v.lod);
    var score = tp && ighv.status !== null ? cllIpiScore({ tp53Aberrant: tp.aberrant, ighvUnmutated: ighv.status === 'Unmutated', b2m: v.b2m, rai: v.rai, age: v.age }) : null;
    return { ighv: ighv, tp: tp, score: score, group: cllIpiGroup(score), carrying: tp && tp.del17p ? null : cellFractionCarrying(v.vaf, v.tumor), lohCaveat: !!(tp && tp.del17p) };
  }

  /* ---------- cases (all invented) ---------- */
  var CASES = [
    {
      title: 'Case 1', sample: 'Peripheral blood, CD19-selected. Synthetic sample SYN-A.',
      vals: { rearr: [{ identity: 99.12, productive: true }], del17p: 62, fishCutoff: 10, vaf: 48, lod: 2, tumor: 90, b2m: 4.1, rai: 2, age: 70 },
      note: 'One productive rearrangement. The TP53 variant is a stop-gain that a function database classes as loss of function (invented variant).',
      key: { ighv: 'Unmutated', tp53: 'both', group: 'Very high' },
      trap: { q: 'How should the TP53 result be worded?', opts: ['Single-hit: del(17p) only', 'Multi-hit: a TP53 mutation together with del(17p)', 'A low-burden TP53 clone', 'Not reportable without a second sample'], correct: 1,
        why: 'The mutation is at high allele fraction and del(17p) is also present, so both hits are present. ERIC 2024 describes concomitant mutation and del(17p) as multi-hit, notes that its significance under targeted agents is still inconclusive, and says trials and studies should define the type, burden and number of TP53 defects.' },
      explain: 'Points: TP53 aberration 4, unmutated IGHV 2, beta-2 microglobulin above 3.5 mg/L 2, Rai stage I to IV 1, age above 65 1 = 10, the very high CLL-IPI group.'
    },
    {
      title: 'Case 2', sample: 'Peripheral blood, mononuclear cells without CD19 selection; absolute lymphocyte count high. Synthetic sample SYN-B.',
      vals: { rearr: [{ identity: 95.8, productive: true }], del17p: 3, fishCutoff: 10, vaf: 4, lod: 1, tumor: 90, b2m: 3.0, rai: 0, age: 58 },
      note: 'One productive rearrangement. A TP53 missense variant is classed as loss of function by a function database (invented variant). FISH is below this laboratory\'s validated cutoff.',
      key: { ighv: 'Mutated', tp53: 'mutation only', group: 'High', groupAlt: 'Low' },
      trap: { q: 'The TP53 mutation is at 4% allele fraction, above the laboratory\'s validated detection limit of 1%. What does ERIC 2024 advise for the report?', opts: ['Omit it: variants under 10% are not reported', 'Call it subclonal and leave it out of the risk assessment', 'Report it as a low-burden TP53 mutation; no allele-fraction cutoff is set, only the validated limit of detection', 'Repeat by Sanger sequencing and report only if confirmed'], correct: 2,
        why: 'ERIC 2024 no longer recommends a specific VAF cutoff for reporting. The laboratory reports pathogenic variants above its validated limit of detection and uses the term low-burden for variants under 10%. Sanger sequencing detects roughly 10 to 20% VAF, so it would miss this variant.' },
      explain: 'Points: TP53 aberration 4, everything else 0 = 4, the high CLL-IPI group, even though IGHV is mutated. Lesson convention: a low-burden mutation is scored as a TP53 aberration. The CLL-IPI was derived in the Sanger era and its source text pairs the TP53 call with a mutation cutoff of at least 10%, so its validity at 4% VAF is not established. Scoring it as 0 (IGHV mutated, nothing else) gives Low, which this key also accepts.'
    },
    {
      title: 'Case 3', sample: 'Peripheral blood, CD19-selected. Synthetic sample SYN-C.',
      vals: { rearr: [{ identity: 97.4, productive: true }], del17p: 1, fishCutoff: 10, vaf: 0, lod: 1, tumor: 90, b2m: 2.8, rai: 0, age: 61 },
      note: 'One productive rearrangement. No TP53 variant above the detection limit. Stereotyped subset assignment not yet run.',
      key: { ighv: 'Borderline', tp53: 'none', group: 'Low', groupAlt: 'Intermediate' },
      trap: { q: 'How should the IGHV result be reported?', opts: ['Mutated by the formal rule (below 98%), with a borderline flag; run the subset #2 and #8 check and follow closely', 'Unmutated, because it is within 3% of germline', 'Not determinable, because it is neither clearly mutated nor unmutated', 'Mutated; no further comment is needed'], correct: 0,
        why: 'ERIC 2022 classes 97 to 97.99% as borderline and gives a formal assignment to the mutated group, but cautions about prognosis in borderline cases, which are enriched for stereotyped subset #2, and asks for follow-up. Subset membership is part of the standard report.' },
      explain: 'Points: 0 under the lesson convention that borderline counts as mutated for the CLL-IPI = low risk. That convention is the lesson\'s own and the group is lesson-defined; I did not verify how the CLL-IPI handled borderline values. Scoring borderline as unmutated gives 2 points, Intermediate, which this key also accepts.'
    },
    {
      title: 'Case 4', sample: 'Peripheral blood, CD19-selected. Synthetic sample SYN-D.',
      vals: { rearr: [{ identity: 99.0, productive: true }, { identity: 95.8, productive: true }], del17p: 2, fishCutoff: 10, vaf: 0, lod: 1, tumor: 90, b2m: 3.1, rai: 1, age: 66 },
      note: 'Two productive IGHV rearrangements with discordant identity. Flow cytometry shows two B-cell populations.',
      key: { ighv: 'Unmutated', tp53: 'none', group: 'High' },
      trap: { q: 'What should the IGHV section of the report say?', opts: ['Mutated, because one rearrangement is below 98%', 'Borderline, from the average of the two identities (97.4%)', 'Report the dominant clone only, with no comment', 'Report both rearrangements, state that two populations were confirmed, and favor managing as unmutated'], correct: 3,
        why: 'ERIC 2022: for double productive rearrangements with discordant status, check the immunophenotype for two clones, report both, and consider the case unmutated (safer), with close follow-up. Averaging has no basis in the recommendation.' },
      explain: 'Points: unmutated IGHV 2, Rai I 1, age above 65 1 = 4, the high CLL-IPI group. Under ERIC 2022 this call rests on a low-evidence recommendation (fewer than 0.1% of CLL).'
    },
    {
      title: 'Case 5', sample: 'Lymph node biopsy with about 20% tumor cells, no selection. Synthetic sample SYN-E.',
      vals: { rearr: [{ identity: 98.5, productive: true }], del17p: 2, fishCutoff: 10, vaf: 10, lod: 1, tumor: 20, b2m: 3.9, rai: 3, age: 63 },
      note: 'One productive rearrangement. The TP53 variant is a loss-of-function change (invented). FISH shows no del(17p) above the cutoff. The sample is mostly non-tumor cells.',
      key: { ighv: 'Unmutated', tp53: 'mutation only', group: 'Very high' },
      trap: { q: 'The TP53 variant is at 10% allele fraction. What is the best reading?', opts: ['A minor subclone in about 10% of tumor cells', 'It may well be present in every tumor cell, because only about 20% of the cells in this sample are tumor', 'A sequencing artifact, because it is at the Sanger limit', 'Clonal hematopoiesis, so exclude it'], correct: 1,
        why: 'ERIC 2024 gives this scenario: a 10% variant in a sample with 20% cancer cells can be fully clonal if there is no loss of heterozygosity (none is expected here, since FISH shows no del(17p)). Allele fraction has to be read against tumor content. Clonal hematopoiesis cannot be ruled out entirely in unseparated cells, but that is not the first reading here.' },
      explain: 'Points: TP53 aberration 4, unmutated IGHV 2, beta-2 microglobulin above 3.5 mg/L 2, Rai III 1 = 9, the very high group. The FISH cutoff here is this synthetic laboratory\'s own validated cutoff; ERIC 2024 says no generic cutoff applies.'
    }
  ];

  var IGHV_OPTS = ['Unmutated', 'Borderline', 'Mutated', 'Not determinable'];
  var TP53_OPTS = [['none', 'No TP53 aberration'], ['del only', 'del(17p) only'], ['mutation only', 'Mutation only'], ['both', 'Mutation and del(17p)']];
  var GROUP_OPTS = ['Low', 'Intermediate', 'High', 'Very high'];

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  /* ---------- styles ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.h6-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.h6-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.h6-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h6-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h6-tabs button.done::after{content:" \\2713"}' +
    '.h6-sample{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.h6-note{font-size:14px;color:var(--muted);margin:6px 0 10px}' +
    '.h6-grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin:10px 0}' +
    '.h6-grid label{display:flex;flex-direction:column;gap:4px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}' +
    '.h6-grid input{min-height:40px;padding:0 10px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:15px var(--font-mono,monospace)}' +
    '.h6-grid input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.h6-rearr{border:1px solid var(--line);border-radius:var(--radius-sm);padding:8px 12px;margin:8px 0;background:var(--bg)}' +
    '.h6-rearr label{display:inline-flex;gap:6px;align-items:center;margin-right:14px;font-size:14px;text-transform:none;letter-spacing:0;color:var(--text)}' +
    '.h6-res{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin:14px 0}' +
    '.h6-res div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px}' +
    '.h6-res span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.h6-res b{display:block;font:600 19px var(--font-display);margin-top:2px}' +
    '.h6-res small{display:block;color:var(--muted);font-size:13px;margin-top:2px}' +
    '.h6-q{margin:14px 0 6px;font-weight:600;font-size:15px}' +
    '.h6-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.h6-seg button{min-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer;text-align:left}' +
    '.h6-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.h6-seg button:focus-visible,.h6-tabs button:focus-visible,.h6-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.h6-act{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 10px}' +
    '.h6-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h6-act button.h6-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h6-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.h6-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.h6-key ul{margin:6px 0;padding-left:20px}.h6-key li{margin:3px 0}' +
    '.h6-ok{color:var(--good);font-weight:600}.h6-bad{color:var(--warn);font-weight:600}' +
    '.h6-tiny{font-size:13px;color:var(--muted);margin:8px 0 0}' +
    '.h6-plan{margin-top:18px;border-top:1px solid var(--line);padding-top:14px}';
  document.head.appendChild(style);

  /* ---------- widget ---------- */
  var NUM_FIELDS = [
    ['del17p', 'del(17p) FISH, % nuclei', '0.1'], ['fishCutoff', 'Lab FISH cutoff, % (invented)', '0.1'], ['vaf', 'TP53 VAF, %', '0.1'], ['lod', 'Validated LoD, % VAF', '0.1'],
    ['tumor', 'Tumor cells in sample, %', '1'], ['b2m', 'Beta-2 microglobulin, mg/L', '0.1'], ['rai', 'Rai stage (0 to 4)', '1'], ['age', 'Age, years', '1']
  ];

  function lab(host) {
    var cur = 0;
    var vals = CASES.map(function (c) { return clone(c.vals); });
    var calls = CASES.map(function () { return { ighv: '', tp53: '', group: '', trap: -1 }; });
    var checked = CASES.map(function () { return false; });
    host.innerHTML = '<div class="h6-lab" id="h6-root"></div>';
    var root = host.querySelector('#h6-root');

    function outputsHtml() {
      var v = vals[cur], d = derive(v);
      var ighvTxt = d.ighv.status === null ? 'Check inputs' : d.ighv.status;
      var ighvSub = d.ighv.discordant ? 'Discordant double productive: treated as unmutated (ERIC 2022)' : (v.rearr.length > 1 ? 'Decided by the productive rearrangement(s)' : '98% and above unmutated; 97 to 97.99% borderline');
      var tpTxt = d.tp === null ? 'Check inputs' : ({ 'none': 'No aberration', 'del only': 'del(17p) only', 'mutation only': 'Mutation only', 'both': 'Mutation and del(17p)' }[d.tp.pattern]);
      var carry = d.lohCaveat ? 'n/a' : (d.carrying === null ? 'n/a' : d.carrying + '%');
      return '<div class="h6-res" aria-live="polite">' +
        '<div><span>IGHV status</span><b>' + esc(ighvTxt) + '</b><small>' + esc(ighvSub) + '</small></div>' +
        '<div><span>TP53 pattern</span><b>' + esc(tpTxt) + '</b><small>del(17p) positive at or above the cutoff; mutation reported at or above the LoD</small></div>' +
        '<div><span>Tumor cells carrying the variant</span><b>' + esc(carry) + '</b><small>' + (d.lohCaveat ? 'LOH present (del(17p) positive): formula not valid' : 'Heterozygous, no loss of heterozygosity assumed (lesson convention)') + '</small></div>' +
        '<div><span>CLL-IPI</span><b>' + (d.score === null ? 'n/a' : d.score + ' · ' + esc(d.group)) + '</b><small>0 to 1 low, 2 to 3 intermediate, 4 to 6 high, 7 to 10 very high</small></div></div>';
    }

    function seg(group, label, opts, selected) {
      return '<div class="h6-seg" role="group" aria-label="' + esc(label) + '">' + opts.map(function (o, i) {
        var val = typeof o === 'string' ? o : o[0], txt = typeof o === 'string' ? o : o[1];
        return '<button type="button" data-g="' + group + '" data-v="' + esc(val) + '" aria-pressed="' + (String(selected) === String(val)) + '"' + (checked[cur] ? ' disabled' : '') + '>' + esc(txt) + '</button>';
      }).join('') + '</div>';
    }

    function render() {
      var c = CASES[cur], v = vals[cur], k = calls[cur];
      var h = '<div class="h6-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="h6-sample">' + esc(c.title) + ' of ' + CASES.length + ' · ' + esc(c.sample) + '</p><p class="h6-note">' + esc(c.note) + '</p>';
      h += '<div class="h6-rearr" role="group" aria-label="IGHV rearrangements">' + v.rearr.map(function (r, i) {
        return '<label>IGHV identity to germline, %<input type="number" step="0.01" min="0" max="100" data-r="' + i + '" value="' + esc(r.identity) + '"></label>' +
          '<label><input type="checkbox" data-rp="' + i + '"' + (r.productive ? ' checked' : '') + '> productive</label>';
      }).join('<br>') + '</div>';
      h += '<div class="h6-grid">' + NUM_FIELDS.map(function (f) {
        return '<label>' + esc(f[1]) + '<input type="number" inputmode="decimal" step="' + f[2] + '" min="0" data-f="' + f[0] + '" value="' + esc(v[f[0]]) + '"></label>';
      }).join('') + '</div>';
      h += '<div id="h6-out">' + outputsHtml() + '</div>';
      h += '<p class="h6-q">Your call 1: IGHV status</p>' + seg('ighv', 'IGHV status', IGHV_OPTS, k.ighv);
      h += '<p class="h6-q">Your call 2: TP53 pattern</p>' + seg('tp53', 'TP53 pattern', TP53_OPTS, k.tp53);
      h += '<p class="h6-q">Your call 3: CLL-IPI group</p>' + seg('group', 'CLL-IPI group', GROUP_OPTS, k.group);
      h += '<p class="h6-q">Your call 4: ' + esc(c.trap.q) + '</p>' + seg('trap', c.trap.q, c.trap.opts.map(function (o, i) { return [i, o]; }), k.trap);
      h += '<div class="h6-act"><button type="button" class="h6-go" data-act="check"' + (checked[cur] ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this case</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case</button>' : '') + '</div><div id="h6-fb" aria-live="polite"></div>';
      h += planner();
      root.innerHTML = h;
      if (checked[cur]) feedback();
    }

    function planner() {
      return '<div class="h6-plan"><p class="h6-q">Side tool: DNA input for a low-burden TP53 assay</p>' +
        '<p class="h6-note">The ERIC 2024 worked example: 20 supporting reads, 1% detection limit, 40% library conversion gives 15 ng at minimum; ERIC suggests at least twice that. Change the numbers to see the minimum move.</p>' +
        '<div class="h6-grid"><label>Supporting reads wanted<input type="number" min="1" step="1" id="h6-p-reads" value="20"></label>' +
        '<label>Detection limit, % VAF<input type="number" min="0.1" step="0.1" id="h6-p-lod" value="1"></label>' +
        '<label>Library conversion, %<input type="number" min="1" max="100" step="1" id="h6-p-conv" value="40"></label></div>' +
        '<div class="h6-res" aria-live="polite"><div><span>Minimum DNA input</span><b id="h6-p-out">15 ng</b><small>Lesson arithmetic; about 6 pg of DNA per diploid cell</small></div></div></div>';
    }
    function updatePlanner() {
      var n = minDnaInputNg(+root.querySelector('#h6-p-reads').value, +root.querySelector('#h6-p-lod').value, +root.querySelector('#h6-p-conv').value);
      root.querySelector('#h6-p-out').textContent = n === null ? 'Check inputs' : n + ' ng';
    }

    function feedback() {
      var c = CASES[cur], k = calls[cur], key = c.key, d = derive(clone(c.vals)), mine = derive(vals[cur]);
      var edited = JSON.stringify(vals[cur]) !== JSON.stringify(c.vals);
      var tpLabel = function (p) { return (TP53_OPTS.filter(function (o) { return o[0] === p; })[0] || ['', 'not answered'])[1]; };
      var rows = [
        ['IGHV status', k.ighv, key.ighv, k.ighv === key.ighv],
        ['TP53 pattern', k.tp53 ? tpLabel(k.tp53) : '', tpLabel(key.tp53), k.tp53 === key.tp53],
        ['CLL-IPI group', k.group, key.group + (key.groupAlt ? ' (or ' + key.groupAlt + ')' : ''), k.group === key.group || (!!key.groupAlt && k.group === key.groupAlt)],
        ['Call 4', k.trap >= 0 ? c.trap.opts[k.trap] : '', c.trap.opts[c.trap.correct], +k.trap === c.trap.correct]
      ];
      var h = '<div class="h6-key"><h4>Key</h4><ul>' + rows.map(function (r) {
        return '<li><b class="' + (r[3] ? 'h6-ok' : 'h6-bad') + '">' + (r[3] ? 'Matches' : 'Differs') + '</b> · ' + esc(r[0]) + ': you chose ' + esc(r[1] || 'nothing') + '; key: ' + esc(r[2]) + '</li>';
      }).join('') + '</ul>' +
        '<p>' + esc(c.trap.why) + '</p><p>' + esc(c.explain) + '</p>' +
        (edited ? '<p class="h6-tiny">You edited the inputs. The key always uses the original case values (derived there: ' + esc(d.group || 'n/a') + ' by CLL-IPI); your edited values currently give ' + esc(mine.group || 'n/a') + '.</p>' : '') +
        '<p class="h6-tiny">The key is one defensible answer under the rule card in the lesson text, not a laboratory rule. The cutoffs and values in the cases are invented.</p></div>';
      root.querySelector('#h6-fb').innerHTML = h;
    }

    root.addEventListener('input', function (e) {
      var t = e.target, v = vals[cur];
      if (t.hasAttribute('data-r')) v.rearr[+t.getAttribute('data-r')].identity = t.value === '' ? NaN : +t.value;
      else if (t.hasAttribute('data-f')) v[t.getAttribute('data-f')] = t.value === '' ? NaN : +t.value;
      else if (t.id && t.id.indexOf('h6-p-') === 0) { updatePlanner(); return; }
      else return;
      root.querySelector('#h6-out').innerHTML = outputsHtml();
    });
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-rp')) { vals[cur].rearr[+t.getAttribute('data-rp')].productive = t.checked; root.querySelector('#h6-out').innerHTML = outputsHtml(); }
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-g')) {
        var g = b.getAttribute('data-g'), val = b.getAttribute('data-v');
        calls[cur][g] = g === 'trap' ? +val : val;
        Array.prototype.forEach.call(b.parentNode.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); var fb = root.querySelector('#h6-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { vals[cur] = clone(CASES[cur].vals); calls[cur] = { ighv: '', tp53: '', group: '', trap: -1 }; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { h6lab: function (host) { lab(host); } };
  window.H6_TEST = {
    ighvStatus: ighvStatus, ighvFromRearrangements: ighvFromRearrangements, tp53Pattern: tp53Pattern, cellFractionCarrying: cellFractionCarrying,
    cllIpiScore: cllIpiScore, cllIpiGroup: cllIpiGroup, minDnaInputNg: minDnaInputNg, derive: derive, CASES: CASES
  };
})();
