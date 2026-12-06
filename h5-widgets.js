/* H5 widgets: synthetic B-ALL genetic-subtype classifier.
   Two modes. "Cases": eight synthetic result sheets; the learner picks a subtype, then compares with the classifier and its rule trace.
   "Sandbox": set the findings yourself and watch the classifier's answer and trace change.
   Everything here is invented: no patient data. Real subtype names are used because they are the categories being taught;
   chromosome counts, calls and case stories are made up. The rule ORDER is the lesson's own teaching convention (stated in the lesson text).
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix h5-. Pure logic is exposed as window.H5_TEST. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:80ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.h5-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.h5-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.h5-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h5-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h5-tabs button.done::after{content:" \\2713"}' +
    '.h5-gene{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.h5-sheet{margin:8px 0 12px;padding-left:20px;font-size:15px}.h5-sheet li{margin:3px 0}' +
    '.h5-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0}' +
    '.h5-row label{font-size:14px;font-weight:600}' +
    '.h5-row select,.h5-row input[type=number]{min-height:40px;padding:0 10px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:14px var(--font-body);max-width:100%}' +
    '.h5-grid{display:grid;gap:10px 16px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin:10px 0}' +
    '.h5-grid .h5-f{display:flex;flex-direction:column;gap:4px}' +
    '.h5-grid label{font-size:13px;font-weight:600;color:var(--muted)}' +
    '.h5-grid select,.h5-grid input[type=number]{min-height:40px;padding:0 10px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:14px var(--font-body);width:100%;box-sizing:border-box}' +
    '.h5-chk{display:flex;gap:8px;align-items:center;min-height:40px;font-size:14px}.h5-chk input{width:20px;height:20px}' +
    '.h5-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.h5-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h5-act button.h5-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h5-tabs button:focus-visible,.h5-act button:focus-visible,.h5-row select:focus-visible,.h5-grid select:focus-visible,.h5-grid input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.h5-res{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:12px 0}' +
    '.h5-res span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.h5-res b{display:block;font:600 20px var(--font-display);margin-top:2px}' +
    '.h5-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.h5-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.h5-key ul,.h5-key ol{margin:6px 0;padding-left:20px}.h5-key li{margin:3px 0}' +
    '.h5-ok{color:var(--good);font-weight:600}.h5-bad{color:var(--warn);font-weight:600}' +
    '.h5-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  /* ---------- classifier (the lesson's rule order; see the lesson text for what is sourced and what is convention) ---------- */
  var NEAR_HAPLOID = [24, 31], LOW_HYPO = [32, 39], HYPERDIP = [51, 65];

  var LABELS = {
    bcrabl1: 'B-ALL with BCR::ABL1', kmt2a: 'B-ALL with KMT2A rearrangement', tcf3hlf: 'B-ALL with TCF3::HLF (or TCF4::HLF)',
    etv6runx1: 'B-ALL with ETV6::RUNX1', tcf3pbx1: 'B-ALL with TCF3::PBX1', dux4: 'B-ALL with DUX4 rearrangement',
    mef2d: 'B-ALL with MEF2D rearrangement', znf384: 'B-ALL with ZNF384 rearrangement', myc: 'B-ALL with MYC rearrangement', il3: 'B-ALL with IGH::IL3',
    nearhaploid: 'B-ALL, near haploid (24 to 31 chromosomes)', lowhypo: 'B-ALL, low hypodiploid (32 to 39 chromosomes)', hyperdip: 'B-ALL, high hyperdiploid (51 to 65 chromosomes)',
    iamp21: 'B-ALL with iAMP21', p80r: 'B-ALL with PAX5 p.Pro80Arg', n159y: 'B-ALL with IKZF1 p.Asn159Tyr',
    phabl: 'B-ALL, BCR::ABL1-like, ABL1-class rearranged', phjak: 'B-ALL, BCR::ABL1-like, JAK-STAT activated', phnos: 'B-ALL, BCR::ABL1-like, NOS',
    nos: 'B-ALL, NOS (after comprehensive testing)', incomplete: 'B-ALL, not further classified (work-up incomplete)'
  };
  var FUSIONS = [
    ['bcrabl1', 'BCR::ABL1'], ['kmt2a', 'KMT2A-r'], ['tcf3hlf', 'TCF3::HLF'], ['etv6runx1', 'ETV6::RUNX1'], ['tcf3pbx1', 'TCF3::PBX1'],
    ['dux4', 'DUX4-r'], ['mef2d', 'MEF2D-r'], ['znf384', 'ZNF384-r'], ['myc', 'MYC-r (IG::MYC)'], ['il3', 'IGH::IL3']
  ];
  var KINASE = { abl1: ['phabl', 'ABL1-class kinase fusion (ABL1, ABL2, CSF1R or PDGFRB)'], crlf2: ['phjak', 'CRLF2 rearrangement'], jak: ['phjak', 'JAK2 fusion or EPOR rearrangement'], other: ['phnos', 'other kinase or cytokine-receptor lesion (for example NTRK3, FLT3, PTK2B, FGFR1)'] };

  var RISK = {
    bcrabl1: 'Relapse hazard ratio 3.55 in the UK ALL97/99 analysis (Moorman 2010). Outcomes with targeted therapy are not covered by the sources read for this lesson.',
    kmt2a: 'Relapse hazard ratio 2.98 for MLL translocations in the UK ALL97/99 analysis (Moorman 2010).',
    tcf3hlf: 'Exceptionally rare and very poor prognosis (ICC review, Duffield 2023).',
    etv6runx1: 'Better outcome: relapse hazard ratio 0.51 in the UK ALL97/99 analysis (Moorman 2010). Often cryptic by karyotype (Duffield 2023).',
    tcf3pbx1: 'Prognosis for this subtype is not covered by the sources read for this lesson.',
    dux4: 'Excellent prognosis in children and adults, even with IKZF1 deletion and even with elevated early MRD (Duffield 2023).',
    mef2d: 'Relatively poor prognosis (Duffield 2023).',
    znf384: 'Variable: depends on the partner gene; EP300 fusions best, TCF3 fusions worst (Duffield 2023).',
    myc: 'Very poor prognosis (Duffield 2023); genetically distinct from mature B-cell lymphoma with MYC rearrangement.',
    il3: 'Prognosis for this subtype is not covered by the sources read for this lesson.',
    nearhaploid: 'More common in children, poor prognosis (Duffield 2023). Hypodiploid ALL overall is described as aneuploid with poor outcome (Holmfeldt 2013).',
    lowhypo: 'More common in adults, TP53 alterations in 91.2% of low hypodiploid cases in one series (Holmfeldt 2013); about half of TP53 mutations in children with this subtype are germline (Duffield 2023).',
    hyperdip: 'Favorable prognosis in childhood B-cell precursor ALL; 25 to 30% of such cases (Paulsson 2009; older literature uses a 51 to 67 range, WHO-HAEM5 and the ICC use 51 to 65). Relapse hazard ratio 0.60 (Moorman 2010).',
    iamp21: 'Relapse hazard ratio 6.04 in the UK ALL97/99 analysis (Moorman 2010). RUNX1 FISH is the most reliable detection method (Robinson 2007).',
    p80r: 'Intermediate overall and good in adults; 2 to 5% of B-ALL (Duffield 2023). Requires the second PAX5 allele to be deleted or inactivated.',
    n159y: 'Under 1% of cases, intermediate prognosis (Duffield 2023).',
    phabl: 'Ph-like ALL has a poor outcome overall (Roberts 2014). ABL1-class fusions may respond to ABL1 inhibitors (Duffield 2023; sensitivity shown in vitro and in xenografts, Roberts 2014).',
    phjak: 'Ph-like ALL has a poor outcome overall (Roberts 2014). EPOR and JAK2 rearrangements were sensitive to ruxolitinib in the laboratory models (Roberts 2014).',
    phnos: 'Ph-like ALL has a poor outcome overall (Roberts 2014). Response to kinase inhibitors varies by lesion (Duffield 2023).',
    nos: 'No prognosis can be attached to an unclassified result.',
    incomplete: 'No prognosis can be attached until the work-up is complete.'
  };

  function inRange(n, r) { return n >= r[0] && n <= r[1]; }
  function maskedOk(c) { return !!c.masked && c.chrom >= 48 && !!({ nearhaploid: 1, lowhypo: 1 })[ploidyClass(Math.round(c.chrom / 2))]; }
  function effectiveCount(c) { return maskedOk(c) ? Math.round(c.chrom / 2) : c.chrom; }
  function ploidyClass(n) {
    if (inRange(n, NEAR_HAPLOID)) return 'nearhaploid';
    if (inRange(n, LOW_HYPO)) return 'lowhypo';
    if (inRange(n, HYPERDIP)) return 'hyperdip';
    return null;
  }
  function kinaseLesion(c) { return KINASE[c.kinase] || null; }

  function flagsFor(c, id, hadFusion, ploidy) {
    var f = [];
    if (c.masked && !maskedOk(c)) f.push('Doubling flag ignored: halving ' + c.chrom + ' does not land in the near haploid or low hypodiploid range, so a doubled hypodiploid clone is not plausible for this count.');
    if (maskedOk(c)) f.push('Masked hypodiploidy: the clone has doubled, so the raw count looks hyperdiploid but the biology is hypodiploid. The halving rule used here is this lesson\'s arithmetic, not a published cut-off.');
    if (id === 'lowhypo' && c.tp53) f.push('TP53 mutation in a low hypodiploid case: about half of TP53 mutations in children with this subtype are germline, so ask whether germline testing and counselling are needed (Duffield 2023).');
    if (c.kinase === 'crlf2' && (id === 'iamp21' || id === 'hyperdip')) f.push('CRLF2 rearrangement is also found as a secondary event in iAMP21 and hyperdiploid ALL, so it is not specific for BCR::ABL1-like ALL (Duffield 2023).');
    if (c.mut === 'p80r' && !c.pax5b && id !== 'p80r') f.push('PAX5 p.Pro80Arg without a biallelic PAX5 alteration: entity not met. A PAX5 finding alone does not define the entity (Duffield 2023).');
    if (c.ikzf1del && id === 'dux4') f.push('IKZF1 deletion is usually read as a poor-risk marker (Mullighan 2009), but with DUX4 rearrangement the ICC review reports an excellent prognosis despite it (Duffield 2023).');
    if (c.ikzf1del && id !== 'dux4') f.push('IKZF1 deletion was associated with very poor outcome in a high-risk childhood B-ALL cohort that excluded BCR::ABL1, hypodiploid and infant cases (Mullighan 2009). Treat it as a modifier, not as a subtype.');
    if (hadFusion && ploidy) f.push('A defining fusion and a ploidy class were both present. This lab ranks the fusion first (teaching convention); a real laboratory would review the discordance.');
    if (c.kinase !== 'none' && c.gex === 'no') f.push('A kinase lesion was found but the expression signature is negative. BCR::ABL1-like ALL is defined by expression profile (Duffield 2023), so this lab does not assign the entity; report the lesion and discuss it.');
    return f;
  }

  function classify(c) {
    var trace = [], n = effectiveCount(c), ploidy = ploidyClass(n), kin = kinaseLesion(c), id = null, hadFusion = c.fusion !== 'none';
    function done(x, why) { id = x; trace.push(why); }
    if (maskedOk(c)) trace.push('Doubled clone flagged: effective chromosome number ' + c.chrom + ' / 2 = ' + n + '.');
    var fus = FUSIONS.filter(function (p) { return p[0] === c.fusion; })[0];
    if (fus) done(fus[0], 'Defining fusion present (' + fus[1] + '): fusion-defined entity takes first rank.');
    else trace.push('No defining fusion reported.');
    if (!id && ploidy) done(ploidy, 'Chromosome number ' + n + ' falls in the ' + ploidy.replace('nearhaploid', 'near haploid').replace('lowhypo', 'low hypodiploid').replace('hyperdip', 'high hyperdiploid') + ' range.');
    else if (!id) trace.push('Chromosome number ' + n + ' is outside the 24 to 31, 32 to 39 and 51 to 65 ranges: no ploidy subtype.');
    if (!id && c.iamp21) done('iamp21', 'iAMP21 pattern present (amplified RUNX1 on an abnormal chromosome 21).');
    if (!id && c.mut === 'p80r') {
      if (c.pax5b) done('p80r', 'PAX5 p.Pro80Arg present with the second PAX5 allele deleted, mutated or copy-neutral LOH.');
      else trace.push('PAX5 p.Pro80Arg present but no second PAX5 allele alteration recorded: entity not met.');
    }
    if (!id && c.mut === 'n159y') done('n159y', 'IKZF1 p.Asn159Tyr present.');
    if (!id && (kin || c.gex === 'yes')) {
      if (kin) {
        if (c.gex === 'no') trace.push('Kinase lesion present but expression signature negative: not assigned to BCR::ABL1-like.');
        else done(kin[0], 'Kinase-activating lesion (' + kin[1] + ') and no higher-ranked entity' + (c.gex === 'yes' ? ', expression signature positive.' : '; expression signature not done, so the label is "consistent with".'));
      } else done('phnos', 'Ph-like expression signature positive but no driver lesion found: BCR::ABL1-like, NOS; look for the driver by RNA sequencing.');
    }
    if (!id) done(c.rna ? 'nos' : 'incomplete', c.rna ? 'RNA-based testing done and nothing defines a subtype: B-ALL, NOS is reserved for this situation.' : 'No subtype found, but RNA-based fusion testing was not done: many defining fusions are cryptic by karyotype, so the work-up is not complete.');
    var label = LABELS[id];
    if ((id === 'phabl' || id === 'phjak' || id === 'phnos') && c.gex !== 'yes' && kin) label = 'Consistent with ' + label.replace('B-ALL, ', '') + ' (expression signature not confirmed)';
    if (kin && c.gex === 'no' && (id === 'nos' || id === 'incomplete')) label = 'Kinase lesion found, signature negative: not assigned to BCR::ABL1-like' + (id === 'incomplete' ? '; work-up incomplete' : '; B-ALL, NOS otherwise');
    return { id: id, label: label, trace: trace, flags: flagsFor(c, id, hadFusion, ploidy), risk: RISK[id], effective: n };
  }

  /* ---------- synthetic cases ---------- */
  function mk(o) {
    var base = { chrom: 46, masked: false, fusion: 'none', kinase: 'none', iamp21: false, mut: 'none', gex: 'notdone', rna: true, ikzf1del: false, tp53: false, pax5b: false };
    var d = {}; Object.keys(base).forEach(function (k) { d[k] = (o.data && k in o.data) ? o.data[k] : base[k]; });
    return { title: o.title, story: o.story, findings: o.findings, data: d, expect: o.expect, explain: o.explain };
  }
  var CASES = [
    mk({ title: 'Case 1', story: 'Child, B-lineage blasts. Synthetic result sheet.', findings: ['Karyotype: modal number 55 with non-random gains (invented).', 'RNA-based fusion panel: no defining fusion detected.', 'FISH for BCR::ABL1 and KMT2A: negative.'], data: { chrom: 55 }, expect: 'hyperdip',
      explain: 'A modal number of 51 to 65 with no higher-ranked finding is high hyperdiploid ALL (51 to 65 in WHO-HAEM5 and the ICC; older literature, including Paulsson 2009, uses 51 to 67). Gains of chromosomes such as X, 4, 6, 10, 14, 17, 18 and 21 are typical.' }),
    mk({ title: 'Case 2', story: 'Child, B-lineage blasts. Synthetic result sheet.', findings: ['Karyotype: 46 chromosomes, no abnormality seen.', 'RNA-based fusion panel: ETV6::RUNX1 detected.'], data: { fusion: 'etv6runx1' }, expect: 'etv6runx1',
      explain: 'A normal karyotype does not exclude it: ETV6::RUNX1 is a cryptic rearrangement that karyotype misses (Duffield 2023). The fusion is the defining finding.' }),
    mk({ title: 'Case 3', story: 'Young adult, B-lineage blasts. Synthetic result sheet.', findings: ['Karyotype: 46 chromosomes, no abnormality seen.', 'FISH: CRLF2 rearranged. No BCR::ABL1.', 'Targeted sequencing: a JAK2 variant (invented).', 'Expression profiling: Ph-like signature positive.'], data: { kinase: 'crlf2', gex: 'yes' }, expect: 'phjak',
      explain: 'No defining fusion, ploidy or iAMP21, a CRLF2 rearrangement and a positive signature give BCR::ABL1-like, JAK-STAT activated. Ph-like ALL rises from about 10% of standard-risk children to about 27% of young adults (Roberts 2014).' }),
    mk({ title: 'Case 4', story: 'Child, B-lineage blasts. Synthetic result sheet.', findings: ['Karyotype: 47 chromosomes with an abnormal chromosome 21 (invented).', 'FISH: amplified RUNX1 on the abnormal 21 (iAMP21 pattern); CRLF2 rearranged.', 'Expression profiling: not done.'], data: { chrom: 47, iamp21: true, kinase: 'crlf2' }, expect: 'iamp21',
      explain: 'CRLF2 rearrangement is not specific: it is also found as a secondary event in iAMP21 (Duffield 2023). The lab ranks iAMP21 above the Ph-like group (teaching convention), so the answer is iAMP21. Without the iAMP21 FISH result it would read "consistent with BCR::ABL1-like".' }),
    mk({ title: 'Case 5', story: 'Child, B-lineage blasts. Synthetic result sheet.', findings: ['Karyotype: modal number 64, almost all chromosomes in pairs, with a pattern suggesting a doubled clone (invented).', 'Array: the pattern matches a hypodiploid clone that has doubled.', 'Sequencing: TP53 variant (invented).'], data: { chrom: 64, masked: true, tp53: true }, expect: 'lowhypo',
      explain: 'The raw count 64 sits in the 51 to 65 range, but the clone has doubled. Halving gives 32, low hypodiploid (this lab\'s arithmetic; masked hypodiploidy is described in Duffield 2023). With TP53 mutation, the germline question follows.' }),
    mk({ title: 'Case 6', story: 'Adolescent, B-lineage blasts. Synthetic result sheet.', findings: ['Karyotype: 46 chromosomes, no abnormality seen.', 'RNA sequencing: DUX4 rearrangement with an IGH partner.', 'Array: IKZF1 deletion.'], data: { fusion: 'dux4', ikzf1del: true }, expect: 'dux4',
      explain: 'The IKZF1 deletion is a modifier, not the subtype. The ICC review reports an excellent prognosis for DUX4-rearranged B-ALL even with IKZF1 deletion (Duffield 2023). The lab trap is to let the deletion drive the call.' }),
    mk({ title: 'Case 7', story: 'Adult, B-lineage blasts. Synthetic result sheet.', findings: ['Karyotype: 46 chromosomes, no abnormality seen.', 'FISH for BCR::ABL1 and KMT2A: negative.', 'RNA-based fusion testing: not performed.'], data: { rna: false }, expect: 'incomplete',
      explain: 'Nothing found is not the same as nothing there. ETV6::RUNX1 and DUX4 rearrangement are cryptic by karyotype (Duffield 2023), so the right output is an incomplete work-up and a recommendation for RNA-based testing, not B-ALL, NOS.' }),
    mk({ title: 'Case 8', story: 'Adult, B-lineage blasts. Synthetic result sheet.', findings: ['Karyotype: 46 chromosomes, no abnormality seen.', 'Targeted sequencing: PAX5 p.Pro80Arg; the second PAX5 allele deleted on array (invented).', 'RNA-based fusion panel: no defining fusion.'], data: { mut: 'p80r', pax5b: true }, expect: 'p80r',
      explain: 'PAX5 p.Pro80Arg with a deleted or inactivated second allele defines this entity; it is 2 to 5% of B-ALL, more common in adults and has a relatively good prognosis in adults (Duffield 2023). The biallelic PAX5 requirement follows the subtype definition (Gu 2019; Duffield 2023).' })
  ];

  var ANSWERS = [
    ['Fusion-defined', ['bcrabl1', 'kmt2a', 'tcf3hlf', 'etv6runx1', 'tcf3pbx1', 'dux4', 'mef2d', 'znf384', 'myc', 'il3']],
    ['Ploidy and copy number', ['nearhaploid', 'lowhypo', 'hyperdip', 'iamp21']],
    ['Sequence-defined', ['p80r', 'n159y']],
    ['Ph-like group', ['phabl', 'phjak', 'phnos']],
    ['No subtype assigned', ['nos', 'incomplete']]
  ];

  /* ---------- widget ---------- */
  function sel(name, label, opts, val) {
    return '<div class="h5-f"><label for="h5-' + name + '">' + esc(label) + '</label><select id="h5-' + name + '" data-f="' + name + '">' +
      opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
  }
  function chk(name, label, val) {
    return '<div class="h5-f"><label class="h5-chk"><input type="checkbox" data-f="' + name + '"' + (val ? ' checked' : '') + '> ' + esc(label) + '</label></div>';
  }
  function resultHtml(r) {
    return '<div class="h5-res" aria-live="polite"><span>Classifier output</span><b>' + esc(r.label) + '</b></div>' +
      '<div class="h5-key"><h4>Rule trace</h4><ol>' + r.trace.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' +
      (r.flags.length ? '<h4>Flags</h4><ul>' + r.flags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
      '<h4>What the sources say about risk</h4><p>' + esc(r.risk) + '</p></div>';
  }

  function lab(host) {
    var mode = 'cases', cur = 0, picks = CASES.map(function () { return ''; }), checked = CASES.map(function () { return false; });
    var box = { chrom: 46, masked: false, fusion: 'none', kinase: 'none', iamp21: false, mut: 'none', gex: 'notdone', rna: true, ikzf1del: false, tp53: false, pax5b: false };
    host.innerHTML = '<div class="h5-lab" id="h5-root"></div>';
    var root = host.querySelector('#h5-root');

    function modeBar() {
      return '<div class="h5-tabs" role="group" aria-label="Mode"><button type="button" data-mode="cases" aria-pressed="' + (mode === 'cases') + '">Cases</button><button type="button" data-mode="sandbox" aria-pressed="' + (mode === 'sandbox') + '">Sandbox</button></div>';
    }
    function answerSelect(val, dis) {
      return '<div class="h5-f"><label for="h5-pick">Your subtype call</label><select id="h5-pick" data-pick' + (dis ? ' disabled' : '') + '><option value="">Choose a subtype</option>' +
        ANSWERS.map(function (g) { return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (k) { return '<option value="' + k + '"' + (k === val ? ' selected' : '') + '>' + esc(LABELS[k]) + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select></div>';
    }
    function renderCases() {
      var c = CASES[cur], h = modeBar() + '<div class="h5-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="h5-gene">' + esc(c.title) + ' of ' + CASES.length + ' · synthetic · ' + esc(c.story) + '</p><ul class="h5-sheet">' + c.findings.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
      h += '<div class="h5-row">' + answerSelect(picks[cur], checked[cur]) + '</div>';
      h += '<div class="h5-act"><button type="button" class="h5-go" data-act="check"' + (checked[cur] ? ' disabled' : '') + '>Check against the classifier</button><button type="button" data-act="reset">Reset this case</button>' + (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case</button>' : '') + '</div><div id="h5-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (checked[cur]) feedback();
    }
    function feedback() {
      var c = CASES[cur], r = classify(c.data), ok = picks[cur] === r.id;
      root.querySelector('#h5-fb').innerHTML = '<div class="h5-key"><h4>Result</h4><p class="' + (ok ? 'h5-ok' : 'h5-bad') + '">' + (ok ? 'Your call matches the classifier.' : 'Your call differs from the classifier: you chose ' + esc(picks[cur] ? LABELS[picks[cur]] : 'nothing') + '.') + '</p><p>' + esc(c.explain) + '</p></div>' + resultHtml(r) +
        '<p class="h5-note">The classifier follows the rule order in the lesson text. The rank order among findings is a teaching convention, not a published algorithm. All findings are invented.</p>';
    }
    function renderSandbox() {
      var f = [['none', 'None']].concat(FUSIONS.map(function (p) { return [p[0], p[1]]; }));
      var k = [['none', 'None'], ['abl1', 'ABL1-class kinase fusion'], ['crlf2', 'CRLF2 rearrangement'], ['jak', 'JAK2 fusion or EPOR rearrangement'], ['other', 'Other kinase or cytokine-receptor lesion']];
      var m = [['none', 'None'], ['p80r', 'PAX5 p.Pro80Arg'], ['n159y', 'IKZF1 p.Asn159Tyr']];
      var g = [['notdone', 'Not done'], ['yes', 'Ph-like signature positive'], ['no', 'Signature negative']];
      var h = modeBar() + '<p class="h5-note">Set the findings and read the classifier output. Nothing here is a patient.</p><div class="h5-grid">' +
        '<div class="h5-f"><label for="h5-chrom">Modal chromosome number</label><input type="number" id="h5-chrom" data-f="chrom" min="20" max="100" value="' + box.chrom + '"></div>' +
        chk('masked', 'Pattern of a doubled hypodiploid clone', box.masked) + sel('fusion', 'Defining fusion', f, box.fusion) + sel('kinase', 'Kinase-activating lesion', k, box.kinase) +
        chk('iamp21', 'iAMP21 pattern on FISH', box.iamp21) + sel('mut', 'Defining sequence variant', m, box.mut) + sel('gex', 'Expression profiling', g, box.gex) +
        chk('pax5b', 'Second PAX5 allele deleted, mutated or copy-neutral LOH', box.pax5b) + chk('rna', 'RNA-based fusion testing done', box.rna) + chk('ikzf1del', 'IKZF1 deletion', box.ikzf1del) + chk('tp53', 'TP53 variant', box.tp53) + '</div>' +
        '<div class="h5-act"><button type="button" data-act="clear">Clear findings</button></div><div id="h5-out" aria-live="polite"></div>';
      root.innerHTML = h; paintOut();
    }
    function paintOut() { root.querySelector('#h5-out').innerHTML = resultHtml(classify(box)); }
    function render() { if (mode === 'cases') renderCases(); else renderSandbox(); }

    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-pick')) { picks[cur] = t.value; return; }
      var name = t.getAttribute('data-f'); if (!name) return;
      if (t.type === 'checkbox') box[name] = t.checked;
      else if (name === 'chrom') { var v = parseInt(t.value, 10); box.chrom = isNaN(v) ? 46 : Math.max(20, Math.min(100, v)); }
      else box[name] = t.value;
      paintOut();
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-mode')) { mode = b.getAttribute('data-mode'); render(); return; }
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      var act = b.getAttribute('data-act');
      if (act === 'check') {
        if (!picks[cur]) { root.querySelector('#h5-fb').innerHTML = '<p class="h5-bad">Choose a subtype call first.</p>'; return; }
        checked[cur] = true; render(); var fb = root.querySelector('#h5-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' });
      } else if (act === 'reset') { picks[cur] = ''; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
      else if (act === 'clear') { box = { chrom: 46, masked: false, fusion: 'none', kinase: 'none', iamp21: false, mut: 'none', gex: 'notdone', rna: true, ikzf1del: false, tp53: false, pax5b: false }; render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { h5lab: function (host) { lab(host); } };
  window.H5_TEST = { maskedOk: maskedOk, classify: classify, effectiveCount: effectiveCount, ploidyClass: ploidyClass, CASES: CASES, LABELS: LABELS, RISK: RISK };
})();
