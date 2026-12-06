/* S5 widgets: glioma classification workbench. Five synthetic cases. For each, the learner names the integrated diagnosis and grade,
   calls the MGMT result where one is given, and decides what to do with a methylation-classifier result. A key then shows the intended answer and why.
   Everything here is invented: no patient data, fictional identifiers and values. The rules are the lesson's rule card (see the lab step in s5-content.js);
   they follow cIMPACT-NOW updates 3 and 5, Capper 2018 and Radke 2019 as read, plus labelled teaching conventions. Not a laboratory procedure.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix s5- (the .mstab table class is also used by the lesson text). */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- rule constants (named, not magic) ---------- */
  var CLASSIFIER_MATCH = 0.9;      // Capper 2018: calibrated score of at least 0.9 = match to a methylation class
  var LOW_PURITY_PCT = 70;         // teaching convention: Capper selected areas with at least 70% tumour cells for the reference cohort
  var PSQ_UNMETH_BELOW = 10;       // teaching convention from Radke 2019 groups: below 10% mean methylation
  var PSQ_METH_ABOVE = 20;         // teaching convention from Radke 2019 groups: above 20% mean methylation

  /* ---------- pure logic (exposed for tests) ---------- */
  function classifyGlioma(m) {
    var basis = [];
    if (m.h3k27 === 'mutant' && m.idh === 'wildtype' && m.midline) {
      basis.push('H3 K27-mutant diffuse glioma in a midline site, IDH-wildtype: a separate entity, graded 4 on its own genetics');
      return { dx: 'dmg', grade: '4', basis: basis };
    }
    if (m.idh === 'mutant') {
      if (m.codel === 'codeleted') {
        basis.push('IDH-mutant with 1p/19q codeletion defines oligodendroglioma; a TERT promoter mutation here is expected and does not mean glioblastoma');
        return { dx: 'oligo', grade: 'hist', basis: basis };
      }
      var g4 = m.cdkn2a === 'homdel' || m.necMVP === true;
      if (m.cdkn2a === 'homdel') basis.push('CDKN2A/B homozygous deletion in an IDH-mutant astrocytoma corresponds to grade 4 (cIMPACT-NOW update 5)');
      if (m.necMVP === true) basis.push('Necrosis or microvascular proliferation in an IDH-mutant astrocytoma corresponds to grade 4 (cIMPACT-NOW update 5)');
      if (g4) return { dx: 'astro', grade: '4', basis: basis };
      basis.push('No grade 4 feature: grade 2 or 3 by histology (mitotic activity and anaplasia)');
      return { dx: 'astro', grade: m.histGrade === 3 ? '3' : '2', basis: basis };
    }
    if (m.idh === 'wildtype') {
      if (!m.diffuseAstro) {
        basis.push('The molecular rule applies only once the tumour is shown to be a diffusely infiltrating astrocytic glioma');
        return { dx: 'unres', grade: 'hist', basis: basis };
      }
      var hits = [];
      if (m.egfr === 'amplified') hits.push('high-level EGFR amplification');
      if (m.chr710 === 'yes') hits.push('combined +7/-10');
      if (m.tertp === 'mutant') hits.push('TERT promoter mutation');
      if (hits.length) {
        basis.push('IDH-wildtype diffuse astrocytic glioma with ' + hits.join(', ') + ': cIMPACT-NOW update 3 proposed the interim wording "with molecular features of glioblastoma"; later consortium work (update 6) and CNS5 call it glioblastoma, IDH-wildtype, grade 4');
        if (m.necMVP === true) return { dx: 'gbm', grade: '4', basis: basis.concat(['Necrosis or microvascular proliferation is also present, so it is glioblastoma on histology as well']) };
        return { dx: 'gbm', grade: '4', basis: basis };
      }
      if (m.necMVP === true) return { dx: 'gbm', grade: '4', basis: ['Necrosis or microvascular proliferation in an IDH-wildtype diffuse astrocytic glioma'] };
      if (m.cdkn2a === 'homdel') basis.push('CDKN2A/B deletion alone is not enough to call grade 4 in an IDH-wildtype glioma (cIMPACT-NOW update 3)');
      if (m.egfr === 'gain') basis.push('A low-level EGFR gain (such as trisomy 7) is not EGFR amplification');
      if (m.braf) basis.push('BRAF alterations as an individual driver are listed among findings that should not lead to a high-grade designation (cIMPACT-NOW update 3)');
      basis.push('None of the three markers is met');
      return { dx: 'unres', grade: 'hist', basis: basis };
    }
    return { dx: 'unres', grade: 'hist', basis: ['IDH status not established'] };
  }

  /* MGMT: teaching convention only. psq = mean percent methylation over the CpGs tested; msp = 'positive' | 'negative' | null. */
  function mgmtCall(t) {
    if (!t) return 'none';
    var p = t.psq, s = t.msp, pCall = null;
    if (typeof p === 'number') pCall = p < PSQ_UNMETH_BELOW ? 'unmethylated' : (p > PSQ_METH_ABOVE ? 'methylated' : 'grey');
    var sCall = s === 'positive' ? 'methylated' : (s === 'negative' ? 'unmethylated' : null);
    if (pCall === 'grey') return 'indeterminate';
    if (pCall && sCall && pCall !== sCall) return 'indeterminate';
    return pCall || sCall || 'indeterminate';
  }

  /* Classifier: s = calibrated score (0 to 1), purity = tumour cell percent, concordant = agrees with the integrated molecular diagnosis. */
  function classifierAction(c) {
    if (c.score >= CLASSIFIER_MATCH) return c.concordant ? 'accept' : 'discordant';
    return c.purity < LOW_PURITY_PCT ? 'lowpurity' : 'nomatch';
  }

  /* ---------- labels ---------- */
  var DX = [
    ['astro', 'Astrocytoma, IDH-mutant'],
    ['oligo', 'Oligodendroglioma, IDH-mutant and 1p/19q-codeleted'],
    ['gbm', 'Glioblastoma, IDH-wildtype, CNS WHO grade 4 (by histology or by the molecular criteria)'],
    ['dmg', 'Diffuse midline glioma, H3 K27-altered'],
    ['unres', 'IDH-wildtype diffuse glioma; molecular grade 4 criteria not met']
  ];
  var GRADE = [['2', 'Grade 2'], ['3', 'Grade 3'], ['4', 'Grade 4'], ['hist', 'Not set by these molecular rules (histologic grade stands)']];
  var MGMT = [['methylated', 'Methylated'], ['unmethylated', 'Unmethylated'], ['indeterminate', 'Indeterminate: confirm before reporting']];
  var CLS = [
    ['accept', 'Accept the class as supporting evidence'],
    ['nomatch', 'No match: do not assign a class'],
    ['lowpurity', 'Low tumour content: enrich or repeat before relying on it'],
    ['discordant', 'Discordant with the integrated data: re-evaluate before changing anything']
  ];
  var label = function (list, v) { return (list.filter(function (x) { return x[0] === v; })[0] || [v, v])[1]; };

  /* ---------- cases (all synthetic) ---------- */
  var CASES = [
    {
      title: 'Case 1', brief: 'Adult, supratentorial diffuse glioma. Histology looks lower grade.',
      rows: [['Histology', 'Diffusely infiltrating astrocytic glioma; mitoses present; no necrosis; no microvascular proliferation'], ['IDH1 R132H immunostain / IDH sequencing', 'Negative / no IDH1 or IDH2 variant (adequate coverage)'], ['1p/19q', 'Not codeleted'], ['TERT promoter', 'Mutation detected'], ['EGFR', 'No amplification'], ['Chr 7 / chr 10', 'Not assessed'], ['CDKN2A/B', 'No homozygous deletion'], ['H3 K27M immunostain', 'Negative'], ['MGMT: pyrosequencing, mean of tested CpGs', '34%'], ['MGMT: methylation-specific PCR', 'Positive'], ['Methylation classifier (synthetic label)', 'Glioblastoma, IDH-wildtype class; calibrated score 0.96; tumour cells 75%']],
      mol: { idh: 'wildtype', codel: 'intact', tertp: 'mutant', egfr: 'normal', chr710: 'notdone', cdkn2a: 'normal', h3k27: 'neg', midline: false, diffuseAstro: true, necMVP: false, histGrade: 3 },
      mgmt: { psq: 34, msp: 'positive' }, cls: { score: 0.96, purity: 75, concordant: true },
      why: {
        dx: 'IDH-wildtype, diffusely infiltrating and astrocytic, with a TERT promoter mutation: this meets the cIMPACT-NOW update 3 molecular route even though the histology lacks necrosis and microvascular proliferation. The histology lacks necrosis and microvascular proliferation, so the glioblastoma call rests on the molecular criteria alone. cIMPACT-NOW 3 proposed the interim wording "diffuse astrocytic glioma, IDH-wildtype, with molecular features of glioblastoma" because its authors were reluctant to change the histologic definition; later consortium work (update 6, as described in the Teske 2022 abstract) and CNS5 use "glioblastoma, IDH-wildtype, grade 4" for this combination, which is the accepted answer here. Report the histologic and molecular layers separately either way. This lesson did not read the CNS5 chapter itself.',
        grade: 'The integrated grade is 4 on the molecular criteria; the molecular grade takes precedence over the histologic one here.',
        mgmt: 'Pyrosequencing above the lesson\'s upper band and a positive methylation-specific PCR agree: methylated.',
        cls: 'The class agrees with the molecular findings. Calibrated score 0.96 is above the 0.9 match line and the tumour content is above the lesson\'s 70% flag, so it counts as supporting evidence. The cIMPACT-NOW 3 paper noted that such tumours cluster with glioblastoma by methylation.'
      }
    },
    {
      title: 'Case 2', brief: 'Adult, supratentorial diffuse glioma, mitotically active but no necrosis.',
      rows: [['Histology', 'Diffusely infiltrating astrocytic glioma; 4 mitoses in the whole specimen; no necrosis; no microvascular proliferation'], ['IDH1 R132H immunostain', 'Positive'], ['ATRX immunostain', 'Nuclear loss'], ['1p/19q', 'Not codeleted'], ['CDKN2A/B', 'Homozygous deletion'], ['TERT promoter', 'Wildtype'], ['MGMT: pyrosequencing, mean of tested CpGs', '14%'], ['MGMT: methylation-specific PCR', 'Negative'], ['Methylation classifier (synthetic label)', 'Astrocytoma, IDH-mutant class; calibrated score 0.93; tumour cells 80%']],
      mol: { idh: 'mutant', codel: 'intact', tertp: 'wildtype', egfr: 'normal', chr710: 'notdone', cdkn2a: 'homdel', h3k27: 'neg', midline: false, diffuseAstro: true, necMVP: false, histGrade: 3 },
      mgmt: { psq: 14, msp: 'negative' }, cls: { score: 0.93, purity: 80, concordant: true },
      why: {
        dx: 'IDH-mutant without 1p/19q codeletion, with ATRX loss, is an astrocytoma, IDH-mutant.',
        grade: 'Histology alone would give grade 3 (mitotic activity, no necrosis or microvascular proliferation). cIMPACT-NOW update 5 says CDKN2A/B homozygous deletion corresponds to grade 4, so the integrated grade is 4. That is a consortium recommendation; this lesson did not read the WHO CNS5 chapter itself to confirm how it was adopted.',
        mgmt: 'Pyrosequencing 14% lies between the lesson\'s 10% and 20% bands and the methylation-specific PCR is negative. There is no agreed cutoff, so the honest call is indeterminate: report both values and confirm with another method. The trial evidence for MGMT is in glioblastoma and in elderly malignant astrocytoma, not in this setting.',
        cls: 'The class agrees with the integrated diagnosis, the score is above 0.9 and the tumour content is adequate: supporting evidence. It does not replace the CDKN2A/B result for grading.'
      }
    },
    {
      title: 'Case 3', brief: 'Adult, frontal lobe glioma; the block sent for methylation profiling is mostly non-tumour tissue. Oligodendroglioma is graded 2 or 3 by histology; the molecular rules in this lab do not set its grade.',
      rows: [['Histology', 'Diffusely infiltrating glioma with round nuclei and perinuclear clearing; no necrosis; no microvascular proliferation'], ['IDH1 R132H immunostain', 'Positive'], ['1p/19q (FISH)', 'Codeleted'], ['TERT promoter', 'Mutation detected'], ['ATRX immunostain', 'Retained'], ['MGMT', 'Not requested'], ['Methylation classifier (synthetic label)', 'Best class: oligodendroglioma-type; calibrated score 0.62; tumour cells 35%']],
      mol: { idh: 'mutant', codel: 'codeleted', tertp: 'mutant', egfr: 'normal', chr710: 'notdone', cdkn2a: 'normal', h3k27: 'neg', midline: false, diffuseAstro: false, necMVP: false, histGrade: 2 },
      mgmt: null, cls: { score: 0.62, purity: 35, concordant: true },
      why: {
        dx: 'IDH-mutant with 1p/19q codeletion defines oligodendroglioma. The TERT promoter mutation is expected in this entity and must not push the call toward glioblastoma: cIMPACT-NOW 3 says to rule oligodendroglioma out by IDH and 1p/19q before using TERT promoter mutation as a grade marker.',
        grade: 'This lesson does not grade oligodendroglioma; the grade comes from histology under the full WHO text, which was not read here.',
        mgmt: 'Not requested for this case.',
        cls: 'The score 0.62 is below 0.9, so it is not a match, and the tumour content of 35% is far below the lesson\'s 70% flag. Capper reported that the main reason samples were unsuitable was low tumour content, and that real samples score lower than the reference cohort. The right move is to enrich or repeat on a better block, not to read 0.62 as a weak match.'
      }
    },
    {
      title: 'Case 4', brief: 'Young adult, supratentorial diffuse glioma with piloid-like areas.',
      rows: [['Histology', 'Diffuse astrocytic glioma with piloid features; mitoses present; no necrosis; no microvascular proliferation'], ['IDH1 R132H immunostain / sequencing', 'Negative / no IDH1 or IDH2 variant'], ['TERT promoter', 'Wildtype'], ['EGFR', 'Low-level gain (chromosome 7 gain only), no focal high-level amplification'], ['Chr 10', 'Intact'], ['CDKN2A/B', 'Homozygous deletion'], ['BRAF V600E', 'Detected'], ['MGMT: pyrosequencing, mean of tested CpGs', '3%'], ['MGMT: methylation-specific PCR', 'Negative'], ['Methylation classifier (synthetic label)', 'No class above 0.5; best calibrated score 0.41; tumour cells 85%']],
      mol: { idh: 'wildtype', codel: 'intact', tertp: 'wildtype', egfr: 'gain', chr710: 'no', cdkn2a: 'homdel', h3k27: 'neg', midline: false, diffuseAstro: true, necMVP: false, histGrade: 3, braf: true },
      mgmt: { psq: 3, msp: 'negative' }, cls: { score: 0.41, purity: 85, concordant: false },
      why: {
        dx: 'None of the three markers is met: no TERT promoter mutation, the EGFR change is a low-level gain and not amplification, and chromosome 10 is intact. CDKN2A/B deletion alone is not enough in an IDH-wildtype glioma, and cIMPACT-NOW 3 lists BRAF alterations as an individual driver that should not lead to a high-grade call. Here BRAF V600E sits together with CDKN2A/B deletion and piloid features, a combination that fits the entities cIMPACT-NOW 3 describes, pleomorphic xanthoastrocytoma and astrocytoma with piloid features, which it reports as having better outcomes than IDH-wildtype glioblastoma. Do not label it glioblastoma; document the findings and consider those entities (confirm with fuller work-up, for example ATRX status).',
        grade: 'The molecular rules do not set grade 4 here. The histologic grade stands, and a full integrated diagnosis would need more work than this lab does.',
        mgmt: 'Pyrosequencing 3% and a negative methylation-specific PCR agree: unmethylated. Note that the trial evidence for acting on MGMT comes from glioblastoma and elderly malignant astrocytoma; applying it to this tumour is extrapolation.',
        cls: 'The best score 0.41 is below 0.9 and the tumour content of 85% is good, so this is a true no match, not a sample problem. Capper describes that a no match can point to a tumour that is not a typical example of its differential or may belong to a rarer, undefined class. Report the no match; do not force a class.'
      }
    },
    {
      title: 'Case 5', brief: 'Adult, thalamic mass, biopsy.',
      rows: [['Histology', 'Diffusely infiltrating glioma, astrocytic; mitoses present'], ['Site', 'Thalamus (midline)'], ['IDH1 R132H immunostain / sequencing', 'Negative / no IDH1 or IDH2 variant'], ['H3 K27M immunostain', 'Positive'], ['MGMT', 'Not requested'], ['Methylation classifier (synthetic label)', 'Glioblastoma, IDH-wildtype class; calibrated score 0.93; tumour cells 70%']],
      mol: { idh: 'wildtype', codel: 'intact', tertp: 'notdone', egfr: 'normal', chr710: 'notdone', cdkn2a: 'normal', h3k27: 'mutant', midline: true, diffuseAstro: true, necMVP: false, histGrade: 3 },
      mgmt: null, cls: { score: 0.93, purity: 70, concordant: false },
      why: {
        dx: 'A diffuse glioma in a midline site with an H3 K27 mutation, IDH-wildtype, is diffuse midline glioma, H3 K27-altered. cIMPACT-NOW 3 separates H3 K27-mutant midline gliomas from other IDH-wildtype astrocytic gliomas because they carry their own disease-defining alteration.',
        grade: 'Grade 4: the WHO 2016 classification, as cited in cIMPACT-NOW 3, recognises H3 K27-mutant diffuse midline glioma as corresponding to grade IV.',
        mgmt: 'Not requested for this case.',
        cls: 'The score is above 0.9, but the class disagrees with the immunostain and the site. In Capper\'s prospective series, discordant matches were re-evaluated with extra testing, and most (129 of 139) ended with the diagnosis revised toward the methylation class; a few stayed unresolved. That figure comes from a mixed, referral-enriched cohort and is not specific to H3 K27M midline tumours, and a positive H3 K27M immunostain in a midline site is itself a defining finding, so do not read it as a reason to defer to the classifier. Neither override the classifier nor accept it blindly: re-evaluate, by confirming the immunostain and the site and adding sequencing or copy-number data.'
      }
    }
  ];

  function keyFor(i) {
    var c = CASES[i], k = classifyGlioma(c.mol);
    return { dx: k.dx, grade: k.grade, mgmt: c.mgmt ? mgmtCall(c.mgmt) : null, cls: classifierAction(c.cls), basis: k.basis };
  }
  function scoreCase(i, ans) {
    var k = keyFor(i), out = { total: 0, right: 0, items: {} };
    ['dx', 'grade', 'mgmt', 'cls'].forEach(function (f) {
      if (k[f] === null) return;
      out.total++;
      var ok = ans && ans[f] === k[f];
      if (ok) out.right++;
      out.items[f] = ok;
    });
    return out;
  }

  /* ---------- styles ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.s5-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.s5-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.s5-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s5-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.s5-tabs button.done::after{content:" ✓"}' +
    '.s5-head{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.s5-brief{margin:4px 0 10px;font-size:15px}' +
    '.s5-data{width:100%;border-collapse:collapse;font-size:14px;margin:0 0 12px}' +
    '.s5-data th,.s5-data td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.s5-data th{width:38%;font-weight:600;color:var(--muted)}' +
    '.s5-q{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:8px 0;background:var(--bg)}' +
    '.s5-q p{margin:0 0 6px;font-size:15px;font-weight:600}' +
    '.s5-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.s5-seg button{min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer;text-align:left}' +
    '.s5-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.s5-seg button:focus-visible,.s5-tabs button:focus-visible,.s5-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.s5-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.s5-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s5-act button.s5-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.s5-act button:disabled{opacity:.5;cursor:default}' +
    '.s5-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.s5-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.s5-key ul{margin:6px 0;padding-left:20px}.s5-key li{margin:4px 0}' +
    '.s5-ok{color:var(--good);font-weight:600}.s5-bad{color:var(--warn);font-weight:600}' +
    '.s5-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  /* ---------- widget ---------- */
  var FIELDS = [
    ['dx', 'Integrated diagnosis', DX], ['grade', 'Grade', GRADE], ['mgmt', 'MGMT promoter result', MGMT], ['cls', 'What to do with the methylation classifier result', CLS]
  ];

  function lab(host) {
    var cur = 0, state = CASES.map(function () { return {}; }), checked = CASES.map(function () { return false; });
    host.innerHTML = '<div class="s5-lab" id="s5-root"></div>';
    var root = host.querySelector('#s5-root');

    function render() {
      var c = CASES[cur], st = state[cur];
      var h = '<div class="s5-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="s5-head">' + esc(c.title) + ' of ' + CASES.length + ' · synthetic case</p><p class="s5-brief">' + esc(c.brief) + '</p>';
      h += '<table class="s5-data"><tbody>' + c.rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
      FIELDS.forEach(function (f) {
        if (f[0] === 'mgmt' && !c.mgmt) return;
        h += '<div class="s5-q"><p id="s5-q-' + f[0] + '">' + esc(f[1]) + '</p><div class="s5-seg" role="group" aria-labelledby="s5-q-' + f[0] + '">' +
          f[2].map(function (o) { return '<button type="button" data-f="' + f[0] + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (st[f[0]] === o[0]) + '"' + (checked[cur] ? ' disabled' : '') + '>' + esc(o[1]) + '</button>'; }).join('') + '</div></div>';
      });
      var need = FIELDS.filter(function (f) { return !(f[0] === 'mgmt' && !c.mgmt); }).every(function (f) { return st[f[0]]; });
      h += '<div class="s5-act"><button type="button" class="s5-go" data-act="check"' + ((checked[cur] || !need) ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this case</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case →</button>' : '') + '</div>' +
        (need ? '' : '<p class="s5-note">Answer every question to enable the check.</p>') + '<div id="s5-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (checked[cur]) feedback();
    }

    function feedback() {
      var c = CASES[cur], k = keyFor(cur), sc = scoreCase(cur, state[cur]), st = state[cur];
      var lists = { dx: DX, grade: GRADE, mgmt: MGMT, cls: CLS };
      var items = FIELDS.filter(function (f) { return k[f[0]] !== null; }).map(function (f) {
        var ok = sc.items[f[0]];
        return '<li><b>' + esc(f[1]) + ':</b> <span class="' + (ok ? 's5-ok' : 's5-bad') + '">' + (ok ? 'matches the key' : 'does not match the key') + '</span>. ' +
          (ok ? '' : 'You chose ' + esc(label(lists[f[0]], st[f[0]])) + '; the key has ' + esc(label(lists[f[0]], k[f[0]])) + '. ') + esc(c.why[f[0]]) + '</li>';
      }).join('');
      var h = '<div class="s5-key"><h4>Key</h4><p>You matched <b>' + sc.right + ' of ' + sc.total + '</b>.</p><ul>' + items + '</ul>' +
        '<p>Rule path used by the key: ' + k.basis.map(esc).join('; ') + '.</p>' +
        '<p class="s5-note">The key is one defensible answer under the lesson\'s rule card, not a laboratory rule. The MGMT bands and the 70% tumour-content flag are teaching conventions.</p></div>';
      root.querySelector('#s5-fb').innerHTML = h;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-f')) {
        var f = b.getAttribute('data-f'), v = b.getAttribute('data-v');
        state[cur][f] = v; render();
        var again = root.querySelector('[data-f="' + f + '"][aria-pressed="true"]'); if (again) again.focus(); return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); var fb = root.querySelector('#s5-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { state[cur] = {}; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { s5lab: function (host) { lab(host); } };
  window.S5_TEST = { classifyGlioma: classifyGlioma, mgmtCall: mgmtCall, classifierAction: classifierAction, keyFor: keyFor, scoreCase: scoreCase, CASES: CASES };
})();
