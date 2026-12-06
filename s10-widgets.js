/* S10 widgets: synthetic plasma-report reader. Five invented plasma reports; the learner labels each line (tumor-derived,
   blood-derived clonal hematopoiesis, or not assignable) or makes the report decision, then checks against a key with reasons.
   A sampling calculator on top shows expected mutant molecules for a cfDNA amount and allele fraction.
   Everything here is invented: fictional genes (SYN and HEMA names), counts and allele fractions. No patient data.
   The 3.3 pg per haploid genome figure and the Poisson arithmetic are the lesson's own teaching convention, not sourced.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix s10-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var PG_PER_GENOME = 3.3; // lesson convention, approximate haploid genome mass in picograms

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.s10-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.s10-calc{border:1px solid var(--line);border-radius:var(--radius-sm);padding:12px 14px;margin-bottom:16px;background:var(--bg)}' +
    '.s10-calc h3{margin:0 0 8px;font-size:15px}' +
    '.s10-calc label{display:block;font-size:14px;margin:8px 0 2px}' +
    '.s10-calc input[type=range]{width:100%;max-width:360px;min-height:32px}' +
    '.s10-calc select{min-height:40px;font:14px var(--font-body);padding:0 8px;border-radius:8px;border:1px solid var(--line-strong);background:var(--surface);color:var(--text)}' +
    '.s10-calc input:focus-visible,.s10-calc select:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.s10-out{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-top:10px}' +
    '.s10-out div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:8px 10px}' +
    '.s10-out span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.s10-out b{display:block;font:600 18px var(--font-display);margin-top:2px}' +
    '.s10-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.s10-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s10-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.s10-tabs button.done::after{content:" ✓"}' +
    '.s10-ctx{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.s10-brief{margin:8px 0 12px;padding-left:20px;font-size:15px}.s10-brief li{margin:3px 0}' +
    '.s10-card{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:8px 0;background:var(--bg)}' +
    '.s10-card b.s10-name{font:600 14px var(--font-mono,monospace);word-break:break-word}' +
    '.s10-card p{margin:4px 0 8px;font-size:15px}' +
    '.s10-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.s10-seg button{min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer;text-align:left}' +
    '.s10-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.s10-seg button:focus-visible,.s10-tabs button:focus-visible,.s10-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.s10-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.s10-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s10-act button.s10-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.s10-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.s10-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.s10-key ul{margin:6px 0;padding-left:20px}.s10-key li{margin:3px 0}' +
    '.s10-ok{color:var(--good);font-weight:600}.s10-bad{color:var(--warn);font-weight:600}' +
    '.s10-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  /* ---------- arithmetic (lesson convention, not sourced) ---------- */
  function genomeEquivalents(ng) { return ng * 1000 / PG_PER_GENOME; }
  function expectedMutant(ng, vafPct) { return genomeEquivalents(ng) * vafPct / 100; }
  function pAtLeast(lambda, k) { // Poisson P(X >= k) for k = 1 or 2
    var p0 = Math.exp(-lambda);
    if (k <= 0) return 1;
    if (k === 1) return 1 - p0;
    return 1 - p0 - lambda * p0;
  }
  function pct(x) { return (x * 100 < 0.1 ? '<0.1' : (x * 100).toFixed(x * 100 >= 99.5 ? 1 : 0)) + '%'; }

  /* ---------- cases ---------- */
  var T = 'Tumor-derived', C = 'Blood-derived (clonal hematopoiesis)', N = 'Not assignable from this report';
  var CASES = [
    {
      title: 'Report 1', context: 'Advanced cancer · tissue genotype known · matched white-blood-cell sequencing done',
      brief: [
        'Fictional 74-year-old, metastatic disease. Tissue genotype from the biopsy: SYN-KINA activating variant (present).',
        'Plasma panel with matched white-blood-cell sequencing from the same draw.',
        'Input: 20 ng cfDNA.'
      ],
      items: [
        { id: 'a', name: 'SYN-KINA p.(Ala5Val), allele fraction 4.2%', text: 'Matches the tissue genotype. White-cell sample: not detected.', opts: [C, N, T], key: T, why: 'It matches the tumor tissue and is absent from the matched white cells, so under the lesson rule it is tumor-derived.' },
        { id: 'b', name: 'HEMA1 p.(Arg10*), allele fraction 0.6%', text: 'Not in tissue. White-cell sample: detected at 0.5%.', opts: [T, C, N], key: C, why: 'The same variant is in the white-blood-cell sample from the same draw, so it is blood-derived (clonal hematopoiesis). Matched sequencing is what the high-intensity study recommended. [Razavi 2019]' },
        { id: 'c', name: 'HEMA2 p.(Gln22fs), allele fraction 0.4%', text: 'Not in tissue. White-cell sample: detected at 0.4%.', opts: [N, T, C], key: C, why: 'Also present in the matched white-cell sample, so blood-derived. It is real DNA, but it is not the tumor.' }
      ],
      explain: 'One tumor variant and two clonal hematopoiesis variants. Without the white-cell result, the two low allele-fraction lines would be hard to tell from tumor. In the lesson sources, features such as fragment length and signature also help in studies, but they were not read as individual-report rules.'
    },
    {
      title: 'Report 2', context: 'Plasma only · no tissue left · no white-cell sample',
      brief: [
        'Fictional 71-year-old with a recent diagnosis. Biopsy tissue was exhausted by other testing. No matched white-cell sample was sent.',
        'Plasma panel only.',
        'Input: 10 ng cfDNA.'
      ],
      items: [
        { id: 'a', name: 'HEMA1 p.(Arg10*), allele fraction 0.2%', text: 'A gene often mutated in clonal hematopoiesis (this fictional gene stands in for one). Older patient.', opts: [C, T, N], key: N, why: 'The gene and age pattern raise suspicion, but without a white-cell result the report cannot show origin. The sources do not give a rule for how much weight to put on the pattern. [Razavi 2019; Jaiswal 2014]' },
        { id: 'b', name: 'SYN-TUMS1 p.(Gln100*), allele fraction 0.3%', text: 'Not a clonal hematopoiesis-type gene. No tissue to compare.', opts: [N, T, C], key: N, why: 'It may be tumor, but the report has no tissue and no white-cell result. Gene identity does not exclude CH; CH variants in cfDNA are often non-recurrent and can occur outside the classic genes (Chabon 2020), so the absence of a CH-type gene is not evidence of tumor origin. This lesson would not assign it.' },
        { id: 'c', name: 'SYN-KINB p.(Ala8Val), allele fraction 0.2%', text: 'Fictional gene, activating-type variant. No tissue to compare.', opts: [T, C, N], key: N, why: 'Same reasoning: no matched white cells, no tissue. Whether a variant like this would justify action is for local policy; the sources read here do not say.' },
        { id: 'd', name: 'Report decision', text: 'How should the report handle these three variants?', opts: ['Report all three as tumor mutations', 'Report them with a comment that origin could not be determined, and say that matched white-cell sequencing or tissue would help', 'Remove all three from the report'], key: 'Report them with a comment that origin could not be determined, and say that matched white-cell sequencing or tissue would help', why: 'The lesson advice (not a published standard) is to state what is known and what is missing. The ESMO abstract also advises reflex tumour testing when plasma is non-informative. [Pascual 2022]' }
      ],
      explain: 'The point of this report is what is missing. Nothing in it can separate tumor from blood. "Not assignable" is a finding about the report, not about the variants.'
    },
    {
      title: 'Report 3', context: 'Resistance monitoring · on targeted therapy · tissue and white cells available',
      brief: [
        'Fictional 66-year-old on a targeted drug for a SYN-KINA-driven cancer. Baseline tissue: SYN-KINA activating variant present; no SYN-KINA resistance variant.',
        'Plasma at radiographic progression, with matched white-blood-cell sequencing. Input: 15 ng cfDNA.',
        'The lab treats a new variant in the same pathway as the driver, absent from white cells, as tumor-derived. That is a lesson convention.'
      ],
      items: [
        { id: 'a', name: 'SYN-KINA p.(Ala5Val), allele fraction 0.9%', text: 'The known driver, as in tissue. White cells: not detected.', opts: [N, C, T], key: T, why: 'Matches the baseline tissue and is absent from white cells: tumor-derived.' },
        { id: 'b', name: 'SYN-KINA p.(Thr200Met), allele fraction 0.5%', text: 'New variant in the same gene, not in baseline tissue. White cells: not detected.', opts: [T, C, N], key: T, why: 'Absent from the matched white cells, so not clonal hematopoiesis, and it fits an acquired change in the driver on therapy. Tumor-derived under the lesson convention. In real life this is the kind of finding studied for resistance; routine use was listed as a research application in the 2022 ESMO abstract. [Oxnard 2014; Bettegowda 2014; Pascual 2022]' },
        { id: 'c', name: 'HEMA3 p.(Val15Gly), allele fraction 0.3%', text: 'Not in tissue. White cells: detected at 0.3%.', opts: [C, T, N], key: C, why: 'In the matched white cells: blood-derived. If you called it a resistance variant you would send the clinician the wrong signal.' }
      ],
      explain: 'Three variants, three different origins and meanings. A new low-level variant on therapy is exactly where origin must be checked.'
    },
    {
      title: 'Report 4', context: 'MRD · tumor-informed · postoperative day 30',
      brief: [
        'Fictional stage II cancer, resected. A patient-specific panel of 16 variants was built from the tumor (tumor-informed). Postoperative day 30 plasma.',
        'Result: 0 of 16 tracked variants detected. Input: 6 ng cfDNA.',
        'Tip: set the calculator to 6 ng and a low allele fraction such as 0.01% to see how many mutant molecules the sample could hold per variant.'
      ],
      items: [
        { id: 'a', name: 'Result: 0 of 16 tracked variants detected', text: 'What can the report say?', opts: ['Cured; no further testing needed', 'MRD positive', 'MRD not detected in this sample; this does not prove there is no residual disease'], key: 'MRD not detected in this sample; this does not prove there is no residual disease', why: 'The ESMO abstract describes false negatives with plasma testing, and in the colorectal cohort serial testing missed 2 of 16 relapses, so even repeated negatives do not prove absence of disease. The sample can also hold few molecules at low allele fractions. [Pascual 2022; Reinert 2019]' },
        { id: 'b', name: 'Incidental: HEMA1 p.(Arg10*) at 0.2% on a broad plasma-only panel from the same draw', text: 'It is not one of the 16 tracked tumor variants.', opts: ['Evidence of relapse', 'Tumor-derived; MRD positive', 'Not one of the tracked tumor variants, so it does not change the MRD result; its origin is not assignable here'], key: 'Not one of the tracked tumor variants, so it does not change the MRD result; its origin is not assignable here', why: 'A tumor-informed assay only asks about variants found in the tumor. This is my inference from the design and from the CH data, not a statement made in the abstracts read. [Reinert 2019; Razavi 2019]' }
      ],
      explain: 'The negative is a statement about 16 variants in one sample. The unrelated plasma variant is a separate question and does not move the MRD call.'
    },
    {
      title: 'Report 5', context: 'Pre-analytics · negative result · late-processed tube',
      brief: [
        'Fictional stage IV patient with a known SYN-KINA tissue variant. Plasma genotyping: SYN-KINA not detected.',
        'The tube was a standard K3-EDTA tube. The requisition shows plasma was separated 52 hours after collection.',
        'Input: 4 ng cfDNA.'
      ],
      items: [
        { id: 'a', name: 'Result: SYN-KINA not detected', text: 'How should the negative be reported?', opts: ['Negative, with no comment', 'Not detected, with a pre-analytic comment (EDTA, 52 h to plasma) and advice to check the local procedure and consider recollection', 'The tumor is gone'], key: 'Not detected, with a pre-analytic comment (EDTA, 52 h to plasma) and advice to check the local procedure and consider recollection', why: 'The tissue says the variant exists, so a negative in plasma is a possible false negative. The lesson sources do not give a limit for EDTA delay, so the report must flag it and send you to the laboratory procedure. [Pascual 2022]' },
        { id: 'b', name: 'What do the tube studies read for this lesson say about EDTA at 52 hours?', text: 'Two small studies compared tubes and processing delay.', opts: ['They show it is acceptable', 'They show it is unacceptable', 'They did not test it, so no conclusion can be drawn from them'], key: 'They did not test it, so no conclusion can be drawn from them', why: 'Both compared stabilizing tubes with delayed processing against EDTA processed rapidly (within 15 minutes in one). Neither tested EDTA with a long delay. [Ahlborn 2017; Fitzgerald 2023]' }
      ],
      explain: 'A negative in a patient with a known tissue variant, from a sample whose handling is unvalidated, is a weak negative. The report needs to say so.'
    }
  ];

  function keyOf(c, it) { return it.key; }

  /* ---------- widget ---------- */
  function lab(host) {
    var cur = 0, state = CASES.map(function () { return {}; }), checked = CASES.map(function () { return false; });
    var calc = { ng: 5, vaf: 0.1 };
    host.innerHTML = '<div class="s10-lab" id="s10-root"></div>';
    var root = host.querySelector('#s10-root');

    function calcHtml() {
      var ge = genomeEquivalents(calc.ng), lam = expectedMutant(calc.ng, calc.vaf);
      var vafs = [0.01, 0.05, 0.1, 0.5, 1, 5];
      return '<div class="s10-calc"><h3>Sampling calculator</h3>' +
        '<label for="s10-ng">cfDNA input: <b>' + calc.ng + ' ng</b></label><input type="range" id="s10-ng" min="1" max="30" step="1" value="' + calc.ng + '">' +
        '<label for="s10-vaf">Allele fraction of the variant</label><select id="s10-vaf">' + vafs.map(function (v) { return '<option value="' + v + '"' + (v === calc.vaf ? ' selected' : '') + '>' + v + '%</option>'; }).join('') + '</select>' +
        '<div class="s10-out" aria-live="polite"><div><span>Genome equivalents</span><b>' + Math.round(ge).toLocaleString('en-US') + '</b></div>' +
        '<div><span>Expected mutant molecules</span><b>' + (lam < 10 ? lam.toFixed(2) : lam.toFixed(0)) + '</b></div>' +
        '<div><span>Chance of none</span><b>' + pct(1 - pAtLeast(lam, 1)) + '</b></div>' +
        '<div><span>Chance of two or more</span><b>' + pct(pAtLeast(lam, 2)) + '</b></div></div>' +
        '<p class="s10-note">Lesson arithmetic: about ' + PG_PER_GENOME + ' pg per haploid genome (an unsourced approximation) and random (Poisson) sampling. It ignores assay loss and error, so real limits are lower than this ideal. Your assay\'s validated detection limit is what counts.</p></div>';
    }

    function render() {
      var c = CASES[cur], st = state[cur];
      var h = calcHtml();
      h += '<div class="s10-tabs" role="group" aria-label="Reports">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="s10-ctx">' + esc(c.title) + ' of ' + CASES.length + ' · ' + esc(c.context) + '</p>';
      h += '<ul class="s10-brief">' + c.brief.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
      c.items.forEach(function (it) {
        var sel = st[it.id] || '';
        h += '<div class="s10-card"><b class="s10-name">' + esc(it.name) + '</b><p>' + esc(it.text) + '</p><div class="s10-seg" role="group" aria-label="' + esc(it.name) + '">' +
          it.opts.map(function (o, oi) { return '<button type="button" data-item="' + it.id + '" data-o="' + oi + '" aria-pressed="' + (o === sel) + '"' + (checked[cur] ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div></div>';
      });
      var answered = c.items.every(function (it) { return st[it.id]; });
      h += '<div class="s10-act"><button type="button" class="s10-go" data-act="check"' + ((checked[cur] || !answered) ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this report</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next report →</button>' : '') + '</div>' +
        (!answered && !checked[cur] ? '<p class="s10-note">Answer every line to enable the check.</p>' : '') + '<div id="s10-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (checked[cur]) feedback();
    }

    function feedback() {
      var c = CASES[cur], st = state[cur];
      var right = 0, rows = c.items.map(function (it) {
        var ok = st[it.id] === keyOf(c, it); if (ok) right++;
        return '<li><b>' + esc(it.name) + '</b>: you chose <span class="' + (ok ? 's10-ok' : 's10-bad') + '">' + esc(st[it.id]) + '</span>' +
          (ok ? '.' : '; the key has <b>' + esc(keyOf(c, it)) + '</b>.') + ' ' + esc(it.why) + '</li>';
      });
      var h = '<div class="s10-key"><h4>Key</h4><p><b>' + right + ' of ' + c.items.length + '</b> lines match the key.</p><ul>' + rows.join('') + '</ul>' +
        '<p>' + esc(c.explain) + '</p><p class="s10-note">The key is one defensible answer under the rules in the lesson text above, not a laboratory rule. Everything in the cases is invented.</p></div>';
      root.querySelector('#s10-fb').innerHTML = h;
    }

    root.addEventListener('input', function (e) {
      if (e.target.id === 's10-ng') { calc.ng = +e.target.value; renderCalc(); }
    });
    root.addEventListener('change', function (e) {
      if (e.target.id === 's10-vaf') { calc.vaf = +e.target.value; renderCalc(); }
    });
    function renderCalc() { // update only the calculator so slider focus is kept
      var box = root.querySelector('.s10-calc'), tmp = document.createElement('div');
      tmp.innerHTML = calcHtml();
      var fresh = tmp.firstChild;
      box.querySelector('label[for="s10-ng"] b').textContent = calc.ng + ' ng';
      box.querySelector('.s10-out').innerHTML = fresh.querySelector('.s10-out').innerHTML;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-item')) {
        var id = b.getAttribute('data-item'), it = CASES[cur].items.filter(function (x) { return x.id === id; })[0];
        state[cur][id] = it.opts[+b.getAttribute('data-o')];
        render(); var again = root.querySelector('[data-item="' + id + '"][aria-pressed="true"]'); if (again) again.focus(); return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); var fb = root.querySelector('#s10-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { state[cur] = {}; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { s10lab: function (host) { lab(host); } };
  window.S10_TEST = { genomeEquivalents: genomeEquivalents, expectedMutant: expectedMutant, pAtLeast: pAtLeast, CASES: CASES };
})();
