/* S3 widgets: "Marker board". Eight synthetic result panels, each with one decision.
   Everything here is invented for teaching: no patient data. The answer key follows the eight exercise rules
   shown in the lab step (each rule is cited there). Plugs into the lesson engine through window.LESSON_WIDGETS. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:72ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.s3-rules{margin:8px 0 16px;padding-left:0;list-style:none;display:grid;gap:8px;max-width:72ch}' +
    '.s3-rules li{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;font-size:15px}' +
    '.s3-board{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.s3-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:6px}' +
    '.s3-n{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.s3-dots{display:flex;gap:6px}.s3-dots i{width:10px;height:10px;border-radius:50%;border:1px solid var(--line-strong);display:block}' +
    '.s3-dots i.on{background:var(--text);border-color:var(--text)}.s3-dots i.ok{background:var(--good);border-color:var(--good)}.s3-dots i.no{background:var(--warn);border-color:var(--warn)}' +
    '.s3-set{margin:4px 0 12px;font-size:15px}' +
    '.s3-t{width:100%;border-collapse:collapse;font-size:14px;margin-bottom:6px}' +
    '.s3-t th,.s3-t td{text-align:left;padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.s3-t thead th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.s3-t tbody th{font-weight:600;width:24%}' +
    '.s3-res{font-family:var(--font-mono,monospace);font-size:13px;word-break:break-word}' +
    '.s3-q{margin:14px 0 8px;font-weight:600}' +
    '.s3-opts{display:grid;gap:8px}' +
    '.s3-opt{display:block;width:100%;text-align:left;min-height:44px;padding:10px 14px;border-radius:12px;border:1px solid var(--line-strong);background:transparent;cursor:pointer;font:inherit;color:var(--text);line-height:1.4}' +
    '.s3-opt[disabled]{cursor:default}' +
    '.s3-opt.is-pick{border-width:2px;border-color:var(--text)}' +
    '.s3-opt.is-right{border-width:2px;border-color:var(--good)}' +
    '.s3-fb{margin-top:12px;border-left:3px solid var(--line-strong);padding:8px 12px;font-size:15px;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0}' +
    '.s3-fb b{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}' +
    '.s3-fb p{margin:4px 0}' +
    '.s3-nav{display:flex;justify-content:flex-end;gap:10px;margin-top:14px}' +
    '.s3-sum h3{margin:0 0 8px}.s3-sum ol{padding-left:20px}.s3-sum li{margin:6px 0}' +
    '.s3-note{font-size:13px;color:var(--muted);margin:10px 0 0}';
  document.head.appendChild(style);

  /* Each case: result rows, one question, four options in display order (one ok: true), the rule it exercises. */
  var CASES = [
    {
      setting: 'Metastatic colorectal adenocarcinoma, untreated.', rule: 1,
      rows: [['KRAS', 'c.35G>A p.(Gly12Asp) detected', 'DNA sequencing, exons 2 to 4'], ['NRAS', 'No mutation detected', 'DNA sequencing, exons 2 to 4'], ['BRAF', 'V600E not detected', 'DNA sequencing'], ['MMR proteins', 'MLH1, MSH2, MSH6 and PMS2 all retained', 'IHC']],
      q: 'What does this panel change?',
      opts: [
        { t: 'Pembrolizumab becomes the preferred first-line choice.', ok: false, why: 'Pembrolizumab is supported for MSI-H or dMMR tumours (Rule 2). All four MMR proteins are retained here, so the tumour is mismatch-repair proficient.' },
        { t: 'Nothing: RAS results are only prognostic.', ok: false, why: 'RAS is a predictive marker. A RAS mutation predicts no benefit from an anti-EGFR antibody (Rule 1).' },
        { t: 'An anti-EGFR antibody (cetuximab or panitumumab), alone or with chemotherapy, is not expected to help, so choose another regimen.', ok: true, why: 'A KRAS G12D mutation is a RAS mutation. Rule 1: no anti-EGFR antibody, alone or with chemotherapy (in PRIME, panitumumab plus FOLFOX4 did worse in RAS-mutated tumours). The exception is the antibody as a partner to a KRAS G12C inhibitor, but this is G12D.' },
        { t: 'Encorafenib plus cetuximab becomes an option.', ok: false, why: 'That combination is for BRAF V600E (Rule 3). BRAF V600E was not detected, and the cetuximab half would be excluded by the RAS mutation anyway.' }
      ],
      take: 'Look at RAS first when an anti-EGFR antibody is on the table.'
    },
    {
      setting: 'Metastatic colorectal adenocarcinoma, untreated.', rule: 2,
      rows: [['KRAS, NRAS', 'No mutation detected', 'DNA sequencing, exons 2 to 4'], ['BRAF', 'V600E not detected', 'DNA sequencing'], ['MMR proteins', 'MLH1 and PMS2 lost; MSH2 and MSH6 retained; internal controls stain', 'IHC'], ['MSI by PCR', 'Not done', '']],
      q: 'Which statement is best supported?',
      opts: [
        { t: 'dMMR tumours do not respond to checkpoint inhibitors, so use chemotherapy.', ok: false, why: 'The opposite. Mismatch-repair-deficient tumours respond to PD-1 blockade (Rule 2).' },
        { t: 'The tumour is dMMR: a PD-1 checkpoint inhibitor is a supported first-line option over chemotherapy, and the MLH1/PMS2 loss is triaged per G8, since much of it is sporadic methylation.', ok: true, why: 'Rule 2. In the first-line trials the checkpoint inhibitor beat chemotherapy, including chemotherapy with cetuximab or bevacizumab. A dMMR result is not a germline result, so it is triaged per G8 (MLH1 methylation and related steps).' },
        { t: 'RAS is wild type, so add an anti-EGFR antibody to chemotherapy and treat the MMR result as incidental.', ok: false, why: 'RAS wild type only keeps an anti-EGFR antibody possible. The first-line comparison for dMMR used chemotherapy with or without cetuximab as the control, and the checkpoint inhibitor did better (Rule 2).' },
        { t: 'The IHC result cannot be used until it is confirmed by PCR.', ok: false, why: 'The ESMO order is IHC first, PCR second, while the CAP colorectal guideline treats IHC and MSI testing as alternatives (Rule 2). Nothing in the sources here says an informative IHC result needs PCR confirmation. Local policy may still ask for it.' }
      ],
      take: 'A strong MMR result can outrank RAS wild type when choosing first-line treatment.'
    },
    {
      setting: 'Metastatic colorectal adenocarcinoma, progressed after one prior regimen.', rule: 3,
      rows: [['KRAS, NRAS', 'No mutation detected', 'DNA sequencing, exons 2 to 4'], ['BRAF', 'c.1799T>A p.(Val600Glu) detected', 'DNA sequencing'], ['MMR proteins', 'All four retained', 'IHC'], ['HER2', 'Not tested', '']],
      q: 'Which treatment does this panel point to?',
      opts: [
        { t: 'Panitumumab alone, because the tumour is RAS wild type.', ok: false, why: 'BRAF V600E changes the choice. In BEACON the control, cetuximab with irinotecan or FOLFIRI, had a median survival of 5.4 months against 8.4 months with encorafenib plus cetuximab (Rule 3). No source here supports panitumumab alone.' },
        { t: 'Sotorasib plus panitumumab.', ok: false, why: 'That combination is for KRAS G12C. KRAS is wild type here.' },
        { t: 'Pembrolizumab.', ok: false, why: 'Pembrolizumab is for MSI-H or dMMR tumours (Rule 2). The MMR proteins are retained.' },
        { t: 'Encorafenib plus cetuximab.', ok: true, why: 'Rule 3. BRAF V600E, RAS wild type and MMR proficient after prior therapy matches the BEACON population. HER2 was not tested, but the BRAF result already selects a regimen.' }
      ],
      take: 'BRAF V600E is a treatment marker in colorectal cancer, not only a prognostic one. BREAKWATER has already reported first-line benefit, so treatment lines may differ from this exercise.'
    },
    {
      setting: 'Advanced gastric adenocarcinoma, endoscopic biopsy (several pieces).', rule: 4,
      rows: [['HER2 IHC', 'Score 2+ (equivocal), gastric scoring criteria applied', 'IHC'], ['HER2 ISH', 'Not done', ''], ['MMR proteins', 'All four retained', 'IHC']],
      q: 'What is the next step?',
      opts: [
        { t: 'Report HER2-positive and offer trastuzumab.', ok: false, why: 'IHC 2+ is equivocal. In the ToGA screening data only 54.6% of IHC 2+ tumours were FISH-positive, against 94.9% of IHC 3+ (Rule 4).' },
        { t: 'Report HER2-negative because the score is below 3+.', ok: false, why: 'About half of the IHC 2+ tumours in the ToGA screening data were FISH-positive, so calling it negative would miss many amplified tumours (Rule 4).' },
        { t: 'Run ISH on the same tumour and call HER2 status from the ISH result.', ok: true, why: 'Rule 4: IHC first, ISH when IHC is 2+, which the 2026 CAP update keeps (read at abstract level only). The test that answers the question here is a different one from the test already done.' },
        { t: 'Replace the work-up with a DNA sequencing panel and call HER2 from its amplification result.', ok: false, why: 'The pathway in the sources used here is IHC then ISH (Rule 4). None of them validates sequencing as a replacement, so this is not supported by them. Follow the pathway your laboratory has validated.' }
      ],
      take: 'An equivocal IHC score is a request for a second, different test.'
    },
    {
      setting: 'Metastatic colorectal adenocarcinoma, untreated.', rule: 5,
      rows: [['KRAS, NRAS', 'No mutation detected', 'DNA sequencing, exons 2 to 4'], ['BRAF', 'V600E not detected', 'DNA sequencing'], ['PIK3CA', 'c.1633G>A p.(Glu545Lys) detected', 'DNA sequencing'], ['MMR proteins', 'All four retained', 'IHC']],
      q: 'What does the PIK3CA result change?',
      opts: [
        { t: 'It excludes the anti-EGFR antibody.', ok: false, why: 'The guideline found the retrospective data insufficient for using PIK3CA to withhold an anti-EGFR antibody (Rule 5). RAS and BRAF are wild type here.' },
        { t: 'Nothing for standard treatment choice: report it, and the RAS and BRAF results still govern anti-EGFR use. Its use is trial eligibility.', ok: true, why: 'Rule 5: no recommendation to use PIK3CA for therapy selection outside a clinical trial. Other factors, such as tumour location, are not shown in this panel.' },
        { t: 'It selects encorafenib plus cetuximab.', ok: false, why: 'That is for BRAF V600E (Rule 3), which was not detected.' },
        { t: 'It makes pembrolizumab the first-line choice.', ok: false, why: 'Pembrolizumab is for MSI-H or dMMR tumours (Rule 2). The MMR proteins are retained.' }
      ],
      take: 'A marker can be real and still not change management.'
    },
    {
      setting: 'Metastatic pancreatic ductal adenocarcinoma, core biopsy, tumour content 60%.', rule: 6,
      rows: [['KRAS', 'No mutation detected', 'DNA hotspot panel'], ['TP53', 'Mutation detected', 'DNA hotspot panel'], ['Fusions', 'Not assessed: the panel covers exons only and has no RNA step', ''], ['MMR proteins', 'All four retained', 'IHC']],
      q: 'What is the best next step?',
      opts: [
        { t: 'Report no actionable result and stop.', ok: false, why: 'KRAS wild-type pancreatic cancer is enriched for fusions and other targetable changes (Rule 6), and fusions were never assessed here.' },
        { t: 'Add an anti-EGFR antibody as in colorectal cancer.', ok: false, why: 'No source in this lesson supports that. The findings reported in KRAS wild-type pancreatic cancer were fusions of genes such as BRAF, FGFR2, ALK, RET and NRG1 and MSI-high (Rule 6).' },
        { t: 'Give pembrolizumab because KRAS wild-type tumours are usually MSI-high.', ok: false, why: 'MSI-high was 4.7% of KRAS wild-type tumours in the study cited (Rule 6), and this tumour has retained MMR proteins.' },
        { t: 'Order an assay built to see fusions (RNA sequencing, or DNA capture that covers the relevant introns).', ok: true, why: 'Rule 6. The exon-only panel was not built to see fusions, so it probably could not (this is the lesson\'s inference, not a sourced finding). The MMR IHC already covers MSI.' }
      ],
      take: 'A missing KRAS mutation is a signal to look wider, with the right assay.'
    },
    {
      setting: 'Metastatic pancreatic ductal adenocarcinoma. At least 16 weeks of first-line platinum-based chemotherapy given; scans show no progression.', rule: 7,
      rows: [['Germline (blood)', 'BRCA2 pathogenic frameshift variant, heterozygous', 'Germline panel'], ['KRAS', 'c.35G>A p.(Gly12Asp) detected', 'DNA sequencing'], ['MMR proteins', 'All four retained', 'IHC']],
      q: 'What does the germline result change?',
      opts: [
        { t: 'Maintenance olaparib becomes an option.', ok: true, why: 'Rule 7. In POLO, germline BRCA1 or BRCA2 carriers whose disease had not progressed after at least 16 weeks of first-line platinum chemotherapy (the trial registry criterion) had longer progression-free survival on olaparib. The interim overall survival was no different. The result also goes to the germline pathway (G8) for counselling and relatives.' },
        { t: 'Nothing: a germline result does not affect tumour treatment.', ok: false, why: 'It does here (Rule 7). A germline BRCA finding is a treatment marker in pancreatic cancer.' },
        { t: 'Switch to pembrolizumab.', ok: false, why: 'Pembrolizumab is for MSI-H or dMMR tumours (Rule 2). The MMR proteins are retained.' },
        { t: 'Add an anti-HER2 antibody.', ok: false, why: 'HER2 was not tested and there is no HER2 rule for this tumour in the lesson.' }
      ],
      take: 'Some of the most useful tumour-treatment markers are germline. The path from there is taught in G8.'
    },
    {
      setting: 'Resectable gastric adenocarcinoma, surgical specimen.', rule: 8,
      rows: [['MMR proteins', 'MLH1 and PMS2 lost; MSH2 and MSH6 retained', 'IHC'], ['HER2 IHC', 'Score 1+', 'IHC']],
      q: 'Which statement is best supported?',
      opts: [
        { t: 'Add a PD-1 inhibitor to perioperative treatment as standard.', ok: false, why: 'The evidence cited (Rule 8) is for advanced disease and is post hoc. For resectable disease the authors asked for prospective trials.' },
        { t: 'Record MSI-high as a favourable prognostic marker. A PD-1 inhibitor is a supported option if the disease becomes advanced (post hoc data), and omitting chemotherapy remains a research question.', ok: true, why: 'Rule 8. The meta-analysis showed a favourable prognosis, but the lack of chemotherapy benefit rested on small numbers with wide intervals. The MLH1 and PMS2 loss is triaged per G8, since most MLH1 and PMS2 loss in the upper gastrointestinal series cited was methylation.' },
        { t: 'MMR status matters only in colorectal cancer, so do not report it.', ok: false, why: 'MSI-H gastric cancers are reported with prognostic and possible predictive value (Rule 8).' },
        { t: 'Omit perioperative chemotherapy on the basis of this result.', ok: false, why: 'Omitting chemotherapy for MSI-high is not established (Rule 8). It is a question for prospective trials.' }
      ],
      take: 'Know which MMR claims are established, which are post hoc and which are open questions.'
    }
  ];

  function board(host) {
    var st = { i: 0, picks: [], done: false };
    var mount = document.createElement('div'); mount.className = 's3-board'; host.appendChild(mount);

    function dots() {
      return '<span class="s3-dots" aria-hidden="true">' + CASES.map(function (c, k) {
        var cls = st.picks[k] === undefined ? (k === st.i && !st.done ? 'on' : '') : (c.opts[st.picks[k]].ok ? 'ok' : 'no');
        return '<i class="' + cls + '"></i>';
      }).join('') + '</span>';
    }
    function score() { return CASES.filter(function (c, k) { return st.picks[k] !== undefined && c.opts[st.picks[k]].ok; }).length; }

    function render() {
      if (st.done) { summary(); return; }
      var c = CASES[st.i], picked = st.picks[st.i], answered = picked !== undefined;
      var html = '<div class="s3-top"><p class="s3-n">Panel ' + (st.i + 1) + ' of ' + CASES.length + '</p>' + dots() + '</div>' +
        '<p class="s3-set"><strong>' + esc(c.setting) + '</strong> <span class="meta">Synthetic result.</span></p>' +
        '<table class="s3-t"><thead><tr><th scope="col">Marker</th><th scope="col">Result</th><th scope="col">Test used</th></tr></thead><tbody>' +
        c.rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td class="s3-res">' + esc(r[1]) + '</td><td>' + esc(r[2] || 'not applicable') + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="s3-q" id="s3-q">' + esc(c.q) + '</p><div class="s3-opts" role="radiogroup" aria-labelledby="s3-q">' +
        c.opts.map(function (o, k) {
          var cls = 's3-opt' + (answered && o.ok ? ' is-right' : '') + (answered && k === picked ? ' is-pick' : '');
          return '<button type="button" class="' + cls + '" role="radio" aria-checked="' + (answered && k === picked) + '" data-k="' + k + '"' + (answered ? ' disabled' : '') + '>' + esc(o.t) + '</button>';
        }).join('') + '</div><div class="s3-fb-host" aria-live="polite">' + (answered ? feedback(c, picked) : '') + '</div>' +
        '<div class="s3-nav">' + (answered ? '<button type="button" class="btn primary" id="s3-next">' + (st.i === CASES.length - 1 ? 'See the summary' : 'Next panel') + '</button>' : '') + '</div>';
      mount.innerHTML = html;
    }
    function feedback(c, picked) {
      var p = c.opts[picked], right = c.opts.filter(function (o) { return o.ok; })[0];
      return '<div class="s3-fb"><b>' + (p.ok ? 'Correct' : 'Not quite') + ' · Rule ' + c.rule + '</b><p>' + esc(p.why) + '</p>' +
        (p.ok ? '' : '<p><strong>Best supported:</strong> ' + esc(right.t) + '</p><p>' + esc(right.why) + '</p>') + '<p><em>' + esc(c.take) + '</em></p></div>';
    }
    function summary() {
      mount.innerHTML = '<div class="s3-sum"><div class="s3-top"><p class="s3-n">Summary</p>' + dots() + '</div><h3>' + score() + ' of ' + CASES.length + ' right the first time</h3><ol>' +
        CASES.map(function (c, k) { var ok = c.opts[st.picks[k]].ok; return '<li>' + (ok ? '✓ ' : '▲ ') + esc(c.setting.replace(/\.$/, '')) + ': Rule ' + c.rule + '. <em>' + esc(c.take) + '</em></li>'; }).join('') +
        '</ol><div class="s3-nav"><button type="button" class="btn ghost" id="s3-again">Start again</button></div>' +
        '<p class="s3-note">The key follows the eight exercise rules in this step, which summarise the cited sources. They are not a guideline.</p></div>';
    }
    mount.addEventListener('click', function (e) {
      var b = e.target.closest('.s3-opt');
      if (b && !b.disabled) { st.picks[st.i] = +b.getAttribute('data-k'); render(); var f = mount.querySelector('.s3-fb'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'nearest' }); return; }
      if (e.target.closest('#s3-next')) { if (st.i === CASES.length - 1) st.done = true; else st.i++; render(); return; }
      if (e.target.closest('#s3-again')) { st = { i: 0, picks: [], done: false }; render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { board: function (host) { board(host); } };
})();
