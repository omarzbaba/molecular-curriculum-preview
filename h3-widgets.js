/* H3 widgets: myeloid case workbench. Five synthetic cases; the learner answers a classification, risk or MRD question for each,
   then checks against a key that gives the reason and notes where the WHO, ICC and ELN systems disagree.
   Gene names are real (the rules are gene-specific); every patient, count, allele fraction and result is invented. No patient data.
   Case 1 has an FLT3-ITD allelic ratio slider: the ELN 2022 group does not change with it.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix h3-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.h3-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.h3-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.h3-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h3-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h3-tabs button.done::after{content:" ✓"}' +
    '.h3-head{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.h3-sum{font:600 16px var(--font-display);margin:4px 0 8px}' +
    '.h3-find{margin:0 0 12px;padding-left:20px;font-size:15px}.h3-find li{margin:3px 0}' +
    '.h3-q{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:10px 0;background:var(--bg)}' +
    '.h3-q p{margin:0 0 8px;font-size:15px;font-weight:600}' +
    '.h3-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.h3-seg button{min-height:44px;padding:6px 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer;text-align:left}' +
    '.h3-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.h3-seg button:disabled{cursor:default;opacity:.85}' +
    '.h3-seg button:focus-visible,.h3-tabs button:focus-visible,.h3-act button:focus-visible,.h3-slide input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.h3-slide{border:1px dashed var(--line-strong);border-radius:var(--radius-sm);padding:10px 12px;margin:10px 0}' +
    '.h3-slide label{display:block;font-size:14px;margin-bottom:6px}' +
    '.h3-slide input[type=range]{width:100%;min-height:32px}' +
    '.h3-slide .h3-out{font-size:14px;margin:6px 0 0}' +
    '.h3-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.h3-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h3-act button.h3-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h3-act button:disabled{opacity:.5;cursor:default}' +
    '.h3-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.h3-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.h3-key ul{margin:6px 0;padding-left:20px}.h3-key li{margin:3px 0}' +
    '.h3-ok{color:var(--good);font-weight:600}.h3-bad{color:var(--warn);font-weight:600}' +
    '.h3-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  /* ---------- cases ---------- */
  var CASES = [
    {
      title: 'Case 1', summary: 'Normal karyotype, 45% blasts, NPM1 and FLT3-ITD',
      findings: [
        'Marrow blasts 45%. Karyotype 46,XY[20], normal.',
        'NPM1 exon 12 frameshift mutation, allele fraction 38% (invented).',
        'FLT3-ITD present. Allelic ratio: use the slider.',
        'No other mutations on the panel. No MDS history.'
      ],
      slider: { min: 0.1, max: 1.2, step: 0.1, value: 0.3 },
      qs: [
        { id: 'a', text: 'WHO 5th edition type?', opts: ['AML with NPM1 mutation', 'AML, myelodysplasia-related', 'AML defined by differentiation (with maturation)', 'MDS with increased blasts-2'], correct: 0,
          why: 'NPM1 mutation defines AML with NPM1 mutation, irrespective of blast count, so the differentiation family is not used. There is no myelodysplasia-related gene, cytogenetic finding or MDS history. [WHO5]' },
        { id: 'b', text: 'ELN 2022 risk group?', opts: ['Favorable', 'Intermediate', 'Adverse', 'Cannot be assigned'], correct: 1,
          why: 'Mutated NPM1 with FLT3-ITD is intermediate in the ELN 2022 table as reproduced in the secondary source, and the allelic ratio is no longer used. [SALMAN24] [RAUSCH23]' }
      ],
      explain: 'Intermediate at every ratio under ELN 2022. A study of 303 patients had found that NPM1-mutated cases with a ratio below 0.5 behaved like FLT3 wild-type, which is the old reasoning for using the ratio. [PRAT13] The ELN 2017 table was not read, so the lab does not say how that version used it.'
    },
    {
      title: 'Case 2', summary: 'Low blast count, t(8;21)',
      findings: [
        'Marrow blasts 8%. Karyotype 45,X,-Y,t(8;21)(q22;q22)[18]/46,XY[2], a rearrangement that gives RUNX1::RUNX1T1 (invented clone sizes).',
        'KIT mutation, allele fraction 22% (invented).',
        'No other findings. No MDS history.'
      ],
      qs: [
        { id: 'a', text: 'WHO 5th edition type?', opts: ['MDS with increased blasts-1', 'AML with RUNX1::RUNX1T1 fusion', 'AML with other defined genetic alterations', 'MDS, morphologically defined'], correct: 1,
          why: 'The 20% blast requirement was removed for AML types with a defining genetic abnormality, except AML with BCR::ABL1 and AML with CEBPA mutation, so t(8;21) defines AML at 8% blasts. [WHO5]' },
        { id: 'b', text: 'ELN 2022 risk group?', opts: ['Adverse', 'Intermediate', 'Cannot be assigned', 'Favorable'], correct: 3,
          why: 'The t(8;21) with RUNX1::RUNX1T1 is listed as favorable in the ELN 2022 table as reproduced in the secondary source. [SALMAN24] This lesson does not test the KIT co-mutation: it is not used to change the group here, and the primary ELN table should be checked for how concurrent KIT or FLT3 mutations are handled in CBF AML.' }
      ],
      explain: 'The WHO 5th edition gives AML at any blast count here. The ICC summary I read uses a 10% blast threshold for recurrent genetic abnormalities, so by that summary 8% would fall below it; I did not verify that in the ICC text. [SALMAN24] That is a real difference between systems, so a report should name the system.'
    },
    {
      title: 'Case 3', summary: 'Normal karyotype, two splicing and chromatin mutations',
      findings: [
        'Marrow blasts 24%. Karyotype normal.',
        'ASXL1 truncating mutation, allele fraction 41% (invented).',
        'SRSF2 P95 hotspot mutation, allele fraction 44% (invented).',
        'No NPM1, no CEBPA, no FLT3, no fusions. No prior MDS or cytotoxic therapy.'
      ],
      qs: [
        { id: 'a', text: 'WHO 5th edition type?', opts: ['AML with NPM1 mutation', 'AML defined by differentiation (without maturation)', 'MDS-biTP53', 'AML, myelodysplasia-related'], correct: 3,
          why: 'At least 20% blasts plus a mutation on the WHO eight-gene list (here ASXL1 and SRSF2) gives AML-MR, even with no MDS history. [WHO5]' },
        { id: 'b', text: 'ELN 2022 risk group?', opts: ['Adverse', 'Intermediate', 'Favorable', 'Cannot be assigned'], correct: 0,
          why: 'Mutated ASXL1 and SRSF2 are on the ELN 2022 adverse list in the table as reproduced. [SALMAN24] The added mutations count when no favorable-risk marker is present, and none is here. [RAUSCH23]' }
      ],
      explain: 'Adverse under the table. The validation study found that patients moved to adverse only by the newly added myelodysplasia-related mutations had better outcomes than other adverse patients, so adverse here does not mean the same thing as adverse with TP53. [RAUSCH23] ASXL1 is on the WHO AML-MR list, but ASXL1 and SRSF2 mutations are discussed with clonal hematopoiesis in H4, so interpret in context.'
    },
    {
      title: 'Case 4', summary: 'Complex karyotype, two TP53 hits, 14% blasts',
      findings: [
        'Marrow blasts 14%, blood blasts 6%. Karyotype complex (five abnormalities, invented), including del(5q) and -17.',
        'TP53 missense mutation, allele fraction 48% (invented).',
        'A second TP53 nonsense mutation, allele fraction 31% (invented).',
        'No NPM1, no fusion, no prior cytotoxic therapy.'
      ],
      qs: [
        { id: 'a', text: 'WHO 5th edition type?', opts: ['MDS with increased blasts-2', 'AML with other defined genetic alterations', 'AML, myelodysplasia-related', 'MDS with biallelic TP53 inactivation'], correct: 3,
          why: 'Two TP53 mutations with fewer than 20% blasts meet MDS-biTP53, which supersedes MDS-5q. [WHO5] AML-MR needs at least 20% blasts. [WHO5]' },
        { id: 'b', text: 'Which risk tool is built for this disease type?', opts: ['IPSS-M, a model for MDS', 'The ELN 2022 AML table, because TP53 is on it', 'Neither; risk cannot be assigned', 'The FLT3 allelic ratio'], correct: 0,
          why: 'IPSS-M was derived in MDS and lists multi-hit TP53 as a top adverse predictor. [IPSSM] The ELN recommendations are for adults with AML. [ELN22] A team might still treat this as AML; that is a clinical decision.' }
      ],
      explain: 'Under the ICC summary I read, a TP53-mutated case at 10 to 19% blasts is MDS/AML with mutated TP53, so the two systems give different names to the same marrow. [SALMAN24] Detecting the second hit may need copy-number testing: the WHO text notes that sequencing alone may infer copy loss only presumptively. [WHO5]'
    },
    {
      title: 'Case 5', summary: 'NPM1-mutated AML in remission: which marker to follow',
      findings: [
        'Diagnosis: AML with NPM1 mutation (invented). Now in morphologic remission after cycle 2.',
        'Blood NPM1 transcript level: still detectable at a low level (fictional units).',
        'A DNMT3A mutation at diagnosis is still present in remission at 12% allele fraction (invented). DNMT3A is the lesson\'s example of a preleukemic-clone gene.',
        'A later sample shows NPM1 transcripts rising 10-fold from the last result (invented).'
      ],
      qs: [
        { id: 'a', text: 'Which marker would you follow for MRD?', opts: ['The DNMT3A mutation, because its allele fraction is highest', 'Both equally; they are interchangeable', 'The NPM1 mutation by RT-qPCR of transcripts', 'Neither; MRD cannot be done'], correct: 2,
          why: 'NPM1 transcripts quantified by RT-qPCR were the marker studied; persistence after cycle 2 predicted relapse and NPM1 was found in 69 of 70 patients at relapse. [IVEY16]' },
        { id: 'b', text: 'How do you read the persistent DNMT3A mutation?', opts: ['As proof of leukemic persistence', 'As a result that can remain in remission without showing leukemia', 'As proof the NPM1 assay failed', 'As evidence the original diagnosis was wrong'], correct: 1,
          why: 'Mutations associated with preleukemic clones stayed detectable in ongoing remission in the NPM1 study. [IVEY16] Whether a particular gene sits in that group is a topic for H4.' },
        { id: 'c', text: 'What does the rising NPM1 transcript level suggest?', opts: ['Nothing; it is noise', 'Laboratory contamination only', 'Normal recovery of marrow', 'A rising level predicts relapse in sequential monitoring'], correct: 3,
          why: 'Rising NPM1 transcript levels reliably predicted relapse in the study. [IVEY16] The 10-fold figure is invented and illustrative only, and the lesson does not quote an ELN threshold because the full text was not read. [MRD21]' }
      ],
      explain: 'Follow the leukemia-specific marker, not the largest clone. Whether to act on a rise is a clinical decision for the treating team; the ELN MRD document gives thresholds and response definitions that this lesson did not read in full. [MRD21]'
    }
  ];

  /* ---------- widget ---------- */
  /* turns [REFKEY] tags into a readable short citation such as (Khoury 2022), using the lesson's own reference list */
  function cite(t) {
    var refs = (window.LESSON && window.LESSON.refs) || {};
    return String(t).replace(/\[([A-Z][A-Z0-9]+)\]/g, function (m, k) { return refs[k] ? '(' + refs[k].short + ')' : ''; });
  }

  function lab(host) {
    var cur = 0, state = CASES.map(function () { return {}; }), checked = CASES.map(function () { return false; }), ratio = CASES[0].slider.value;
    host.innerHTML = '<div class="h3-lab" id="h3-root"></div>';
    var root = host.querySelector('#h3-root');

    function render() {
      var c = CASES[cur], st = state[cur];
      var h = '<div class="h3-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="h3-head">' + esc(c.title) + ' of ' + CASES.length + ' · synthetic case</p><p class="h3-sum">' + esc(c.summary) + '</p>';
      h += '<ul class="h3-find">' + c.findings.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
      if (c.slider) {
        h += '<div class="h3-slide"><label for="h3-ratio">FLT3-ITD allelic ratio: <strong id="h3-rv">' + ratio.toFixed(1) + '</strong></label>' +
          '<input type="range" id="h3-ratio" min="' + c.slider.min + '" max="' + c.slider.max + '" step="' + c.slider.step + '" value="' + ratio + '">' +
          '<p class="h3-out" id="h3-ro" aria-live="polite"></p></div>';
      }
      c.qs.forEach(function (q) {
        h += '<div class="h3-q"><p id="h3-q-' + q.id + '">' + esc(q.text) + '</p><div class="h3-seg" role="group" aria-labelledby="h3-q-' + q.id + '">' +
          q.opts.map(function (o, oi) { return '<button type="button" data-q="' + q.id + '" data-o="' + oi + '" aria-pressed="' + (st[q.id] === oi) + '"' + (checked[cur] ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') +
          '</div></div>';
      });
      var allAnswered = c.qs.every(function (q) { return st[q.id] !== undefined; });
      h += '<div class="h3-act"><button type="button" class="h3-go" data-act="check"' + ((checked[cur] || !allAnswered) ? ' disabled' : '') + '>Check against the key</button>' +
        '<button type="button" data-act="reset">Reset this case</button>' + (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case →</button>' : '') +
        '</div><div id="h3-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (c.slider) ratioText();
      if (checked[cur]) feedback();
    }

    function ratioText() {
      var rv = root.querySelector('#h3-rv'), ro = root.querySelector('#h3-ro');
      if (!rv || !ro) return;
      rv.textContent = ratio.toFixed(1);
      ro.textContent = 'ELN 2022 group at this ratio: Intermediate (the ratio is not used). For comparison, one earlier study split NPM1-mutated cases at 0.5: ' +
        (ratio < 0.5 ? 'this ratio is below 0.5, where that study found outcomes like FLT3 wild-type.' : 'this ratio is 0.5 or more, where that study found worse outcomes.') + ' That cut-off is not part of ELN 2022.';
    }

    function feedback() {
      var c = CASES[cur], st = state[cur], right = 0;
      var items = c.qs.map(function (q) {
        var ok = st[q.id] === q.correct; if (ok) right++;
        return '<li><b>' + esc(q.text) + '</b> You chose <span class="' + (ok ? 'h3-ok' : 'h3-bad') + '">' + esc(q.opts[st[q.id]]) + '</span>' + (ok ? ' (matches the key).' : '; the key has <b>' + esc(q.opts[q.correct]) + '</b>.') + ' ' + esc(cite(q.why)) + '</li>';
      }).join('');
      var h = '<div class="h3-key"><h4>Key</h4><p><b class="' + (right === c.qs.length ? 'h3-ok' : 'h3-bad') + '">' + right + ' of ' + c.qs.length + '</b> matched.</p><ul>' + items + '</ul>' +
        '<p>' + esc(cite(c.explain)) + '</p><p class="h3-note">Short citations in brackets are listed in the Sources step. The key is one defensible answer under that rule card, not a laboratory rule.</p></div>';
      root.querySelector('#h3-fb').innerHTML = h;
    }

    root.addEventListener('input', function (e) {
      if (e.target.id === 'h3-ratio') { ratio = parseFloat(e.target.value); ratioText(); }
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-q')) {
        state[cur][b.getAttribute('data-q')] = +b.getAttribute('data-o');
        render(); var again = root.querySelector('[data-q="' + b.getAttribute('data-q') + '"][aria-pressed="true"]'); if (again) again.focus(); return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); var fb = root.querySelector('#h3-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { state[cur] = {}; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { h3lab: function (host) { lab(host); } };
  window.H3_TEST = { CASES: CASES };
})();
