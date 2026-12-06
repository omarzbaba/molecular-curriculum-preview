/* G5 widgets: carrier-screening residual-risk calculator (lab). Four modules and six predict-then-check cases.
   Module A: panel-based autosomal recessive residual risk (prior carrier frequency, detection rate, partner status).
   Module B: SMA copy-number residual risk from a published allele-frequency model (Sugarman 2012, Table 2 values).
   Module C: penetrance of a high-frequency genotype (HFE p.C282Y homozygosity), endpoint-defined.
   Module D: method fit by condition (what each method can and cannot see).
   Every person and gene here is invented or generic. No patient data. "SYN-R1" is a fictional gene.
   Published parameters are shown with their source tags; teaching values are labelled as such in the lesson text.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix g5-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- pure logic (exposed as G5_TEST) ---------- */
  function inUnit(x) { return typeof x === 'number' && isFinite(x) && x >= 0 && x <= 1; }
  /* Residual carrier risk after a negative result, approximate form: prior x (1 - detection). */
  function residualApprox(f, d) {
    if (!inUnit(f) || !inUnit(d)) throw new RangeError('prior and detection must be between 0 and 1');
    return f * (1 - d);
  }
  /* Same quantity by Bayes' theorem: the denominator is everyone who tests negative. */
  function residualBayes(f, d) {
    if (!inUnit(f) || !inUnit(d)) throw new RangeError('prior and detection must be between 0 and 1');
    var miss = f * (1 - d);
    return miss / (miss + (1 - f));
  }
  /* Autosomal recessive: each carrier passes the variant with probability 1/2, so a couple's chance of an affected child is a*b/4. */
  function coupleRisk(a, b) {
    if (!inUnit(a) || !inUnit(b)) throw new RangeError('risks must be between 0 and 1');
    return a * b / 4;
  }
  function oneIn(p) {
    if (!(p > 0)) return 'none';
    return '1 in ' + Math.round(1 / p).toLocaleString('en-US');
  }

  /* CF panel detection among CF chromosomes (percent). Source: Watson 2004, Table 1 totals (25 rows) minus the two rows later
     removed from the panel (I148T and 1078delT). The subtraction is the lesson's arithmetic. */
  var CF_TABLE_TOTAL = { nhw: 88.40, hisp: 71.90, aa: 64.51, asian: 48.93, aj: 94.14, pan: 84.00 };
  var CF_REMOVED = { nhw: 0.09 + 0.02, hisp: 0.09 + 0.09, aa: 0.05 + 0.00, asian: 0.00 + 0.00, aj: 0.10 + 0.00, pan: 0.08 + 0.03 };
  var CF_LABEL = { nhw: 'Non-Hispanic Caucasian', hisp: 'Hispanic Caucasian', aa: 'African American', asian: 'Asian American', aj: 'Ashkenazi Jewish', pan: 'Pan-ethnic (US)' };
  var CF_DETECTION = {};
  Object.keys(CF_TABLE_TOTAL).forEach(function (k) { CF_DETECTION[k] = Math.round((CF_TABLE_TOTAL[k] - CF_REMOVED[k]) * 100) / 100; });

  /* SMN1 allele frequencies by group (Sugarman 2012, Table 2). a = 0-copy chromosome (deletion or conversion), b = 1 copy,
     c = 2 copies, d = 1 copy with an intragenic variant (presumed constant, 0.02%). Published a priori carrier frequency and
     reduced risks (Table 3) are kept beside them for comparison. */
  var SMA = {
    pan:   { label: 'Pan-ethnic', a: 0.0092, b: 0.9202, c: 0.0704, d: 0.0002, f: 54, det: 91.2, r2: 527, r3: 5400 },
    cau:   { label: 'Caucasian', a: 0.0106, b: 0.9530, c: 0.0363, d: 0.0002, f: 47, det: 94.8, r2: 834, r3: 5600 },
    aj:    { label: 'Ashkenazi Jewish', a: 0.0073, b: 0.9191, c: 0.0734, d: 0.0002, f: 67, det: 90.5, r2: 611, r3: 5400 },
    asian: { label: 'Asian', a: 0.0083, b: 0.9442, c: 0.0474, d: 0.0002, f: 59, det: 93.3, r2: 806, r3: 5600 },
    hisp:  { label: 'Hispanic', a: 0.0072, b: 0.9140, c: 0.0786, d: 0.0002, f: 68, det: 90.0, r2: 579, r3: 5400 },
    ai:    { label: 'Asian Indian', a: 0.0096, b: 0.9088, c: 0.0815, d: 0.0002, f: 52, det: 90.2, r2: 443, r3: 5400 },
    aa:    { label: 'African American', a: 0.0068, b: 0.7179, c: 0.2751, d: 0.0002, f: 72, det: 70.5, r2: 130, r3: 4200 }
  };
  /* Genotype table under Hardy-Weinberg. Copies are counted as the assay counts them (a=0, b=1, c=2, d=1); a chromosome is
     non-functional if it is a or d. A carrier has exactly one non-functional chromosome. Copy classes: 0, 1, 2, 3 (meaning 3 or more). */
  function smaTable(group) {
    var g = SMA[group]; if (!g) throw new RangeError('unknown group');
    var al = [{ p: g.a, n: 0, bad: 1 }, { p: g.b, n: 1, bad: 0 }, { p: g.c, n: 2, bad: 0 }, { p: g.d, n: 1, bad: 1 }];
    var tot = [0, 0, 0, 0], car = [0, 0, 0, 0];
    al.forEach(function (x) { al.forEach(function (y) {
      var k = Math.min(x.n + y.n, 3), pr = x.p * y.p;
      tot[k] += pr; if (x.bad + y.bad === 1) car[k] += pr;
    }); });
    return { tot: tot, car: car };
  }
  /* Probability of being a carrier given a copy-number class (0, 1, 2, 3 = 3 or more), no family history. */
  function smaCarrierGivenCopies(group, copies) {
    var t = smaTable(group), k = Math.max(0, Math.min(3, copies));
    return t.tot[k] > 0 ? t.car[k] / t.tot[k] : 0;
  }
  /* A priori carrier probability (all copy classes). */
  function smaPrior(group) {
    var t = smaTable(group);
    return t.car.reduce(function (s, x) { return s + x; }, 0) / t.tot.reduce(function (s, x) { return s + x; }, 0);
  }
  /* Among 2-copy carriers, the share that is [2+0] (two copies on one chromosome, deletion on the other) rather than [1 + 1-with-variant]. */
  function smaSilentShare(group) {
    var g = SMA[group]; if (!g) throw new RangeError('unknown group');
    var s = 2 * g.a * g.c, v = 2 * g.b * g.d;
    return s / (s + v);
  }

  /* HFE p.C282Y homozygotes: UK Biobank (European descent, age 40-70). Pilling 2019 abstract values. */
  var HFE = { freqOneIn: 156, men: { pen: 0.217, num: 281, den: 1294 }, women: { pen: 0.098, num: 156, den: 1596 } };
  function expectedDiagnosed(n, freqOneIn, pen) {
    if (!(n >= 0) || !(freqOneIn > 0) || !inUnit(pen)) throw new RangeError('bad input');
    var homo = n / freqOneIn;
    return { homozygotes: homo, diagnosed: homo * pen };
  }

  /* Method fit. Each entry says what the usual first method sees and what a negative leaves open. Source tags are lesson reference ids. */
  var METHODS = {
    cf: { name: 'Cystic fibrosis (CFTR)', first: 'Targeted variant panel (minimum: the 23-variant panel) or comprehensive sequencing with classification-based reporting.', sees: 'Panel: only the listed variants. Sequencing: coding regions and the +/-2 bp splice junctions; large deletions and duplications need a dosage method or a validated bioinformatic call.', residual: 'Rare and undetected variants, large deletions or duplications, deep intronic variants (the two intronic variants of the 23-variant panel must still be reported, by a separate assay if needed). Detection falls as ancestry departs from the groups the panel was built on.', refs: 'WATSON04, DEIGNAN20' },
    sma: { name: 'Spinal muscular atrophy (SMN1)', first: 'SMN1 copy number (dosage), because the usual loss is a deletion or gene conversion.', sees: 'Copy number 0, 1, 2 or 3 or more. A single copy means a carrier unless a variant under the primers or probe made it look like one.', residual: 'Two-copy carriers (two copies on one chromosome, none on the other) and carriers with a point variant. Sequence-based screening is made harder by the near-identical SMN2.', refs: 'SUGARMAN12, PRIOR11, GREGG21' },
    hb: { name: 'Hemoglobin disorders (HBB, HBA1, HBA2)', first: 'Hematological (biochemical) tests first, with DNA analysis used to define the variants.', sees: 'Hematological (biochemical) tests identify carriers; DNA analysis names the variant and supports prenatal diagnosis and atypical cases.', residual: 'A DNA panel that reads only sequence changes can miss deletions, which cause most alpha-thalassemia and are technically hard to assess. The cutoffs for the hematological tests were not read for this lesson.', refs: 'TRAEGER15, GREGG21' },
    hem: { name: 'Hemophilia A and B (F8, F9; X-linked)', first: 'Variant testing; the review proposes more sensitive methods and more than one tissue when mosaicism is possible.', sees: 'The variant in the tested sample, at the sensitivity of the method.', residual: 'In sporadic cases a negative test in the mother does not close the question: low-level somatic or gonosomal mosaicism can be missed by conventional sequencing. No numeric recurrence figure is given in this lesson.', refs: 'LANNOY20, GREGG21' },
    hh: { name: 'Hereditary hemochromatosis (HFE)', first: 'HFE genotype (p.C282Y and p.H63D) read together with serum ferritin.', sees: 'The genotype. Genotype alone does not say who will have iron overload.', residual: 'The open question is penetrance, not detection: most homozygotes did not have a recorded diagnosis within the follow-up of one cohort.', refs: 'KOWDLEY19, PILLING19' }
  };

  /* ---------- cases: predict, then check ---------- */
  function placeCorrect(correct, others, pos) {
    var out = others.slice(0, 3); out.splice(pos, 0, correct); return out;
  }
  var CASES = [
    { id: 'c1', title: 'Case 1', module: 'A', correct: 1,
      brief: 'Individual P1 is screened for a recessive condition in a fictional gene, SYN-R1. The prior carrier frequency is 1 in 40 and the panel detects 80% of carriers. The result is negative.',
      params: { A: { n: 40, det: 80, partner: 'untested' } },
      question: 'What is the residual carrier risk for P1?',
      options: function () { var f = 1 / 40, d = 0.8; return placeCorrect(oneIn(residualApprox(f, d)), [oneIn(f * d), oneIn(1 / (40 * d)), oneIn(f)], 1); },
      explain: function () { var f = 1 / 40, d = 0.8; return 'Prior x (1 - detection) = 1/40 x 0.2 = ' + oneIn(residualApprox(f, d)) + '. The exact Bayes form is ' + oneIn(residualBayes(f, d)) + ', so the shortcut is fine when the prior is small. A negative result lowers the risk five-fold here; it does not remove it.'; } },
    { id: 'c2', title: 'Case 2', module: 'A', correct: 0,
      brief: 'Two individuals test negative on the same CF-style panel. P2a is in a group where the panel detects 88.3% of carriers; P2b is in a group where it detects 48.9% (Watson 2004 patient-chromosome values, derived as described in the lesson). To isolate the detection effect, the prior is set the same, 1 in 25 (a teaching value, not a published estimate for either group).',
      params: { A: { n: 25, det: CF_DETECTION.asian, partner: 'untested' } },
      question: 'The calculator shows P2b. Compared with P2a, how much residual risk does P2b carry?',
      options: function () { var r = residualApprox(0.04, CF_DETECTION.asian / 100) / residualApprox(0.04, CF_DETECTION.nhw / 100); return placeCorrect('About ' + Math.round(r) + ' times higher', ['About the same', 'About 2 times lower', 'About 10 times higher'], 0); },
      explain: function () { var a = residualApprox(0.04, CF_DETECTION.nhw / 100), b = residualApprox(0.04, CF_DETECTION.asian / 100); return 'P2a: ' + oneIn(a) + '. P2b: ' + oneIn(b) + '. The ratio of the misses, (1 - 0.489) / (1 - 0.883), is ' + (b / a).toFixed(1) + '. The Asian value rests on only about 125 chromosomes in the source, so it is far less precise than the 4-fold contrast suggests. In practice the priors also differ between groups, so a real comparison needs the group-specific carrier frequency; this case holds it fixed to show the detection effect alone.'; } },
    { id: 'c3', title: 'Case 3', module: 'A', correct: 2,
      brief: 'P3 tests negative for SYN-R1 (prior 1 in 40, detection 80%). P3 has a partner who is a confirmed carrier of a SYN-R1 variant.',
      params: { A: { n: 40, det: 80, partner: 'carrier' } },
      question: 'What is the chance that their child is affected?',
      options: function () { var r = residualApprox(1 / 40, 0.8); return placeCorrect(oneIn(coupleRisk(r, 1)), [oneIn(r), '1 in 4', oneIn(coupleRisk(r, 1) / 2)], 2); },
      explain: function () { var r = residualApprox(1 / 40, 0.8); return 'The partner is certain to carry (1). P3 carries with probability ' + oneIn(r) + '. If both carry, one child in four is affected, so ' + oneIn(r) + ' x 1 x 1/4 = ' + oneIn(coupleRisk(r, 1)) + '. A negative screen on one partner is what turns a 1 in 4 problem into a small one.'; } },
    { id: 'c4', title: 'Case 4', module: 'B', correct: 3,
      brief: 'P4a and P4b each have two SMN1 copies and no family history of SMA. P4a is in the Caucasian group of the Sugarman report and P4b in the African American group. The calculator shows P4a.',
      params: { B: { group: 'cau', copies: 2, history: 'none', partner: 'untested' } },
      question: 'Compared with P4a, what does the model give for the carrier probability of P4b after the same two-copy result?',
      options: function () { var r = smaCarrierGivenCopies('aa', 2) / smaCarrierGivenCopies('cau', 2); return ['About the same', 'About 6 times lower', 'About 2 times higher', 'About ' + Math.round(r) + ' times higher']; },
      explain: function () { return 'Model: P4a ' + oneIn(smaCarrierGivenCopies('cau', 2)) + ', P4b ' + oneIn(smaCarrierGivenCopies('aa', 2)) + '. The published reduced risks are 1 in 834 and 1 in 130. The African American group has many more two-copy chromosomes, so many more two-copy people are silent carriers, and detection by a one-copy result is 70.5% against 94.8%. Ethnicity here is the group assigned from the requisition, which limits how far the number can be taken for an admixed person.'; } },
    { id: 'c5', title: 'Case 5', module: 'B', correct: 1,
      brief: 'A parent of a child with SMA (SMN1 loss confirmed in the child) has two SMN1 copies on dosage testing. The parent has no other result. In the calculator the history is set to a known carrier.',
      params: { B: { group: 'pan', copies: 2, history: 'known', partner: 'untested' } },
      question: 'How should the two-copy result be read?',
      options: function () { return ['Not a carrier, so the child\'s result must be wrong', 'Two copies does not exclude carrier status: a silent carrier (two copies on one chromosome, none on the other) is the usual explanation', 'Carrier risk is now 1 in 527', 'Repeat the test until it shows one copy']; },
      explain: function () { return 'A dosage result counts copies, not chromosomes. Two copies can be [1+1] or [2+0]. For a known carrier the [2+0] silent form (or a carrier with a point variant) is the consistent explanation; the lesson\'s model puts about ' + Math.round(smaSilentShare('pan') * 100) + '% of two-copy carriers in the [2+0] form for the pan-ethnic group. One report found 8.5% of obligate-carrier parents had two copies (Sugarman 2012). The lesson\'s sources do not quantify de novo events, so this case does not rule them out.'; } },
    { id: 'c6', title: 'Case 6', module: 'C', correct: 2,
      brief: 'A laboratory reports that a 55-year-old man is homozygous for HFE p.C282Y. He has no symptoms. In the calculator, the male figure from the UK Biobank report is loaded.',
      params: { C: { sex: 'men', n: 100000 } },
      question: 'What does the cohort figure say about this result?',
      options: function () { return ['He will develop hemochromatosis', 'He has the disease now, whatever his tests show', 'Roughly one in five men with this genotype had a recorded diagnosis by the end of follow-up of about seven years, so the genotype raises risk but does not decide the outcome', 'The result is a variant of uncertain significance']; },
      explain: function () { return 'In the cohort, 21.7% of homozygous men (281 of 1,294) and 9.8% of homozygous women (156 of 1,596) had a diagnosis of hemochromatosis by the end of follow-up (mean seven years, maximum 9.4). The figure counts recorded diagnoses, not iron overload, and follow-up was short, so it is a floor on lifetime risk, not a measure of it. Iron studies and ferritin, not the genotype alone, decide management.'; } }
  ];

  /* ---------- widget ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.g5-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.g5-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.g5-tabs button,.g5-cases button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.g5-tabs button[aria-pressed=true],.g5-cases button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.g5-cases{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}' +
    '.g5-cases button.done::after{content:" \\2713"}' +
    '.g5-h{margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.g5-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin:12px 0}' +
    '.g5-f label{display:block;font-size:13px;color:var(--muted);margin-bottom:4px}' +
    '.g5-f input,.g5-f select{width:100%;min-height:42px;padding:0 10px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:15px var(--font-body)}' +
    '.g5-f input:focus-visible,.g5-f select:focus-visible,.g5-tabs button:focus-visible,.g5-cases button:focus-visible,.g5-act button:focus-visible,.g5-opts button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.g5-res{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin:14px 0}' +
    '.g5-res div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px}' +
    '.g5-res span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.g5-res b{display:block;font:600 20px var(--font-display);margin-top:2px}' +
    '.g5-res small{display:block;color:var(--muted);font-size:13px;margin-top:2px}' +
    '.g5-case{border-left:3px solid var(--line-strong);padding:8px 14px;margin:0 0 12px;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.g5-case p{margin:6px 0}' +
    '.g5-opts{display:grid;gap:8px;margin:8px 0}' +
    '.g5-opts button{min-height:44px;text-align:left;padding:8px 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:15px var(--font-body);cursor:pointer}' +
    '.g5-opts button[aria-checked=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.g5-ok{color:var(--good);font-weight:600}.g5-bad{color:var(--warn);font-weight:600}' +
    '.g5-note{font-size:13px;color:var(--muted);margin:8px 0 0}' +
    '.g5-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.g5-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.g5-act button.g5-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}';
  document.head.appendChild(style);

  function field(id, label, control) { return '<div class="g5-f"><label for="' + id + '">' + esc(label) + '</label>' + control + '</div>'; }
  function select(id, opts, val) {
    return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }
  function result(label, big, small) { return '<div><span>' + esc(label) + '</span><b>' + esc(big) + '</b><small>' + esc(small || '') + '</small></div>'; }
  function pct(x) { return (Math.round(x * 10) / 10) + '%'; }

  function lab(host) {
    var mod = 'A', caseIdx = -1, picked = {}, checked = {};
    var st = { A: { n: 40, det: 80, partner: 'untested' }, B: { group: 'pan', copies: 2, history: 'none', partner: 'untested' }, C: { sex: 'men', n: 100000 }, D: { cond: 'cf' } };
    host.innerHTML = '<div class="g5-lab" id="g5-root"></div>';
    var root = host.querySelector('#g5-root');
    var $ = function (id) { return root.querySelector('#' + id); };

    function frame() {
      var h = '<p class="g5-h">Cases (predict first, then check)</p><div class="g5-cases" role="group" aria-label="Cases">' + CASES.map(function (c, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === caseIdx) + '" class="' + (checked[c.id] ? 'done' : '') + '">' + esc(c.title) + '</button>';
      }).join('') + '<button type="button" data-case="-1" aria-pressed="' + (caseIdx < 0) + '">Free play</button></div>';
      h += '<div id="g5-case"></div>';
      h += '<p class="g5-h">Calculator</p><div class="g5-tabs" role="group" aria-label="Modules">' + [['A', 'A. Panel residual risk'], ['B', 'B. SMA copy number'], ['C', 'C. Penetrance'], ['D', 'D. Method fit']].map(function (m) {
        return '<button type="button" data-mod="' + m[0] + '" aria-pressed="' + (mod === m[0]) + '">' + esc(m[1]) + '</button>';
      }).join('') + '</div><div id="g5-ctl"></div><div id="g5-out" aria-live="polite"></div>' +
        '<p class="g5-note">Everything here is a teaching calculator on invented or generic people. It is not a laboratory procedure, and real reports follow the laboratory\'s validated method.</p>';
      root.innerHTML = h;
      caseBlock(); controls(); paint();
    }

    function caseBlock() {
      var box = $('g5-case'); if (!box) return;
      if (caseIdx < 0) { box.innerHTML = ''; return; }
      var c = CASES[caseIdx], opts = c.options(), p = picked[c.id], done = !!checked[c.id];
      var h = '<div class="g5-case"><p><b>' + esc(c.title) + '.</b> ' + esc(c.brief) + '</p><p><b>' + esc(c.question) + '</b></p><div class="g5-opts" role="radiogroup" aria-label="' + esc(c.title) + ' answers">' +
        opts.map(function (o, i) { return '<button type="button" role="radio" aria-checked="' + (p === i) + '" data-opt="' + i + '"' + (done ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>' +
        '<div class="g5-act"><button type="button" class="g5-go" data-act="check"' + (done || p === undefined ? ' disabled' : '') + '>Check my answer</button></div>';
      if (done) h += '<p class="' + (p === c.correct ? 'g5-ok' : 'g5-bad') + '">' + (p === c.correct ? 'Correct.' : 'Not quite. The answer is: ' + esc(opts[c.correct])) + '</p><p>' + esc(c.explain()) + '</p>';
      box.innerHTML = h + '</div>';
    }

    function controls() {
      var s = st[mod], h = '';
      if (mod === 'A') {
        h = '<div class="g5-grid">' +
          field('g5-n', 'Prior: carrier frequency is 1 in', '<input id="g5-n" type="number" min="2" max="100000" step="1" value="' + esc(s.n) + '">') +
          field('g5-det', 'Panel detection rate (%)', '<input id="g5-det" type="number" min="0" max="100" step="0.1" value="' + esc(s.det) + '">') +
          field('g5-pre', 'Detection preset (CF-style panel, Watson 2004)', select('g5-pre', [['', 'Custom'], ['nhw', CF_LABEL.nhw + ' ' + CF_DETECTION.nhw + '%'], ['hisp', CF_LABEL.hisp + ' ' + CF_DETECTION.hisp + '%'], ['aa', CF_LABEL.aa + ' ' + CF_DETECTION.aa + '%'], ['asian', CF_LABEL.asian + ' ' + CF_DETECTION.asian + '%'], ['aj', CF_LABEL.aj + ' ' + CF_DETECTION.aj + '%'], ['pan', CF_LABEL.pan + ' ' + CF_DETECTION.pan + '%']], '')) +
          field('g5-partner', 'Partner', select('g5-partner', [['untested', 'Not tested (prior risk)'], ['carrier', 'Confirmed carrier'], ['neg', 'Tested negative, same panel']], s.partner)) + '</div>';
      } else if (mod === 'B') {
        h = '<div class="g5-grid">' +
          field('g5-grp', 'Group (as assigned on the requisition)', select('g5-grp', Object.keys(SMA).map(function (k) { return [k, SMA[k].label]; }), s.group)) +
          field('g5-cp', 'SMN1 copy number result', select('g5-cp', [[0, '0 copies'], [1, '1 copy'], [2, '2 copies'], [3, '3 or more copies']], s.copies)) +
          field('g5-hist', 'Family history', select('g5-hist', [['none', 'None (screening)'], ['known', 'Known carrier (for example parent of an affected child)']], s.history)) +
          field('g5-bp', 'Partner', select('g5-bp', [['untested', 'Not tested (a priori risk)'], ['carrier', 'Confirmed carrier (1 copy)'], ['two', 'Tested, 2 copies']], s.partner)) + '</div>';
      } else if (mod === 'C') {
        h = '<div class="g5-grid">' +
          field('g5-sex', 'Sex (published figure used)', select('g5-sex', [['men', 'Men: ' + pct(HFE.men.pen * 100) + ' diagnosed'], ['women', 'Women: ' + pct(HFE.women.pen * 100) + ' diagnosed']], s.sex)) +
          field('g5-pn', 'People genotyped', '<input id="g5-pn" type="number" min="0" max="100000000" step="1000" value="' + esc(s.n) + '">') + '</div>';
      } else {
        h = '<div class="g5-grid">' + field('g5-cond', 'Condition', select('g5-cond', Object.keys(METHODS).map(function (k) { return [k, METHODS[k].name]; }), s.cond)) + '</div>';
      }
      $('g5-ctl').innerHTML = h;
    }

    function paint() {
      var s = st[mod], out = $('g5-out'), h = '';
      if (mod === 'A') {
        var n = Number(s.n), det = Number(s.det);
        if (!(n >= 2) || !(det >= 0 && det <= 100)) { out.innerHTML = '<p class="g5-bad">Enter a prior of at least 1 in 2 and a detection rate from 0 to 100.</p>'; return; }
        var f = 1 / n, d = det / 100, ra = residualApprox(f, d), rb = residualBayes(f, d);
        var other = s.partner === 'carrier' ? 1 : (s.partner === 'neg' ? ra : f), cr = coupleRisk(ra, other);
        h = '<div class="g5-res">' + result('Residual risk (prior x (1 - detection))', oneIn(ra), 'the form used in the ACMG practice resource') +
          result('Residual risk (exact Bayes)', oneIn(rb), 'the denominator is everyone who tests negative') +
          result('Reduction from the prior', (ra > 0 ? (f / ra).toFixed(1) : 'complete') + (ra > 0 ? '-fold' : ''), 'it is never zero unless detection is 100%') +
          result('Chance of an affected child', oneIn(cr), 'both carry, then 1 in 4 (autosomal recessive)') + '</div>';
      } else if (mod === 'B') {
        var g = SMA[s.group], k = Number(s.copies), pub = g;
        var post = smaCarrierGivenCopies(s.group, k), prior = smaPrior(s.group);
        var pubR = k === 2 ? pub.r2 : (k === 3 ? pub.r3 : null);
        var partner = s.partner === 'carrier' ? 1 : (s.partner === 'two' ? smaCarrierGivenCopies(s.group, 2) : prior);
        var big, note;
        if (k === 0) { big = 'Affected genotype'; note = 'no functional SMN1; not a carrier result'; }
        else if (k === 1) { big = 'Carrier'; note = 'confirm that no variant under the primers or probe explains the single copy (36 such people in one report)'; post = 1; }
        else if (s.history === 'known') { big = 'Carrier (silent form likely)'; note = 'about ' + Math.round(smaSilentShare(s.group) * 100) + '% of two-copy carriers are [2+0] in this model'; post = 1; }
        else { big = oneIn(post); note = 'model from published allele frequencies'; }
        h = '<div class="g5-res">' + result('Carrier probability after this result', big, note) +
          result('Published reduced risk (Sugarman 2012, Table 3)', pubR ? '1 in ' + pubR : 'not tabulated', pubR ? 'for a ' + (k === 2 ? '2-copy' : '3-or-more-copy') + ' result, no family history' : 'the table covers 2-copy and 3-or-more-copy results') +
          result('A priori carrier frequency', '1 in ' + g.f, 'published; detection of the one-copy result ' + g.det + '%') +
          result('Chance of an affected child', k === 0 ? 'not applicable' : oneIn(coupleRisk(post, partner)), 'this individual x partner x 1/4') + '</div>' +
          '<p class="g5-note">The model rebuilds the published genotype frequencies from the published allele frequencies, then asks what share of each copy-number class is carrier. It lands within a few percent of the published two-copy figures and within about 13% for three or more copies, mainly because the published 1d allele frequency is rounded to 0.02%. The published pair risks in that report (for example 1 in 2,528 for a Caucasian couple with one 1-copy carrier and one 2-copy partner) include genotype pairings this calculator does not model, and were not reproduced.</p>';
      } else if (mod === 'C') {
        var sex = HFE[s.sex], e = expectedDiagnosed(Number(s.n) || 0, HFE.freqOneIn, sex.pen);
        h = '<div class="g5-res">' + result('Expected homozygotes', e.homozygotes.toFixed(0), 'at 1 in ' + HFE.freqOneIn + ' (European descent, age 40 to 70)') +
          result('With a recorded diagnosis by end of follow-up', e.diagnosed.toFixed(0), pct(sex.pen * 100) + ' (' + sex.num + ' of ' + sex.den + '), mean follow-up 7 years') +
          result('Without a recorded diagnosis in that window', (e.homozygotes - e.diagnosed).toFixed(0), 'not the same as never') + '</div>' +
          '<p class="g5-note">The 1 in 156 frequency is for both sexes; applying it to one sex is an approximation made for the exercise. The cohort is European-descent volunteers aged 40 to 70, so it is not a general-population or reproductive-screening figure.</p>';
      } else {
        var m = METHODS[s.cond];
        h = '<table class="mstab"><tbody><tr><th>Usual first method</th><td>' + esc(m.first) + '</td></tr><tr><th>What it sees</th><td>' + esc(m.sees) + '</td></tr><tr><th>What a negative leaves open</th><td>' + esc(m.residual) + '</td></tr><tr><th>Source tags</th><td>' + esc(m.refs) + ' (listed on the Sources step)</td></tr></tbody></table>';
      }
      out.innerHTML = h;
    }

    function read() {
      if (mod === 'A') { st.A = { n: $('g5-n').value, det: $('g5-det').value, partner: $('g5-partner').value }; }
      else if (mod === 'B') { st.B = { group: $('g5-grp').value, copies: Number($('g5-cp').value), history: $('g5-hist').value, partner: $('g5-bp').value }; }
      else if (mod === 'C') { st.C = { sex: $('g5-sex').value, n: $('g5-pn').value }; }
      else { st.D = { cond: $('g5-cond').value }; }
    }

    root.addEventListener('input', function (e) { if (e.target.closest('#g5-ctl')) { if (e.target.id === 'g5-pre') return; read(); paint(); } });
    root.addEventListener('change', function (e) {
      if (!e.target.closest('#g5-ctl')) return;
      if (e.target.id === 'g5-pre') { var v = e.target.value; if (v) { st.A = { n: $('g5-n').value, det: CF_DETECTION[v], partner: $('g5-partner').value }; controls(); $('g5-pre').value = v; paint(); } return; }
      read(); paint();
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) {
        caseIdx = +b.getAttribute('data-case');
        if (caseIdx >= 0) { var c = CASES[caseIdx]; mod = c.module; st[mod] = Object.assign({}, c.params[mod]); }
        frame(); return;
      }
      if (b.hasAttribute('data-mod')) { mod = b.getAttribute('data-mod'); frame(); return; }
      if (b.hasAttribute('data-opt') && caseIdx >= 0) {
        picked[CASES[caseIdx].id] = +b.getAttribute('data-opt'); caseBlock();
        var again = root.querySelector('[data-opt="' + picked[CASES[caseIdx].id] + '"]'); if (again) again.focus(); return;
      }
      if (b.getAttribute('data-act') === 'check' && caseIdx >= 0) { checked[CASES[caseIdx].id] = true; frame(); var cb = root.querySelector('#g5-case'); if (cb && cb.scrollIntoView) cb.scrollIntoView({ block: 'nearest' }); }
    });
    frame();
  }

  window.LESSON_WIDGETS = { g5lab: function (host) { lab(host); } };
  window.G5_TEST = {
    residualApprox: residualApprox, residualBayes: residualBayes, coupleRisk: coupleRisk, oneIn: oneIn,
    CF_DETECTION: CF_DETECTION, SMA: SMA, smaTable: smaTable, smaCarrierGivenCopies: smaCarrierGivenCopies, smaPrior: smaPrior, smaSilentShare: smaSilentShare,
    HFE: HFE, expectedDiagnosed: expectedDiagnosed, METHODS: METHODS, CASES: CASES
  };
})();
