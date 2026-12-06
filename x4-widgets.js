/* X4 widgets: viral-load interpretation and assay-limits tool. Eight synthetic runs on a fictional assay ("Assay S"):
   the learner reads the run controls, the internal control and the measured value, then chooses what to report.
   A second panel compares two serial results on the log scale and says when the comparison cannot be made.
   Everything here is invented: the assay, its limits, the run data. No patient data. The reporting rules are the lesson's own
   teaching convention (written out in the lesson text); a real assay follows its own instructions for use.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix x4-.
   window.X4_TEST exposes the pure logic for testing. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- pure logic ---------- */
  var ASSAY = { name: 'Assay S (fictional)', lod: 10, lloq: 20, uloq: 1e7, unit: 'IU/mL' };
  var CHANGE_THRESHOLD = 0.5; // log10; the lesson's teaching convention, not a laboratory rule

  function log10(x) { return Math.log(x) / Math.LN10; }
  function fmtNum(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmtLog(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function toCopies(iu, factor) { return iu * factor; }

  /* r: { ntc:'neg'|'pos', qc:'ok'|'fail', ic:'ok'|'fail', target:'nd'|'detected', measured:number|null, dilution:number }
     measured is the value read in the tube (after any dilution, before correction). */
  function reportResult(r, a) {
    a = a || ASSAY;
    var d = r.dilution || 1;
    if (r.ntc === 'pos' || r.qc === 'fail') return { key: 'run-invalid' };
    if (r.target === 'nd') return { key: r.ic === 'ok' ? 'not-detected' : 'invalid-repeat' };
    if (r.ic === 'fail' && r.measured !== null && r.measured !== undefined && r.measured >= a.lloq) return { key: 'detected-quant-doubtful' };
    if (r.measured === null || r.measured === undefined || r.measured < a.lloq) {
      return { key: 'detected-below-lloq', lloqEff: a.lloq * d };
    }
    if (r.measured > a.uloq) return { key: 'above-uloq-dilute' };
    var v = r.measured * d;
    return { key: 'report-number', value: v, log: log10(v) };
  }

  /* prev and curr are reported values in IU/mL, or null when the result was not a quantified number. */
  function changeBetween(prev, curr, a, threshold) {
    a = a || ASSAY;
    var thr = (threshold === undefined) ? CHANGE_THRESHOLD : threshold;
    var ok = function (x) { return typeof x === 'number' && isFinite(x) && x >= a.lloq; };
    if (!ok(prev) || !ok(curr)) return { status: 'censored' };
    var delta = log10(curr) - log10(prev);
    return { status: 'computed', delta: delta, fold: curr / prev, significant: Math.abs(delta) >= thr - 1e-9, direction: delta > 0 ? 'up' : (delta < 0 ? 'down' : 'none') };
  }

  var LABELS = {
    'report-number': 'Report the number',
    'detected-below-lloq': 'Report: detected, below the lower limit of quantification',
    'not-detected': 'Report: target not detected',
    'invalid-repeat': 'Invalid sample result; repeat',
    'above-uloq-dilute': 'Above the upper limit; dilute and repeat',
    'detected-quant-doubtful': 'Detected; quantitation unreliable, repeat',
    'run-invalid': 'Run invalid; hold every result'
  };
  var ORDER = ['report-number', 'detected-below-lloq', 'not-detected', 'invalid-repeat', 'above-uloq-dilute', 'detected-quant-doubtful', 'run-invalid'];

  var CASES = [
    { title: 'Run 1', run: { ntc: 'neg', qc: 'ok', ic: 'ok', target: 'detected', measured: 16000, dilution: 1 },
      why: 'Controls pass, the internal control is valid and the value sits inside the quantifiable range (20 to 10,000,000 IU/mL here), so report the number: 16,000 IU/mL, or 4.20 log10.' },
    { title: 'Run 2', run: { ntc: 'neg', qc: 'ok', ic: 'fail', target: 'nd', measured: null, dilution: 1 },
      why: 'No target and a failed internal control: the reaction may have been inhibited, so "not detected" cannot be trusted. Repeat, usually after re-extraction or dilution. A failed internal control with no target is never reported as negative.' },
    { title: 'Run 3', run: { ntc: 'neg', qc: 'ok', ic: 'ok', target: 'detected', measured: 8, dilution: 1 },
      why: 'Target is detected but the reading (8 IU/mL) is below the lower limit of quantification (20). The number is not reliable, so report "detected, below the lower limit of quantification", not 8 and not "undetectable".' },
    { title: 'Run 4', run: { ntc: 'neg', qc: 'ok', ic: 'ok', target: 'detected', measured: 23000000, dilution: 1 },
      why: 'The reading is above the upper limit of the range (10,000,000). Do not report an extrapolated number. Dilute and repeat, then multiply back.' },
    { title: 'Run 5', run: { ntc: 'pos', qc: 'ok', ic: 'ok', target: 'detected', measured: 25, dilution: 1 },
      why: 'The no-template control is positive, so the run is contaminated or carried over. A low-level positive sample in that run could be the contamination. Hold every result from the run and start the contamination investigation.' },
    { title: 'Run 6', run: { ntc: 'neg', qc: 'ok', ic: 'ok', target: 'detected', measured: 310000, dilution: 100 },
      why: 'This sample was diluted 1:100 after an earlier reading above the range. The tube read 310,000 IU/mL, so the reported value is 310,000 x 100 = 31,000,000 IU/mL (7.49 log10). The upper limit applies to the value read in the tube; after dilution the reportable value can exceed it. A diluted sample also has a higher effective lower limit (20 x 100 = 2,000 IU/mL).' },
    { title: 'Run 7', run: { ntc: 'neg', qc: 'ok', ic: 'ok', target: 'nd', measured: null, dilution: 1 },
      why: 'Controls pass and the internal control is valid, so the negative is a real assay negative. It means "not detected by this assay at its limit of detection" (10 IU/mL here), not "no virus is present".' },
    { title: 'Run 8', run: { ntc: 'neg', qc: 'ok', ic: 'fail', target: 'detected', measured: 5000, dilution: 1 },
      why: 'Target is detected, so "detected" stands, but the internal control failed, so the tube may be inhibited and the 5,000 IU/mL reading may be an underestimate. Do not report the number; repeat, usually after re-extraction or dilution. This is the lesson\'s own convention; the instructions for the assay in use decide.' }
  ];
  CASES.forEach(function (c) { c.answer = reportResult(c.run).key; });

  /* ---------- styles ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.x4-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.x4-lab h3{margin:18px 0 8px;font-size:16px}' +
    '.x4-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.x4-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.x4-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.x4-tabs button.done::after{content:" \\2713"}' +
    '.x4-tab{width:100%;border-collapse:collapse;font-size:14px;max-width:60ch;margin:6px 0 12px}' +
    '.x4-tab th,.x4-tab td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--line)}' +
    '.x4-tab th{font-weight:600;color:var(--muted);width:48%}' +
    '.x4-opts{display:grid;gap:6px}' +
    '.x4-opts button{min-height:44px;padding:8px 12px;text-align:left;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer}' +
    '.x4-opts button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.x4-tabs button:focus-visible,.x4-opts button:focus-visible,.x4-act button:focus-visible,.x4-in input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.x4-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.x4-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.x4-act button.x4-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.x4-act button:disabled{opacity:.55;cursor:default}' +
    '.x4-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.x4-ok{color:var(--good);font-weight:600}.x4-bad{color:var(--warn);font-weight:600}' +
    '.x4-note{font-size:13px;color:var(--muted);margin:8px 0 0}' +
    '.x4-in{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin:8px 0}' +
    '.x4-in label{display:block;font-size:13px;color:var(--muted)}' +
    '.x4-in input{display:block;width:100%;min-height:44px;margin-top:4px;padding:0 10px;border:1px solid var(--line-strong);border-radius:10px;background:var(--bg);color:var(--text);font:15px var(--font-body);box-sizing:border-box}' +
    '.x4-out{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:8px 0;font-size:15px}';
  document.head.appendChild(style);

  /* ---------- widget ---------- */
  function runTable(r, a) {
    var rows = [
      ['No-template control', r.ntc === 'pos' ? 'Positive' : 'Negative'],
      ['Quantitation standards and run controls', r.qc === 'ok' ? 'Within limits' : 'Out of limits'],
      ['Internal control in this sample', r.ic === 'ok' ? 'Valid' : 'Failed (late or absent)'],
      ['Target', r.target === 'nd' ? 'Not detected' : 'Detected'],
      ['Value read in the tube', r.measured === null ? 'None' : fmtNum(r.measured) + ' ' + a.unit],
      ['Sample dilution before testing', r.dilution > 1 ? '1:' + r.dilution : 'None']
    ];
    return '<table class="x4-tab"><tbody>' + rows.map(function (x) { return '<tr><th scope="row">' + esc(x[0]) + '</th><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
  }

  function changeText(prevStr, currStr) {
    var p = prevStr === '' ? null : Number(prevStr), c = currStr === '' ? null : Number(currStr);
    if (p === null || c === null || isNaN(p) || isNaN(c)) return 'Enter both values (IU/mL).';
    var res = changeBetween(p, c);
    if (res.status === 'censored') return 'No change can be calculated. One value is below the lower limit of quantification (' + ASSAY.lloq + ' IU/mL), so it is a limit and not a number. Compare as "still detected", "newly detected" or "no longer detected" instead.';
    var dir = res.direction === 'up' ? 'rise' : (res.direction === 'down' ? 'fall' : 'no change');
    return 'Previous ' + fmtNum(p) + ' IU/mL = ' + fmtLog(log10(p)) + ' log10. Current ' + fmtNum(c) + ' IU/mL = ' + fmtLog(log10(c)) + ' log10. Change: ' + (res.delta >= 0 ? '+' : '') + fmtLog(res.delta) + ' log10 (' + (Math.round(res.fold * 100) / 100) + '-fold). ' +
      (res.significant ? 'This ' + dir + ' reaches the lesson\'s 0.5 log10 convention, so it is worth acting on if it persists.' : 'This ' + dir + ' is smaller than the lesson\'s 0.5 log10 convention, so it is within the range assay and biological variation can produce.');
  }

  function lab(host) {
    var cur = 0, choice = CASES.map(function () { return null; }), checked = CASES.map(function () { return false; });
    host.innerHTML = '<div class="x4-lab" id="x4-root"></div>';
    var root = host.querySelector('#x4-root');

    function render() {
      var c = CASES[cur], ch = choice[cur];
      var h = '<div class="x4-tabs" role="group" aria-label="Runs">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="x4-note">' + esc(ASSAY.name) + ': detection limit ' + ASSAY.lod + ', lower limit of quantification ' + ASSAY.lloq + ', upper limit ' + fmtNum(ASSAY.uloq) + ' ' + ASSAY.unit + '. All values are invented.</p>';
      h += runTable(c.run, ASSAY);
      h += '<div class="x4-opts" role="group" aria-label="What do you report for ' + esc(c.title) + '?">' + ORDER.map(function (k) {
        return '<button type="button" data-opt="' + k + '" aria-pressed="' + (ch === k) + '"' + (checked[cur] ? ' disabled' : '') + '>' + esc(LABELS[k]) + '</button>';
      }).join('') + '</div>';
      h += '<div class="x4-act"><button type="button" class="x4-go" data-act="check"' + ((checked[cur] || !ch) ? ' disabled' : '') + '>Check my choice</button>' +
        '<button type="button" data-act="reset">Reset this run</button>' + (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next run →</button>' : '') + '</div>';
      h += '<div id="x4-fb" aria-live="polite">' + (checked[cur] ? feedback() : '') + '</div>';
      h += '<h3>Compare two serial results</h3><p class="x4-note">Enter two reported values in IU/mL from the same assay. Values below ' + ASSAY.lloq + ' cannot be compared as numbers.</p>' +
        '<div class="x4-in"><label>Previous (IU/mL)<input type="number" inputmode="decimal" min="0" step="any" id="x4-prev" value="12000"></label><label>Current (IU/mL)<input type="number" inputmode="decimal" min="0" step="any" id="x4-curr" value="31000"></label></div>' +
        '<div class="x4-out" id="x4-chg" aria-live="polite"></div>';
      root.innerHTML = h;
      updateChange();
    }

    function feedback() {
      var c = CASES[cur], ch = choice[cur], ok = ch === c.answer;
      return '<div class="x4-key"><p class="' + (ok ? 'x4-ok' : 'x4-bad') + '">' + (ok ? 'Matches the key.' : 'Does not match the key. The key says: ' + esc(LABELS[c.answer]) + '.') + '</p><p>' + esc(c.why) + '</p>' +
        '<p class="x4-note">The key follows the lesson\'s reporting convention. A real laboratory follows the instructions for use and its validated procedure.</p></div>';
    }

    function updateChange() {
      var p = root.querySelector('#x4-prev'), q = root.querySelector('#x4-curr'), out = root.querySelector('#x4-chg');
      if (p && q && out) out.textContent = changeText(p.value, q.value);
    }

    root.addEventListener('input', function (e) { if (e.target.id === 'x4-prev' || e.target.id === 'x4-curr') updateChange(); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-opt')) { choice[cur] = b.getAttribute('data-opt'); render(); var again = root.querySelector('[data-opt="' + choice[cur] + '"]'); if (again) again.focus(); return; }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); }
      else if (act === 'reset') { choice[cur] = null; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { x4lab: function (host) { lab(host); } };
  window.X4_TEST = { ASSAY: ASSAY, CASES: CASES, LABELS: LABELS, log10: log10, fmtNum: fmtNum, toCopies: toCopies, reportResult: reportResult, changeBetween: changeBetween, changeText: changeText };
})();
