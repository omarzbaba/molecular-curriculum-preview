/* G1 widgets: constitutional test-selection workbench. Seven synthetic cases; the learner picks a test (and trio or not), the lab shows what that
   test could and could not see, the intended answer with reasons, and the consent topics that test brings with it. A second panel does two small
   calculations: residual risk after a negative result, and expected diagnoses in a synthetic cohort from pooled published yields.
   Everything here is invented: fictional genes (SYNA to SYNE), phenotypes and family structure. No patient data.
   The detection table is a simplified teaching convention, not a laboratory specification: real sensitivity depends on each laboratory's validated method.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix g1-. Pure logic is exposed as window.G1_TEST. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- pure logic (no DOM) ---------- */
  var TESTS = [
    { key: 'single', name: 'Single-gene sequencing', trio: false },
    { key: 'panel', name: 'Gene panel (sequence plus deletion/duplication)', trio: true },
    { key: 'cma', name: 'Chromosomal microarray', trio: false },
    { key: 'karyotype', name: 'G-banded karyotype', trio: false },
    { key: 'exome', name: 'Exome sequencing', trio: true },
    { key: 'genome', name: 'Genome sequencing', trio: true },
    { key: 'reanalysis', name: 'Reanalysis of existing exome data', trio: false }
  ];
  function testByKey(k) { return TESTS.filter(function (t) { return t.key === k; })[0] || null; }

  /* cause.cls: snv (single-nucleotide variant or small indel), exonCnv, largeCnv, repeat, balanced.
     cause.scope: target (the one named gene), panelGene, offPanel (an exome gene not on the panel), newlyLinked (gene whose disease link was unknown when the old test was read),
     noncoding (outside exome capture), none (chromosomal). Returns 'yes', 'limited' or 'no'. Teaching convention: see the lesson text. */
  function detects(test, cause) {
    var c = cause.cls, s = cause.scope;
    if (test === 'single') { if (s !== 'target') return 'no'; if (c === 'snv') return 'yes'; if (c === 'exonCnv') return 'limited'; return 'no'; }
    if (test === 'panel') { if (s !== 'target' && s !== 'panelGene') return 'no'; return (c === 'snv' || c === 'exonCnv') ? 'yes' : 'no'; }
    if (test === 'cma') return c === 'largeCnv' ? 'yes' : 'no';
    if (test === 'karyotype') return c === 'balanced' ? 'yes' : 'no';
    if (test === 'exome') { if (s === 'noncoding') return 'no'; if (c === 'snv') return 'yes'; if (c === 'exonCnv' || c === 'largeCnv') return 'limited'; return 'no'; }
    if (test === 'genome') { if (c === 'snv' || c === 'exonCnv' || c === 'largeCnv') return 'yes'; if (c === 'repeat' || c === 'balanced') return 'limited'; return 'no'; }
    if (test === 'reanalysis') return (c === 'snv' && s === 'newlyLinked') ? 'yes' : 'no';
    return 'no';
  }

  function isAvailable(test, c) { return test !== 'reanalysis' || !!c.priorExome; }

  /* rating: 'na' | 'miss' | 'uncertain' | key rating ('best', 'ok', 'broad') */
  function rate(c, test) {
    if (!isAvailable(test, c)) return 'na';
    var d = detects(test, c.cause);
    if (d === 'no') return 'miss';
    if (d === 'limited') return 'uncertain';
    return c.key[test] || 'ok';
  }

  /* trio advice: returns { applies, ok, text } */
  function trioAdvice(c, test, trio) {
    var t = testByKey(test);
    if (!t || !t.trio) return { applies: false, ok: true, text: 'Trio testing is not modelled for this test in the lab.' };
    if (c.trioAdvice === 'trio' && !trio) return { applies: true, ok: false, text: 'Both parents are available and a new (de novo) variant is plausible here. Testing the parents with the child is the stronger design; pooled data favour trios over singletons for exome and genome sequencing.' };
    if (c.trioAdvice === 'either' && trio) return { applies: true, ok: true, text: 'Trio testing is acceptable here, but nothing in the dossier makes it necessary. It adds the parents to the consent conversation and to the cost.' };
    if (c.trioAdvice === 'trio') return { applies: true, ok: true, text: 'Trio testing fits this dossier.' };
    return { applies: true, ok: true, text: 'Proband-only testing is reasonable for this dossier.' };
  }

  /* consent topics: each has a source id (a reference in the lesson) or 'convention' (the lesson's own teaching point, not checked against a source) */
  function consentTopics(test, trio) {
    var out = [{ t: 'The result may be uncertain, and a classification can change later with new evidence.', src: 'DEIGNAN19' }];
    var t = testByKey(test);
    if (test === 'exome' || test === 'genome') {
      out.push({ t: 'Whether secondary findings will be reported. The ACMG list is a minimum list for exome and genome sequencing, is not a substitute for testing aimed at the indication and is not population screening; a variant of uncertain significance is not reported as a secondary finding. The list has gene-specific exceptions to its reporting thresholds, and this summary is simplified.', src: 'ACMGSF32' });
      out.push({ t: 'Reanalysis of the data later can add diagnoses.', src: 'DAI22' });
      out.push({ t: 'Agree who starts a later reanalysis (the lesson\'s own point; the reanalysis statement leaves initiation responsibility out of its scope).', src: 'convention' });
    }
    if (test === 'panel' || test === 'single') out.push({ t: 'The test looks only at the listed genes; a negative result leaves a residual chance that a gene or variant type outside the test explains the condition.', src: 'convention' });
    if (test === 'cma') out.push({ t: 'Balanced rearrangements and low-level mosaicism are generally not detectable by arrays.', src: 'MILLER10' });
    if (test === 'karyotype') out.push({ t: 'Submicroscopic deletions and duplications are below its resolution; arrays were the first-tier test for most unexplained developmental disability or anomaly indications in the 2010 consensus; the 2021 guideline now also supports exome or genome sequencing as a first- or second-tier test.', src: 'MILLER10' });
    if (t && t.trio && trio) out.push({ t: 'Parents are tested too: discuss before testing that results can show unexpected family-relationship findings and can show a parent carries a variant.', src: 'convention' });
    return out;
  }

  /* residual risk after a negative test, by Bayes' rule. prior and sensitivity are percentages (0 to 100).
     Returns null for invalid input; oneIn is null when the residual is zero. */
  function residualRisk(priorPct, sensPct) {
    var p = Number(priorPct), s = Number(sensPct);
    if (!isFinite(p) || !isFinite(s) || p < 0 || p > 100 || s < 0 || s > 100) return null;
    p = p / 100; s = s / 100;
    var num = p * (1 - s), den = num + (1 - p);
    if (den === 0) return null;
    var post = num / den;
    return { posterior: post, percent: post * 100, oneIn: post > 0 ? Math.round(1 / post) : null };
  }

  /* pooled diagnostic utility in children with suspected genetic disease: values and 95% confidence limits as given in the cited meta-analysis */
  var POOLED = { genome: { p: 0.41, lo: 0.34, hi: 0.48 }, exome: { p: 0.36, lo: 0.33, hi: 0.40 }, cma: { p: 0.10, lo: 0.08, hi: 0.12 } };
  function expectedDiagnoses(n, test) {
    var k = Number(n), y = POOLED[test];
    if (!y || !isFinite(k) || k < 0 || k > 100000 || Math.floor(k) !== k) return null;
    return { mid: Math.round(k * y.p), lo: Math.round(k * y.lo), hi: Math.round(k * y.hi) };
  }

  /* ---------- cases (all synthetic) ---------- */
  var CASES = [
    {
      title: 'Case 1', label: 'Recognizable syndrome', gene: 'SYNA (fictional gene)', priorExome: false, trioAdvice: 'either',
      brief: ['A child with the classic, highly specific features of a fictional condition, "SYN-A syndrome".', 'SYNA is the only gene known to cause it, and the reported disease-causing changes are single-nucleotide variants and small insertions or deletions.', 'No prior testing. Parents are healthy and unrelated; both are available.'],
      cause: { cls: 'snv', scope: 'target', desc: 'a missense variant in SYNA' },
      key: { single: 'best', panel: 'ok', exome: 'broad', genome: 'broad' },
      explain: 'A specific phenotype with one known gene and a variant type that sequencing sees: a single-gene test answers the question. A panel or exome would also find it, but they look at far more than the question needs, which means more to interpret and more to consent for. That "narrowest test that can answer the question" principle is this lesson\'s teaching convention, not a quoted rule.'
    },
    {
      title: 'Case 2', label: 'Many genes, same picture', gene: 'SYNB family (fictional genes)', priorExome: false, trioAdvice: 'either',
      brief: ['A teenager with a fictional condition, "SYN-B disorder", caused by variants in any one of 24 known genes with overlapping features. The picture does not point to one gene.', 'Known disease-causing changes include single-nucleotide variants, small indels and exon-level deletions or duplications.', 'No prior testing.'],
      cause: { cls: 'snv', scope: 'panelGene', desc: 'a missense variant in one of the 24 panel genes' },
      key: { panel: 'best', exome: 'ok', genome: 'broad' },
      explain: 'When many genes cause the same picture, a panel that covers them and includes deletion/duplication analysis is the focused choice. A single-gene test would have to guess the gene and would miss it. An exome covers the panel genes and more; it is reasonable where the laboratory can apply a gene filter, which the lab does not model.'
    },
    {
      title: 'Case 3', label: 'Anomalies and delay, no prior tests', gene: 'No candidate gene', priorExome: false, trioAdvice: 'either',
      brief: ['An infant with several congenital anomalies and developmental delay. The features do not match one recognizable syndrome.', 'No prior genetic testing. Both parents are available.'],
      cause: { cls: 'largeCnv', scope: 'none', desc: 'a 1.8 Mb deletion at a fictional locus (several genes)' },
      key: { cma: 'best', genome: 'ok' },
      explain: 'For this indication a chromosomal microarray is the long-standing first-tier test, and exome or genome sequencing is also recommended as a first- or second-tier test. The hidden cause here is a multigene deletion, which an array sees directly. An exome might see it only if the laboratory has validated copy-number calling from exome data, so its result is shown as uncertain. A 1.8 Mb deletion is submicroscopic, below the resolution of a G-banded karyotype, so the karyotype is shown as unable to see it (teaching convention). The lab\'s detection table is a simplification.'
    },
    {
      title: 'Case 4', label: 'Negative exome, years ago', gene: 'SYNC (fictional gene)', priorExome: true, trioAdvice: 'either',
      brief: ['A child with developmental delay whose exome, run three years ago, was reported as negative. The exome data are stored and the laboratory can reanalyze them.', 'Since then the disease link of a fictional gene, SYNC, was published. SYNC was covered by the exome.', 'The phenotype has not changed. Updated clinical information is available.'],
      cause: { cls: 'snv', scope: 'newlyLinked', desc: 'a missense variant in SYNC, a gene whose link to disease was not known when the exome was read' },
      key: { reanalysis: 'best', exome: 'broad', genome: 'broad' },
      explain: 'The variant was in the data already; what changed was knowledge. Reanalysis of the stored exome costs less than a new test and can find exactly this. A repeat exome would also find it now, because it would apply current gene-disease knowledge, but reanalysis of the stored data answers the same question at lower cost, faster and without a new sample; a genome is a bigger step than the question needs. In published reanalysis studies, new literature accounts for most new diagnoses.'
    },
    {
      title: 'Case 5', label: 'Negative exome and array', gene: 'SYND regulatory region (fictional)', priorExome: true, trioAdvice: 'either',
      brief: ['A child with a severe neurodevelopmental disorder. A trio exome and a chromosomal microarray were both negative. The exome data were reanalyzed last year with no new finding.', 'Updated clinical information has been reviewed and the phenotype is unchanged.'],
      cause: { cls: 'snv', scope: 'noncoding', desc: 'a regulatory variant outside the regions an exome captures' },
      key: { genome: 'best' },
      explain: 'Reanalysis cannot find a variant the exome never read. A repeat exome or array repeats the same blind spot. Genome sequencing reads noncoding sequence and is the test that changes what can be seen. A genome finding in the noncoding genome is also the hardest to classify, which is worth telling the family before the test. Published work reports that genome sequencing found diagnoses after earlier exome or array testing was nondiagnostic.'
    },
    {
      title: 'Case 6', label: 'Miscarriages and a family rearrangement', gene: 'No candidate gene', priorExome: false, trioAdvice: 'either',
      brief: ['An adult with three early miscarriages. A sibling has a laboratory-proven balanced translocation.', 'The question is whether this person carries the same rearrangement.'],
      cause: { cls: 'balanced', scope: 'none', desc: 'the family balanced translocation' },
      key: { karyotype: 'best' },
      explain: 'A balanced rearrangement does not change the amount of DNA, so an array cannot see it. A family history of a chromosomal rearrangement, or multiple miscarriages, is the situation in which a karyotype is kept. Genome sequencing might detect a breakpoint, but whether it does depends on the method, so its result is shown as uncertain. FISH or targeted testing for the known rearrangement is another route that the lab does not model.'
    },
    {
      title: 'Case 7', label: 'New neurodevelopmental disorder, parents available', gene: 'SYNE (fictional gene, not on any panel)', priorExome: false, trioAdvice: 'trio',
      brief: ['A child with developmental delay, seizures and feeding difficulty. Parents are healthy, unrelated and both available. A chromosomal microarray was normal. No other testing.', 'The family history gives no pattern. A new (de novo) variant is plausible.'],
      cause: { cls: 'snv', scope: 'offPanel', desc: 'a de novo missense variant in SYNE, a gene on no existing panel' },
      key: { exome: 'best', genome: 'best' },
      explain: 'This is the indication for which exome or genome sequencing is recommended as a first- or second-tier test. A panel would miss a gene it does not list. With healthy parents and a plausible new variant, the trio design lets the laboratory see that the variant is absent in both parents. Across published studies that compared them within the same cohort, trios were more likely to reach a diagnosis than singletons.'
    }
  ];

  /* ---------- styles ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.g1-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.g1-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.g1-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.g1-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.g1-tabs button.done::after{content:" \\2713"}' +
    '.g1-gene{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.g1-brief{margin:8px 0 12px;padding-left:20px;font-size:15px}.g1-brief li{margin:3px 0}' +
    '.g1-h{margin:14px 0 6px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.g1-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.g1-seg button{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer;text-align:left}' +
    '.g1-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.g1-seg button:disabled{opacity:.5;cursor:not-allowed}' +
    '.g1-seg button:focus-visible,.g1-tabs button:focus-visible,.g1-act button:focus-visible,.g1-lab input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.g1-trio{display:flex;align-items:center;gap:10px;margin:12px 0 0;font-size:15px;min-height:44px}' +
    '.g1-trio input{width:22px;height:22px}' +
    '.g1-act{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}' +
    '.g1-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.g1-act button.g1-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.g1-act button:disabled{opacity:.5;cursor:not-allowed}' +
    '.g1-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.g1-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.g1-key ul{margin:6px 0;padding-left:20px}.g1-key li{margin:3px 0}' +
    '.g1-ok{color:var(--good);font-weight:600}.g1-bad{color:var(--warn);font-weight:600}' +
    '.g1-note{font-size:13px;color:var(--muted);margin:8px 0 0}' +
    '.g1-calc{margin-top:18px;border-top:1px solid var(--line);padding-top:14px}' +
    '.g1-fields{display:flex;flex-wrap:wrap;gap:12px;margin:8px 0}' +
    '.g1-fields label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--muted)}' +
    '.g1-fields input{min-height:44px;width:140px;padding:0 10px;border:1px solid var(--line-strong);border-radius:10px;background:var(--bg);color:var(--text);font:16px var(--font-body)}' +
    '.g1-out{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:8px 0;font-size:15px}' +
    '.g1-out b{font:600 20px var(--font-display)}';
  document.head.appendChild(style);

  var RATING_TEXT = {
    best: 'Intended choice',
    ok: 'Reasonable choice',
    broad: 'Would find it, but broader than the question needs',
    uncertain: 'Might find it, depending on how the laboratory validated the method',
    miss: 'Cannot see this kind of change',
    na: 'Not available for this case'
  };
  var SRC_LABEL = { convention: 'lesson\'s teaching convention' };

  /* ---------- widget ---------- */
  function lab(host) {
    var cur = 0, cv = { prior: '5', sens: '80', n: '200' }, choice = CASES.map(function () { return { test: '', trio: false, done: false }; });
    host.innerHTML = '<div class="g1-lab" id="g1-root"></div>';
    var root = host.querySelector('#g1-root');

    function render() {
      var c = CASES[cur], st = choice[cur];
      var h = '<div class="g1-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (choice[i].done ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="g1-gene">' + esc(c.title) + ' of ' + CASES.length + ' · ' + esc(c.label) + ' · ' + esc(c.gene) + '</p>';
      h += '<ul class="g1-brief">' + c.brief.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
      h += '<p class="g1-h" id="g1-pick">Choose one test</p><div class="g1-seg" role="group" aria-labelledby="g1-pick">' + TESTS.map(function (t) {
        var off = st.done || !isAvailable(t.key, c);
        return '<button type="button" data-test="' + t.key + '" aria-pressed="' + (st.test === t.key) + '"' + (off ? ' disabled' : '') + '>' + esc(t.name) + (isAvailable(t.key, c) ? '' : ' (no stored data in this case)') + '</button>';
      }).join('') + '</div>';
      var tt = testByKey(st.test);
      var trioOn = tt && tt.trio && !st.done;
      h += '<label class="g1-trio"><input type="checkbox" data-trio="1"' + (st.trio ? ' checked' : '') + (trioOn ? '' : ' disabled') + '> Test both parents with the child (trio)</label>';
      h += '<div class="g1-act"><button type="button" class="g1-go" data-act="run"' + ((!st.test || st.done) ? ' disabled' : '') + '>Run the test and show the key</button><button type="button" data-act="reset">Reset this case</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case →</button>' : '') + '</div><div id="g1-fb" aria-live="polite"></div>';
      h += calcHtml();
      root.innerHTML = h;
      if (st.done) feedback();
      calcUpdate();
    }

    function feedback() {
      var c = CASES[cur], st = choice[cur], d = detects(st.test, c.cause), r = rate(c, st.test), ta = trioAdvice(c, st.test, st.trio);
      var tname = testByKey(st.test).name;
      var res = d === 'yes' ? 'A causative variant is found (' + c.cause.desc + ').' :
        d === 'limited' ? 'This test may or may not detect ' + c.cause.desc + ', depending on how the laboratory validated it. The dossier cannot settle it.' :
        'Negative. This test cannot see ' + c.cause.desc + '. A negative report here would be reassuring only if its limits were stated.';
      var bests = Object.keys(c.key).filter(function (k) { return c.key[k] === 'best'; }).map(function (k) { return testByKey(k).name; });
      var good = r === 'best' || r === 'ok';
      var h = '<div class="g1-key"><h4>What happened</h4><p>You chose <b>' + esc(tname) + '</b>' + (st.trio && testByKey(st.test).trio ? ' as a trio' : '') + '. Synthetic result: ' + esc(res) + '</p>' +
        '<p class="' + (good ? 'g1-ok' : 'g1-bad') + '">' + esc(RATING_TEXT[r]) + '.</p>' +
        '<p>Intended choice: <b>' + esc(bests.join(' or ')) + '</b>.</p>' +
        '<p>' + esc(c.explain) + '</p>' +
        (ta.applies ? '<p class="' + (ta.ok ? '' : 'g1-bad') + '"><b>Trio:</b> ' + esc(ta.text) + '</p>' : '') +
        '<h4>What to tell the family before this test</h4><ul>' + consentTopics(st.test, st.trio).map(function (x) {
          return '<li>' + esc(x.t) + ' <span class="g1-note">(' + (x.src === 'convention' ? esc(SRC_LABEL.convention) : 'see Sources step') + ')</span></li>';
        }).join('') + '</ul>' +
        '<p class="g1-note">The detection table behind these results is a simplified teaching convention. The key is one defensible answer, not a laboratory rule. A real order depends on the phenotype, the clinician, the laboratory\'s validated methods and payer rules.</p></div>';
      root.querySelector('#g1-fb').innerHTML = h;
    }

    function calcHtml() {
      return '<div class="g1-calc"><h3 style="margin:0 0 4px;font-size:16px">After a negative result</h3>' +
        '<p class="g1-note" style="margin:0 0 6px">Enter a synthetic starting chance that the condition is caused by this gene or variant type, and the test\'s sensitivity for it. The lesson uses Bayes\' rule: residual = prior x (1 - sensitivity) / (prior x (1 - sensitivity) + (1 - prior)).</p>' +
        '<div class="g1-fields"><label>Prior chance (%)<input id="g1-prior" type="number" inputmode="decimal" min="0" max="100" step="any" value="' + esc(cv.prior) + '"></label>' +
        '<label>Sensitivity (%)<input id="g1-sens" type="number" inputmode="decimal" min="0" max="100" step="any" value="' + esc(cv.sens) + '"></label></div>' +
        '<div class="g1-out" id="g1-rr" aria-live="polite"></div>' +
        '<h3 style="margin:14px 0 4px;font-size:16px">Expected diagnoses in a cohort</h3>' +
        '<p class="g1-note" style="margin:0 0 6px">Applies pooled published yields (children with suspected genetic disease) to a synthetic cohort. The tests overlap and the studies differ, so these are not additive and do not predict one patient.</p>' +
        '<div class="g1-fields"><label>Cohort size (children)<input id="g1-n" type="number" inputmode="numeric" min="0" max="100000" step="1" value="' + esc(cv.n) + '"></label></div>' +
        '<div class="g1-out" id="g1-yield" aria-live="polite"></div></div>';
    }
    function calcUpdate() {
      var rr = residualRisk(root.querySelector('#g1-prior').value, root.querySelector('#g1-sens').value);
      root.querySelector('#g1-rr').innerHTML = rr ?
        'Residual chance after a negative result: <b>' + rr.percent.toFixed(2) + '%</b>' + (rr.oneIn ? ' (about 1 in ' + rr.oneIn + ')' : '') + '. A negative test lowers the chance; it rarely makes it zero.' :
        'Enter both values as percentages from 0 to 100.';
      var n = root.querySelector('#g1-n').value;
      var rows = ['genome', 'exome', 'cma'].map(function (k) {
        var e = expectedDiagnoses(n, k);
        return e ? '<tr><td>' + { genome: 'Genome sequencing', exome: 'Exome sequencing', cma: 'Chromosomal microarray' }[k] + '</td><td>' + e.mid + '</td><td>' + e.lo + ' to ' + e.hi + '</td></tr>' : '';
      }).join('');
      root.querySelector('#g1-yield').innerHTML = rows ?
        '<table class="mstab"><thead><tr><th>Test</th><th>Expected diagnoses</th><th>Range from the 95% limits</th></tr></thead><tbody>' + rows + '</tbody></table>' :
        'Enter a whole number of children from 0 to 100000.';
    }

    root.addEventListener('input', function (e) {
      if (!e.target.closest('.g1-calc')) return;
      cv.prior = root.querySelector('#g1-prior').value; cv.sens = root.querySelector('#g1-sens').value; cv.n = root.querySelector('#g1-n').value;
      calcUpdate();
    });
    root.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-trio')) { choice[cur].trio = e.target.checked; }
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-test')) {
        var k = b.getAttribute('data-test'); choice[cur].test = k; if (!testByKey(k).trio) choice[cur].trio = false;
        render(); var again = root.querySelector('[data-test="' + k + '"]'); if (again) again.focus(); return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'run') { choice[cur].done = true; render(); var fb = root.querySelector('#g1-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { choice[cur] = { test: '', trio: false, done: false }; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { g1lab: function (host) { lab(host); } };
  window.G1_TEST = { TESTS: TESTS, CASES: CASES, detects: detects, isAvailable: isAvailable, rate: rate, trioAdvice: trioAdvice, consentTopics: consentTopics, residualRisk: residualRisk, expectedDiagnoses: expectedDiagnoses, POOLED: POOLED };
})();
