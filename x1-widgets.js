/* X1 widgets: diplotype-to-phenotype translator. Pick alleles for CYP2C19, CYP2D6, TPMT, NUDT15, DPYD or the HLA alleles and read the
   predicted phenotype, the rule that produced it and the CPIC-style starting guidance; then predict eight synthetic samples.
   Everything here is invented: sample IDs and allele calls are synthetic, no patient data. The rule tables follow the lesson's rule card.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix x1-.
   Pure logic is exposed on window.X1_TEST so it can be tested without a browser. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- rule tables (the lesson's rule card) ---------- */
  var FN = {
    cyp2c19: { '*1': 'normal', '*2': 'no', '*3': 'no', '*9': 'decreased', '*10': 'decreased', '*12': 'uncertain', '*17': 'increased' },
    tpmt: { '*1': 'normal', '*2': 'no', '*3A': 'no', '*3B': 'no', '*3C': 'no', '*4': 'no', '*6': 'uncertain', '*7': 'uncertain', '*8': 'uncertain' },
    nudt15: { '*1': 'normal', '*2': 'no', '*3': 'no', '*4': 'uncertain', '*5': 'uncertain', '*6': 'uncertain' }
  };
  var D6 = { '*1': 1, '*2': 1, '*3': 0, '*4': 0, '*5': 0, '*6': 0, '*9': 0.5, '*10': 0.25, '*41': 0.5 };
  var DPYD = {
    'c.[=] (reference)': 1,
    'c.85T>C': 1,
    'c.1905+1G>A': 0,
    'c.1679T>G': 0,
    'c.2846A>T': 0.5,
    'c.1129-5923C>G': 0.5
  };
  var HLA_TESTS = [
    { id: 'b1502', allele: 'HLA-B*15:02' },
    { id: 'a3101', allele: 'HLA-A*31:01' },
    { id: 'b5701', allele: 'HLA-B*57:01' }
  ];

  /* ---------- pure logic ---------- */
  function count(fns) {
    var c = { normal: 0, increased: 0, decreased: 0, no: 0, uncertain: 0 };
    fns.forEach(function (f) { c[f] += 1; });
    return c;
  }

  function cyp2c19Phenotype(a1, a2) {
    var f1 = FN.cyp2c19[a1], f2 = FN.cyp2c19[a2];
    if (!f1 || !f2) return { error: 'Unknown CYP2C19 allele' };
    var c = count([f1, f2]), rule;
    if (c.uncertain) return { phenotype: 'Indeterminate', rule: 'One or two alleles have uncertain function, so no phenotype is assigned.' };
    if (c.increased === 2) { rule = 'Two increased-function alleles.'; return { phenotype: 'Ultrarapid metabolizer', rule: rule }; }
    if (c.increased === 1 && c.normal === 1) return { phenotype: 'Rapid metabolizer', rule: 'One normal-function and one increased-function allele.' };
    if (c.normal === 2) return { phenotype: 'Normal metabolizer', rule: 'Two normal-function alleles.' };
    if (c.no === 2) return { phenotype: 'Poor metabolizer', rule: 'Two no-function alleles.' };
    if (c.no === 1 && c.decreased === 1) return { phenotype: 'Likely poor metabolizer', rule: 'One no-function and one decreased-function allele (limited data on decreased-function alleles, so "likely").' };
    if (c.no === 1) return { phenotype: 'Intermediate metabolizer', rule: 'One no-function allele with one normal- or increased-function allele. An increased-function allele (*17) is not assumed to rescue a no-function allele.' };
    return { phenotype: 'Likely intermediate metabolizer', rule: 'At least one decreased-function allele with no no-function allele (limited data, so "likely").' };
  }

  function cyp2d6Score(a1, copies1, a2, copies2) {
    var v1 = D6[a1], v2 = D6[a2];
    if (v1 === undefined || v2 === undefined) return { error: 'Unknown CYP2D6 allele' };
    var n1 = copies1 === undefined ? 1 : copies1, n2 = copies2 === undefined ? 1 : copies2;
    if (!(n1 >= 1 && n1 <= 3 && n2 >= 1 && n2 <= 3) || n1 % 1 || n2 % 1) return { error: 'Copy number must be 1, 2 or 3' };
    if ((a1 === '*5' && n1 !== 1) || (a2 === '*5' && n2 !== 1)) return { error: '*5 is a gene deletion and cannot be duplicated' };
    return { score: v1 * n1 + v2 * n2 };
  }
  function cyp2d6Phenotype(score) {
    if (typeof score !== 'number' || isNaN(score) || score < 0) return 'Invalid';
    if (score === 0) return 'Poor metabolizer';
    if (score < 1.25) return 'Intermediate metabolizer';
    if (score <= 2.25) return 'Normal metabolizer';
    return 'Ultrarapid metabolizer';
  }
  function cyp2d6Translate(a1, c1, a2, c2) {
    var s = cyp2d6Score(a1, c1, a2, c2);
    if (s.error) return s;
    return { score: s.score, phenotype: cyp2d6Phenotype(s.score), rule: 'Activity score is the sum of allele values times copies (' + s.score + '). Poor 0; intermediate above 0 and below 1.25; normal 1.25 to 2.25; ultrarapid above 2.25.' };
  }

  function thiopurinePhenotype(gene, a1, a2) {
    var t = FN[gene], f1 = t && t[a1], f2 = t && t[a2];
    if (!f1 || !f2) return { error: 'Unknown ' + gene + ' allele' };
    var c = count([f1, f2]);
    if (c.no === 2) return { phenotype: 'Poor metabolizer', rule: 'Two no-function alleles.' };
    if (c.no === 1 && c.normal === 1) return { phenotype: 'Intermediate metabolizer', rule: 'One normal-function and one no-function allele.' };
    if (c.no === 1 && c.uncertain === 1) return { phenotype: 'Possible intermediate metabolizer', rule: 'One uncertain-function allele plus one no-function allele: treated at least as carefully as an intermediate metabolizer.' };
    if (c.normal === 2) return { phenotype: 'Normal metabolizer', rule: 'Two normal-function alleles.' };
    return { phenotype: 'Indeterminate', rule: 'Two uncertain-function alleles, or one normal plus one uncertain: no phenotype is assigned.' };
  }

  function dpydTranslate(v1, v2) {
    var s1 = DPYD[v1], s2 = DPYD[v2];
    if (s1 === undefined || s2 === undefined) return { error: 'Unknown DPYD variant' };
    var as = s1 + s2, ph;
    if (as >= 2) ph = 'Normal metabolizer'; else if (as >= 1) ph = 'Intermediate metabolizer'; else ph = 'Poor metabolizer';
    return { score: as, phenotype: ph, rule: 'DPYD activity score is the sum of the two allele values (1 normal, 0.5 decreased, 0 no function): ' + as + '. Score 2 is normal; 1 or 1.5 intermediate; 0 or 0.5 poor.' };
  }

  function hlaStatus(copies) { return copies >= 1 ? 'Positive' : 'Negative'; }

  /* guidance strings paraphrase the guideline tables the lesson read; they are teaching summaries, not dosing instructions */
  function guidance(gene, phenotype, score) {
    if (gene === 'cyp2c19') {
      if (/Ultrarapid|Rapid|Normal/.test(phenotype)) return 'Clopidogrel for ACS or PCI: standard dose (75 mg/day) if clopidogrel is being considered. Recommendation strength: strong.';
      if (/poor/i.test(phenotype)) return 'Clopidogrel for ACS or PCI: avoid clopidogrel if possible; use prasugrel or ticagrelor at standard dose if no contraindication. Strong for the confirmed and the "likely" phenotypes alike. Other indications (stroke, TIA, peripheral artery disease) have different rows.';
      if (/intermediate/i.test(phenotype)) return 'Clopidogrel for ACS or PCI: avoid standard-dose clopidogrel if possible; use prasugrel or ticagrelor at standard dose if no contraindication. Strong for the confirmed and the "likely" phenotypes alike. Other indications (stroke, TIA, peripheral artery disease) have different rows.';
      return 'The CPIC table has no row for an indeterminate result; this lesson assigns none.';
    }
    if (gene === 'cyp2d6') return 'CPIC and DPWG drug recommendations are written per phenotype and differ by drug (codeine, tramadol, tamoxifen, antidepressants and others). This lab stops at the phenotype; read the drug-specific guideline. For some drugs the recommendation can depend on the activity score and not only the phenotype group.';
    if (gene === 'tpmt' || gene === 'nudt15') {
      if (phenotype === 'Normal metabolizer') return 'Thiopurine: start at the normal starting dose; adjust to myelosuppression and disease guidance. Strong.';
      if (/Intermediate/.test(phenotype)) return 'Mercaptopurine or azathioprine: if the normal starting dose is already high (75 mg/m2/day or 1.5 mg/kg/day or more), start at 30 to 80% of it; if the standard dose is already low, a reduction may not be recommended. Titrate to myelosuppression. Strong. Thioguanine: 50 to 80% (moderate).';
      if (phenotype === 'Poor metabolizer') return gene === 'tpmt'
        ? 'Malignancy: drastically reduced doses (10-fold lower and given three times a week). Non-malignant conditions: consider a non-thiopurine drug. Strong.'
        : 'Malignancy: mercaptopurine starting at 10 mg/m2/day, then adjust to myelosuppression. Non-malignant conditions: consider a non-thiopurine drug. Strong.';
      return 'No dosing row for an indeterminate result in the guideline tables read; use the laboratory interpretation and the clinical team.';
    }
    if (gene === 'dpyd') {
      if (score >= 2) return 'Fluoropyrimidine: no change in dose or therapy based on genotype (label dosing). Strong.';
      if (score === 1) return 'Reduce the starting dose by 50%, then titrate to toxicity or drug levels. Strong.';
      if (score === 1.5) return 'Reduce the starting dose by 25 to 50%, then titrate. Moderate. The guideline leaves the choice between 25% and 50% to the circumstances of the patient.';
      if (score === 0.5) return 'Avoid 5-fluorouracil or capecitabine regimens; if no alternative is suitable, a strongly reduced dose with early drug monitoring (the guideline estimates at least a 75% reduction would be needed). Strong.';
      return 'Avoid 5-fluorouracil and capecitabine regimens. Strong.';
    }
    return '';
  }

  function hlaGuidance(testId, status) {
    if (testId === 'b1502') return status === 'Positive'
      ? 'Carbamazepine- or oxcarbazepine-naive: do not use (strong). Raised risk of Stevens-Johnson syndrome or toxic epidermal necrolysis. If the drug has been taken continuously for more than three months without a skin reaction, the guideline says to consider cautious future use (optional).'
      : 'Use carbamazepine or oxcarbazepine per standard guidance for this marker (strong). A negative result does not exclude every skin reaction; clinicians still monitor.';
    if (testId === 'a3101') return status === 'Positive'
      ? 'Carbamazepine-naive and alternatives available: do not use carbamazepine (strong). If no alternative, consider it with closer monitoring (optional). If B*15:02 is also positive, avoid regardless of A*31:01. The guideline gives no recommendation about other aromatic anticonvulsants for this marker.'
      : 'No HLA-A*31:01 reason to change carbamazepine use. Read the B*15:02 result as well.';
    return status === 'Positive'
      ? 'Abacavir hypersensitivity is strongly associated with HLA-B*57:01. Lesson convention: do not give abacavir to a positive patient. The guideline wording for abacavir was not read in full for this lesson (see Sources).'
      : 'Lesson convention: no HLA-B*57:01 reason to withhold abacavir. A negative result does not remove the need to watch for hypersensitivity symptoms. Guideline wording not read in full (see Sources).';
  }

  /* ---------- practice samples (synthetic) ---------- */
  var CASES = [
    { id: 'SYN-01', gene: 'cyp2c19', label: 'CYP2C19', calls: ['*2', '*17'], ask: 'Predicted phenotype?', opts: ['Rapid metabolizer', 'Intermediate metabolizer', 'Normal metabolizer', 'Poor metabolizer'], why: 'The increased-function *17 does not offset the no-function *2. One no-function plus one increased-function allele is an intermediate metabolizer, not a rapid metabolizer.' },
    { id: 'SYN-02', gene: 'cyp2c19', label: 'CYP2C19', calls: ['*2', '*9'], ask: 'Predicted phenotype?', opts: ['Intermediate metabolizer', 'Likely poor metabolizer', 'Poor metabolizer', 'Indeterminate'], why: 'One no-function plus one decreased-function allele is "likely poor": the data on decreased-function alleles are limited, so the word likely is kept.' },
    { id: 'SYN-03', gene: 'cyp2d6', label: 'CYP2D6', calls: [['*1', 1], ['*5', 1]], ask: 'Predicted phenotype?', opts: ['Poor metabolizer', 'Intermediate metabolizer', 'Normal metabolizer', 'Ultrarapid metabolizer'], why: 'One working copy gives an activity score of 1. Under the 2020 consensus translation a score of 1 is intermediate. The earlier CPIC method called a score of 1 normal; check which method a report used.' },
    { id: 'SYN-04', gene: 'cyp2d6', label: 'CYP2D6', calls: [['*2', 2], ['*10', 1]], ask: 'Predicted phenotype?', opts: ['Intermediate metabolizer', 'Normal metabolizer', 'Ultrarapid metabolizer', 'Poor metabolizer'], why: '*2 counted twice is 2, plus 0.25 for *10, is 2.25. The normal band runs to 2.25 inclusive, so this is a normal metabolizer. The earlier CPIC method put it in the ultrarapid group.' },
    { id: 'SYN-05', gene: 'tpmt', label: 'TPMT', calls: ['*3A', '*7'], ask: 'Predicted phenotype?', opts: ['Poor metabolizer', 'Intermediate metabolizer', 'Possible intermediate metabolizer', 'Indeterminate'], why: 'One no-function allele plus one uncertain-function allele is a possible intermediate metabolizer, handled with at least the care given to an intermediate one.' },
    { id: 'SYN-06', gene: 'nudt15', label: 'NUDT15', calls: ['*3', '*3'], ask: 'Predicted phenotype?', opts: ['Normal metabolizer', 'Intermediate metabolizer', 'Possible intermediate metabolizer', 'Poor metabolizer'], why: 'Two no-function alleles make a poor metabolizer; for a malignancy the guideline starting dose is far lower than the standard one.' },
    { id: 'SYN-07', gene: 'dpyd', label: 'DPYD', calls: ['c.2846A>T', 'c.1129-5923C>G'], ask: 'Activity score and phenotype?', opts: ['Score 1.5, intermediate', 'Score 1, intermediate', 'Score 0.5, poor', 'Score 2, normal'], why: 'Two decreased-function alleles (0.5 + 0.5) give a score of 1, an intermediate metabolizer: reduce the starting dose by 50%. It is not a poor metabolizer even though neither allele works fully.' },
    { id: 'SYN-08', gene: 'dpyd', label: 'DPYD', calls: ['c.1905+1G>A', 'c.2846A>T'], ask: 'Activity score and phenotype?', opts: ['Score 1, intermediate', 'Score 1.5, intermediate', 'Score 0.5, poor', 'Score 0, poor'], why: 'A no-function allele (0) plus a decreased-function allele (0.5) is a score of 0.5, a poor metabolizer: avoid the drug unless no alternative exists. This is the one poor-metabolizer score that is not zero.' }
  ];
  /* the key is computed from the translator, never typed in twice */
  function caseResult(c) {
    if (c.gene === 'cyp2c19') return cyp2c19Phenotype(c.calls[0], c.calls[1]).phenotype;
    if (c.gene === 'cyp2d6') { var r = cyp2d6Translate(c.calls[0][0], c.calls[0][1], c.calls[1][0], c.calls[1][1]); return r.phenotype; }
    if (c.gene === 'tpmt' || c.gene === 'nudt15') return thiopurinePhenotype(c.gene, c.calls[0], c.calls[1]).phenotype;
    var d = dpydTranslate(c.calls[0], c.calls[1]);
    return 'Score ' + d.score + ', ' + d.phenotype.replace(' metabolizer', '').toLowerCase();
  }
  function callText(c) {
    if (c.gene === 'cyp2d6') return c.calls.map(function (x) { return x[0] + (x[1] > 1 ? ' x' + x[1] : ''); }).join(' / ');
    return c.calls.join(' / ');
  }

  /* ---------- widget ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.x1-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.x1-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}' +
    '.x1-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.x1-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.x1-row{display:flex;flex-wrap:wrap;gap:12px;margin:8px 0}' +
    '.x1-field{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--muted);letter-spacing:.04em}' +
    '.x1-field select{min-height:44px;min-width:150px;padding:0 10px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:15px var(--font-body)}' +
    '.x1-field select:focus-visible,.x1-seg button:focus-visible,.x1-tabs button:focus-visible,.x1-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.x1-res{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin:14px 0}' +
    '.x1-res div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px}' +
    '.x1-res span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.x1-res b{display:block;font:600 20px var(--font-display);margin-top:2px}' +
    '.x1-res small{display:block;color:var(--muted);font-size:13px;margin-top:2px}' +
    '.x1-guide{border-left:3px solid var(--line-strong);padding:8px 14px;margin:10px 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.x1-guide h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.x1-call{font:600 16px var(--font-mono,monospace);margin:6px 0 10px;word-break:break-word}' +
    '.x1-seg{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}' +
    '.x1-seg button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer;text-align:left}' +
    '.x1-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.x1-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.x1-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.x1-act button.x1-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.x1-ok{color:var(--good);font-weight:600}.x1-bad{color:var(--warn);font-weight:600}' +
    '.x1-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  var GENES = [
    { id: 'cyp2c19', label: 'CYP2C19', kind: 'pair', alleles: Object.keys(FN.cyp2c19) },
    { id: 'cyp2d6', label: 'CYP2D6', kind: 'd6', alleles: Object.keys(D6) },
    { id: 'tpmt', label: 'TPMT', kind: 'pair', alleles: Object.keys(FN.tpmt) },
    { id: 'nudt15', label: 'NUDT15', kind: 'pair', alleles: Object.keys(FN.nudt15) },
    { id: 'dpyd', label: 'DPYD', kind: 'pair', alleles: Object.keys(DPYD) },
    { id: 'hla', label: 'HLA', kind: 'hla' },
    { id: 'practice', label: 'Practice (8)', kind: 'practice' }
  ];

  function lab(host) {
    var tab = 0;
    var sel = { cyp2c19: ['*1', '*2'], tpmt: ['*1', '*3A'], nudt15: ['*1', '*3'], dpyd: ['c.[=] (reference)', 'c.1905+1G>A'], cyp2d6: [['*1', 1], ['*4', 1]], hla: { b1502: 0, a3101: 0, b5701: 0 } };
    var pr = { i: 0, pick: CASES.map(function () { return -1; }), checked: CASES.map(function () { return false; }) };
    host.innerHTML = '<div class="x1-lab" id="x1-root"></div>';
    var root = host.querySelector('#x1-root');

    function options(list, cur) {
      return list.map(function (a) { return '<option value="' + esc(a) + '"' + (a === cur ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('');
    }
    function tabs() {
      return '<div class="x1-tabs" role="group" aria-label="Genes">' + GENES.map(function (g, i) {
        return '<button type="button" data-tab="' + i + '" aria-pressed="' + (i === tab) + '">' + esc(g.label) + '</button>';
      }).join('') + '</div>';
    }

    function resultHtml(g) {
      var r, h = '';
      if (g.kind === 'pair') {
        var s = sel[g.id];
        if (g.id === 'cyp2c19') { r = cyp2c19Phenotype(s[0], s[1]); }
        else if (g.id === 'dpyd') { r = dpydTranslate(s[0], s[1]); }
        else { r = thiopurinePhenotype(g.id, s[0], s[1]); }
        if (r.error) return '<p class="x1-bad">' + esc(r.error) + '</p>';
        var fnNote = '';
        if (FN[g.id]) fnNote = s.map(function (a) { return esc(a) + ': ' + FN[g.id][a] + ' function'; }).join('; ');
        else if (g.id === 'dpyd') fnNote = s.map(function (a) { return esc(a) + ' = ' + DPYD[a]; }).join('; ');
        h = '<div class="x1-res" aria-live="polite"><div><span>Phenotype</span><b>' + esc(r.phenotype) + '</b><small>' + fnNote + '</small></div>' +
          (r.score !== undefined ? '<div><span>Activity score</span><b>' + r.score + '</b><small>sum of the two allele values</small></div>' : '') + '</div>' +
          '<p class="x1-note">' + esc(r.rule) + '</p><div class="x1-guide"><h4>CPIC-style guidance (teaching summary)</h4>' + esc(guidance(g.id, r.phenotype, r.score)) + '</div>';
      } else if (g.kind === 'd6') {
        var d = sel.cyp2d6;
        r = cyp2d6Translate(d[0][0], d[0][1], d[1][0], d[1][1]);
        if (r.error) return '<p class="x1-bad" role="alert">' + esc(r.error) + '</p>';
        h = '<div class="x1-res" aria-live="polite"><div><span>Phenotype</span><b>' + esc(r.phenotype) + '</b><small>activity score band</small></div><div><span>Activity score</span><b>' + r.score + '</b><small>allele value times copies, summed</small></div></div>' +
          '<p class="x1-note">' + esc(r.rule) + '</p><div class="x1-guide"><h4>CPIC-style guidance (teaching summary)</h4>' + esc(guidance('cyp2d6', r.phenotype)) + '</div>';
      }
      return h;
    }

    function hlaHtml() {
      var h = '<p>Each HLA marker is reported as positive (one or two copies) or negative; there is no intermediate result.</p><div class="x1-row">';
      HLA_TESTS.forEach(function (t) {
        h += '<label class="x1-field">' + esc(t.allele) + '<select data-hla="' + t.id + '">' +
          [['0', 'Not detected'], ['1', 'One copy'], ['2', 'Two copies']].map(function (o) { return '<option value="' + o[0] + '"' + (+o[0] === sel.hla[t.id] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
      });
      h += '</div><div id="x1-out" aria-live="polite">' + hlaOut() + '</div>';
      return h;
    }
    function hlaOut() {
      var h = '';
      HLA_TESTS.forEach(function (t) {
        var st = hlaStatus(sel.hla[t.id]);
        h += '<div class="x1-guide"><h4>' + esc(t.allele) + ': ' + st + '</h4>' + esc(hlaGuidance(t.id, st)) + '</div>';
      });
      return h;
    }

    function formHtml(g) {
      if (g.kind === 'pair') {
        var s = sel[g.id];
        return '<div class="x1-row"><label class="x1-field">Allele 1<select data-slot="0">' + options(g.alleles, s[0]) + '</select></label>' +
          '<label class="x1-field">Allele 2<select data-slot="1">' + options(g.alleles, s[1]) + '</select></label></div>' +
          (g.id === 'dpyd' ? '<p class="x1-note">DPYD uses HGVS names, not star alleles. Reference sequence NM_000110.3. Only six entries are offered here.</p>' : '') +
          '<div id="x1-out">' + resultHtml(g) + '</div>';
      }
      var d = sel.cyp2d6;
      return '<div class="x1-row">' + [0, 1].map(function (k) {
        return '<label class="x1-field">Allele ' + (k + 1) + '<select data-d6a="' + k + '">' + options(g.alleles, d[k][0]) + '</select></label>' +
          '<label class="x1-field">Copies of allele ' + (k + 1) + '<select data-d6c="' + k + '">' + [1, 2, 3].map(function (n) { return '<option value="' + n + '"' + (n === d[k][1] ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>';
      }).join('') + '</div><div id="x1-out">' + resultHtml(g) + '</div>';
    }

    function practiceHtml() {
      var c = CASES[pr.i], done = pr.checked[pr.i];
      var h = '<p class="x1-note">Sample ' + (pr.i + 1) + ' of ' + CASES.length + '. All samples are synthetic.</p><p><b>' + esc(c.id) + '</b> · ' + esc(c.label) + ' call</p><p class="x1-call">' + esc(callText(c)) + '</p><p>' + esc(c.ask) + '</p>' +
        '<div class="x1-seg" role="group" aria-label="Your answer">' + c.opts.map(function (o, k) {
          return '<button type="button" data-pick="' + k + '" aria-pressed="' + (pr.pick[pr.i] === k) + '"' + (done ? ' disabled' : '') + '>' + esc(o) + '</button>';
        }).join('') + '</div><div class="x1-act"><button type="button" class="x1-go" data-act="check"' + (done || pr.pick[pr.i] < 0 ? ' disabled' : '') + '>Check</button>' +
        (pr.i < CASES.length - 1 ? '<button type="button" data-act="next">Next sample</button>' : '') + (pr.i > 0 ? '<button type="button" data-act="prev">Previous sample</button>' : '') + '</div><div id="x1-fb" aria-live="polite">';
      if (done) {
        var key = caseResult(c), mine = c.opts[pr.pick[pr.i]], ok = mine === key;
        h += '<div class="x1-guide"><h4>Key</h4><p class="' + (ok ? 'x1-ok' : 'x1-bad') + '">' + (ok ? 'Matches the translator: ' : 'The translator gives: ') + esc(key) + '</p><p>' + esc(c.why) + '</p></div>';
      }
      return h + '</div>';
    }

    function render() {
      var g = GENES[tab], h = tabs();
      if (g.kind === 'hla') h += hlaHtml();
      else if (g.kind === 'practice') h += practiceHtml();
      else h += formHtml(g);
      h += '<p class="x1-note">Rules and sources are in the lesson text above. This is a teaching translator on synthetic calls: it is not a clinical tool, copy numbers above 1 are free choices here whereas real reports need copy number from a validated assay, and real reports depend on which alleles the assay covered.</p>';
      root.innerHTML = h;
    }
    function updateOut() {
      var g = GENES[tab], o = root.querySelector('#x1-out');
      if (!o) return;
      o.innerHTML = g.kind === 'hla' ? hlaOut() : resultHtml(g);
    }

    root.addEventListener('change', function (e) {
      var t = e.target, g = GENES[tab];
      if (t.hasAttribute('data-slot')) { sel[g.id][+t.getAttribute('data-slot')] = t.value; updateOut(); }
      else if (t.hasAttribute('data-d6a')) {
        var k = +t.getAttribute('data-d6a');
        sel.cyp2d6[k] = [t.value, sel.cyp2d6[k][1]]; updateOut();
      } else if (t.hasAttribute('data-d6c')) {
        var k2 = +t.getAttribute('data-d6c');
        sel.cyp2d6[k2] = [sel.cyp2d6[k2][0], +t.value]; updateOut();
      } else if (t.hasAttribute('data-hla')) { sel.hla[t.getAttribute('data-hla')] = +t.value; updateOut(); }
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-tab')) { tab = +b.getAttribute('data-tab'); render(); var again = root.querySelector('[data-tab="' + tab + '"]'); if (again) again.focus(); return; }
      if (b.hasAttribute('data-pick')) { pr.pick[pr.i] = +b.getAttribute('data-pick'); render(); var p = root.querySelector('[data-pick="' + pr.pick[pr.i] + '"]'); if (p) p.focus(); return; }
      var act = b.getAttribute('data-act');
      if (act === 'check') { pr.checked[pr.i] = true; render(); var fb = root.querySelector('#x1-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'next') { pr.i = Math.min(CASES.length - 1, pr.i + 1); render(); }
      else if (act === 'prev') { pr.i = Math.max(0, pr.i - 1); render(); }
    });
    render();
  }

  var api = {
    cyp2c19Phenotype: cyp2c19Phenotype, cyp2d6Score: cyp2d6Score, cyp2d6Phenotype: cyp2d6Phenotype, cyp2d6Translate: cyp2d6Translate,
    thiopurinePhenotype: thiopurinePhenotype, dpydTranslate: dpydTranslate, hlaStatus: hlaStatus, guidance: guidance, hlaGuidance: hlaGuidance,
    caseResult: caseResult, CASES: CASES, FN: FN, D6: D6, DPYD: DPYD
  };
  if (typeof window !== 'undefined') {
    window.LESSON_WIDGETS = { x1lab: function (host) { lab(host); } };
    window.X1_TEST = api;
  }
})();
