/* M2 widgets: a synthetic extraction QC readout with decide-the-call rounds.
   Every number is invented for teaching. No patient data. The rule card is an invented example SOP. */
(function () {
  var css = '.m2-card{padding:16px}.m2-tab{width:100%;border-collapse:collapse;font-size:15px;margin:10px 0}.m2-tab th,.m2-tab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line)}' +
    '.m2-tab th{font-weight:600;color:var(--muted);font-size:12px;letter-spacing:.06em;text-transform:uppercase}.m2-tab td.m2-num{font-variant-numeric:tabular-nums;font-weight:600}' +
    '.m2-bars{display:grid;gap:6px;margin:10px 0}.m2-bar{display:grid;grid-template-columns:150px 1fr 90px;gap:10px;align-items:center;font-size:14px}' +
    '.m2-track{height:10px;border-radius:5px;background:var(--surface-2);overflow:hidden}.m2-fill{height:100%;background:var(--accent)}' +
    '.m2-sop{margin:0 0 12px;border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 14px}.m2-sop summary{cursor:pointer;font-weight:600}' +
    '.m2-sop ul{margin:8px 0 0;padding-left:20px}.m2-sop li{margin:4px 0;font-size:15px}' +
    '.m2-dec{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}' +
    '@media(max-width:560px){.m2-bar{grid-template-columns:110px 1fr 70px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var DECISIONS = [
    ['go', 'Proceed at standard input'],
    ['adjust', 'Proceed, but change the input'],
    ['redo', 'Re-extract or clean up'],
    ['stop', 'Stop: reject for this assay']
  ];

  var SOP = [
    '<strong>Quantity.</strong> Input is always calculated from the fluorometer. The spectrophotometer is read for purity only. Total in tube = fluorometer concentration x volume.',
    '<strong>Purity.</strong> A260/280 below 1.7, or A260/230 below 1.5, is a purity flag. With a flag, re-extract or clean up if material remains.',
    '<strong>Assay A, short-amplicon DNA panel</strong> (targets about 120 bp). Standard input 10 ng. Q-ratio 0.30 or more: standard input. 0.10 to 0.29: double the input to 20 ng. Below 0.10: reject. If the total in the tube is below the input needed, reject.',
    '<strong>Assay B, long-amplicon DNA assay</strong> (targets about 500 bp). Needs a Q-ratio of 0.50 or more. Below that: reject for Assay B.',
    '<strong>Assay C, RNA fusion panel.</strong> Standard input 100 ng. DV200 of 50% or more: standard input. 30% to 49%: double the input. Below 30%: reject. The RIN equivalent is reported but is not used.'
  ];

  var CASES = [
    {
      id: 'c1', assay: 'A', kind: 'DNA', title: 'Sample 1', brief: 'Recent core biopsy block, 4 months old. Booked: Assay A (short-amplicon DNA panel).',
      spec: 48, fluo: 41, vol: 50, a280: 1.84, a230: 2.0, int: [['DIN', '6.8'], ['Q-ratio', '0.82']],
      answer: 'go',
      why: 'Proceed. The fluorometer shows 2,050 ng in the tube, far above the 10 ng needed. The spectrophotometer and fluorometer agree closely, purity is inside the card, and the Q-ratio is well over 0.30. Nothing here argues against standard input. When the two quantities agree and the Q-ratio is high, the extract looks like little-damaged DNA, which fits a recent block. [[SAH13]] [[NAGAHASHI17]]'
    },
    {
      id: 'c2', assay: 'A', kind: 'DNA', title: 'Sample 2', brief: 'Resection block, about 6 years old. Booked: Assay A (short-amplicon DNA panel).',
      spec: 62, fluo: 9, vol: 30, a280: 1.85, a230: 1.9, int: [['DIN', '2.6'], ['Q-ratio', '0.22']],
      answer: 'adjust',
      why: 'Proceed with double the input (20 ng). The spectrophotometer says 62 ng/µL and the fluorometer says 9, a gap of about seven-fold, which is the pattern of fragmented DNA. [[SAH13]] [[SIMBOLO13]] The Q-ratio of 0.22 falls in the card\'s doubling band, and 270 ng in the tube is enough. Old blocks tend to give lower Q-ratios. [[NAGAHASHI17]] The DIN of 2.6 is above the 2.5 cutoff in one study, so it sits on the predicted-success side; that cutoff was 0.84 sensitive and 0.78 specific for one 124-gene panel, and the card does not use the DIN. Even below 2.5, the negative predictive value was 0.44, so 56% of samples there still succeeded. [[HIRAMATSU23]] Do not base input on the spectrophotometer, which would put in far too little real DNA. [[SAH13]]'
    },
    {
      id: 'c3', assay: 'B', kind: 'DNA', title: 'Sample 3', brief: 'The same extract as Sample 2. A second request now books it for Assay B (long-amplicon DNA assay).',
      spec: 62, fluo: 9, vol: 30, a280: 1.85, a230: 1.9, int: [['DIN', '2.6'], ['Q-ratio', '0.22']],
      answer: 'stop',
      why: 'Reject for Assay B. Quality depends on the target length: poor DNA quality hurts longer targets more, which is why the Q-ratio compares a 129 bp and a 41 bp target. [[NAGAHASHI17]] That comparison cannot measure suitability for a 500 bp amplicon, so the card\'s 0.50 for long targets is an invented rule, and this extract has 0.22. Nothing is wrong with the extraction; the extract is a poor match for this assay. The next step is a conversation with the requester about whether the short-amplicon assay can answer the question, or whether another specimen exists. Raising input would not make fragments longer; that is this lesson\'s own inference from the fragmentation described in the sources, not a tested finding. [[SAH13]] [[DO15]]'
    },
    {
      id: 'c4', assay: 'A', kind: 'DNA', title: 'Sample 4', brief: 'Block of unknown age. Booked: Assay A (short-amplicon DNA panel).',
      spec: 120, fluo: 35, vol: 40, a280: 1.45, a230: 0.9, int: [['DIN', '5.9'], ['Q-ratio', '0.58']],
      answer: 'redo',
      why: 'Re-extract or clean up. Quantity and integrity look fine, but both purity ratios are outside the card. An A260/280 of 1.45 with an A260/230 of 0.9 fits carry-over of phenol, protein or chaotropic salt; this is the lesson\'s reading, not a sourced finding. RNA would raise the A260/280, so it does not explain these values. The spectrophotometer reads 120 against 35 on the fluorometer, which fits carry-over absorbing at 260 nm, since contaminants can distort spectrophotometer readings. [[SAH13]] A low A260/280 can point to protein, though the ratio depends on the pH and ionic strength of the solution, so check the blank and the buffer first; that study used RNA, so applying it to DNA is an extrapolation. [[WILFINGER97]] In one comparison, the spectrum showed contamination in the one sample that failed. [[SIMBOLO13]] Under the card, redo follows from the purity flag. Proceeding is arguably defensible, because the fluorometer shows 1,400 ng and the Q-ratio is 0.58, but that depends on whether the laboratory has shown carry-over does not harm this assay. Otherwise a clean-up is worth trying.'
    },
    {
      id: 'c5', assay: 'C', kind: 'RNA', title: 'Sample 5', brief: 'FFPE tumor RNA, 3 years old. Booked: Assay C (RNA fusion panel).',
      spec: 26, fluo: 22, vol: 20, a280: 2.0, a230: 1.8, int: [['RIN equivalent', '2.1'], ['DV200', '58%']],
      answer: 'go',
      why: 'Proceed at standard input. The RIN equivalent of 2.1 looks alarming, but in FFPE RNA it has little room to spread samples apart: one series ranged only from 1 to 4.1 while DV200 ranged from 7.3 to 81%. [[FUJII20]] In a mixed set of 71 samples that included FFPE, DV200 tracked library yield better than the RIN equivalent, although the RIN equivalent had the higher AUC. [[MATSUBARA20]] The card uses DV200, and 58% clears 50%. There are 440 ng in the tube, which is more than the 100 ng needed. The cutoff is the card\'s. Published DV200 figures are not comparable cutoffs: 66.1% in one study was an ROC cutoff for first-PCR library yield, not sequencing success, and 20% in another was an inclusion criterion for RNA-seq, with success defined as a mapping rate of 60% or more in a different library kit. [[MATSUBARA20]] [[ONDRACEK22]]'
    },
    {
      id: 'c6', assay: 'A', kind: 'DNA', title: 'Sample 6', brief: 'Small biopsy, old block. Booked: Assay A (short-amplicon DNA panel).',
      spec: 14, fluo: 0.6, vol: 25, a280: 1.8, a230: 1.7, int: [['DIN', '1.7'], ['Q-ratio', '0.05']],
      answer: 'stop',
      why: 'Stop and reject for this assay. The reason under the card is the Q-ratio: 0.05 is below the floor of 0.10, and the card rejects there whatever the input. Quantity is not the problem, since the tube holds 15 ng by fluorometer, which exceeds the 10 ng standard input, and the card does not double input below 0.10. The fluorometer reading is itself uncertain at this quality, because fluorometry did not track amplifiable DNA in the poorest samples. [[SAH13]] Running it anyway is risky: with too few amplifiable copies, one amplicon panel produced many false positives. [[SAH13]] The usual next step is to ask whether more tissue exists, for example more sections or another block, and to say plainly on the report if the specimen cannot be tested.'
    }
  ];

  var SHORT = { SAH13: 'Sah 2013', SIMBOLO13: 'Simbolo 2013', NAGAHASHI17: 'Nagahashi 2017', DO15: 'Do 2015', FUJII20: 'Fujii 2020', MATSUBARA20: 'Matsubara 2020', ONDRACEK22: 'Ondracek 2022', HIRAMATSU23: 'Hiramatsu 2023', WILFINGER97: 'Wilfinger 1997' };
  /* the engine numbers citations only in step text, so explanations here use author and year; see the Sources step */
  function plainCites(t) {
    return t.replace(/(?:\s*\[\[\w+\]\])+/g, function (m) {
      var ids = m.match(/\w+(?=\]\])/g).map(function (k) { return SHORT[k] || k; });
      return ' (' + ids.join('; ') + ')';
    });
  }
  function fmtNg(n) { return (n >= 100 ? Math.round(n) : Math.round(n * 10) / 10).toLocaleString('en-US'); }

  function lab(host) {
    var idx = 0, answers = {}, basis = 'fluo', maxConc = 130;
    host.innerHTML = '<div class="card m2-card">' +
      '<details class="m2-sop"><summary>Rule card: this lesson\'s example SOP (invented numbers)</summary><ul>' + SOP.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></details>' +
      '<div data-role="head"></div><div data-role="tab"></div><div data-role="bars"></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0"><span class="meta">Total in tube, using:</span>' +
      '<button type="button" class="btn ghost" data-basis="spec" aria-pressed="false">Spectrophotometer</button><button type="button" class="btn ghost" data-basis="fluo" aria-pressed="true">Fluorometer</button><span class="meta" style="margin-left:auto">Synthetic data only</span></div>' +
      '<div data-role="total"></div><div data-role="decide" style="margin-top:14px"></div><div data-role="result" aria-live="polite" style="margin-top:12px"></div>' +
      '<div style="display:flex;justify-content:space-between;gap:10px;margin-top:14px"><button type="button" class="btn ghost" data-nav="-1">← Previous sample</button><button type="button" class="btn" data-nav="1">Next sample →</button></div></div>';
    var q = function (s) { return host.querySelector(s); };
    var all = function (s) { return Array.prototype.slice.call(host.querySelectorAll(s)); };

    function render() {
      var c = CASES[idx], a = answers[c.id], i;
      q('[data-role=head]').innerHTML = '<p style="margin:0"><strong>' + esc(c.title) + ' of ' + CASES.length + '</strong> · ' + esc(c.kind) + ' · booked: Assay ' + esc(c.assay) + '</p><p style="margin:4px 0 0;font-size:15px">' + esc(c.brief) + '</p>';
      var rows = '<tr><th scope="row">A260/280</th><td class="m2-num">' + c.a280.toFixed(2) + '</td></tr><tr><th scope="row">A260/230</th><td class="m2-num">' + c.a230.toFixed(1) + '</td></tr>';
      for (i = 0; i < c.int.length; i++) rows += '<tr><th scope="row">' + esc(c.int[i][0]) + '</th><td class="m2-num">' + esc(c.int[i][1]) + '</td></tr>';
      rows += '<tr><th scope="row">Volume</th><td class="m2-num">' + c.vol + ' µL</td></tr>';
      q('[data-role=tab]').innerHTML = '<table class="m2-tab"><caption class="meta" style="text-align:left;caption-side:top">Quality readout</caption><tbody>' + rows + '</tbody></table>';
      var bar = function (label, v) { return '<div class="m2-bar"><span>' + label + '</span><div class="m2-track" role="img" aria-label="' + label + ' ' + v + ' nanograms per microlitre"><div class="m2-fill" style="width:' + Math.max(1.5, Math.min(100, v / maxConc * 100)) + '%"></div></div><strong style="font-variant-numeric:tabular-nums">' + v + ' ng/µL</strong></div>'; };
      q('[data-role=bars]').innerHTML = '<div class="m2-bars">' + bar('Spectrophotometer', c.spec) + bar('Fluorometer', c.fluo) + '</div>';
      var tot = (basis === 'spec' ? c.spec : c.fluo) * c.vol;
      q('[data-role=total]').innerHTML = '<p style="margin:0" class="meta">Total in tube by the ' + (basis === 'spec' ? 'spectrophotometer' : 'fluorometer') + ': <strong style="color:var(--text)">' + fmtNg(tot) + ' ng</strong>' + (basis === 'spec' ? ' (the card says to use the fluorometer for input)' : '') + '</p>';
      all('[data-basis]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-basis') === basis)); });
      q('[data-role=decide]').innerHTML = '<div class="m2-dec" role="group" aria-label="Your decision">' + DECISIONS.map(function (d) { return '<button type="button" class="btn" data-d="' + d[0] + '" aria-pressed="' + (a === d[0]) + '"' + (a ? ' disabled' : '') + '>' + d[1] + '</button>'; }).join('') + '</div>';
      var res = q('[data-role=result]');
      if (a) {
        var ok = a === c.answer, label = DECISIONS.filter(function (d) { return d[0] === c.answer; })[0][1];
        res.innerHTML = '<div class="callout"><strong>' + (ok ? '✓ Matches the intended answer' : '▲ Not the intended answer: ' + esc(label)) + '</strong><span data-role="why"></span></div>';
        res.querySelector('[data-role=why]').innerHTML = esc(plainCites(c.why));
      } else res.innerHTML = '';
      q('[data-nav="-1"]').disabled = idx === 0; q('[data-nav="1"]').disabled = idx === CASES.length - 1;
      var done = Object.keys(answers).length;
      if (done === CASES.length) {
        var good = CASES.filter(function (x) { return answers[x.id] === x.answer; }).length;
        res.insertAdjacentHTML('beforeend', '<p class="meta" style="margin-top:10px">All samples decided: ' + good + ' of ' + CASES.length + ' matched the intended answer.</p>');
      }
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-basis]'), d = e.target.closest('[data-d]'), n = e.target.closest('[data-nav]');
      if (b) { basis = b.getAttribute('data-basis'); render(); }
      else if (d && !d.disabled) { answers[CASES[idx].id] = d.getAttribute('data-d'); render(); }
      else if (n && !n.disabled) { idx = Math.max(0, Math.min(CASES.length - 1, idx + (+n.getAttribute('data-nav')))); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { qcLab: lab };
})();
