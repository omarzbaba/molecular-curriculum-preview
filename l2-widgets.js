/* L2 widgets: laboratory quality lab. Three parts: (1) review a control-chart run with a multirule convention,
   (2) release or hold a sequencing run against laboratory-set limits, (3) name the most likely source in a contamination or
   failed-proficiency-test investigation.
   Everything here is invented: fictional assays, control values, run metrics and limits. No patient data.
   The rules are the lesson's own teaching conventions (see the lesson text); the limits are not published thresholds.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix l2-.
   Pure logic is exposed on window.L2_TEST. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var TOL = 1e-9;

  /* ---------- Part 1 logic: multirule evaluation on z-scores ---------- */
  function zOf(x, mean, sd) { return (x - mean) / sd; }
  function lastN(a, n) { return a.slice(a.length - n); }
  function allAbove(a, t) { return a.every(function (z) { return z > t + TOL; }); }
  function allBelow(a, t) { return a.every(function (z) { return z < t - TOL; }); }

  /* levels: array of arrays of z-scores in time order; the last element of each is the current run. */
  function evaluate(levels) {
    var n = levels[0].length;
    var cur = levels.map(function (l) { return l[n - 1]; });
    var rules = [];
    var warn = cur.some(function (z) { return Math.abs(z) > 2 + TOL; });
    if (cur.some(function (z) { return Math.abs(z) > 3 + TOL; })) rules.push('1-3s');
    var hi = Math.max.apply(null, cur), lo = Math.min.apply(null, cur);
    if (cur.length > 1 && hi > 2 + TOL && lo < -2 - TOL) rules.push('R-4s');
    var within = cur.length > 1 && (cur.filter(function (z) { return z > 2 + TOL; }).length >= 2 || cur.filter(function (z) { return z < -2 - TOL; }).length >= 2);
    var across = n >= 2 && levels.some(function (l) { var p = lastN(l, 2); return allAbove(p, 2) || allBelow(p, -2); });
    if (within || across) rules.push('2-2s');
    if (n >= 4 && levels.some(function (l) { var p = lastN(l, 4); return allAbove(p, 1) || allBelow(p, -1); })) rules.push('4-1s');
    if (n >= 10 && levels.some(function (l) { var p = lastN(l, 10); return allAbove(p, 0) || allBelow(p, 0); })) rules.push('10x');
    return { warn: warn, rules: rules, decision: rules.length ? 'Reject' : 'Accept' };
  }
  var RULE_TYPE = { '1-3s': 'random error', 'R-4s': 'random error', '2-2s': 'systematic error', '4-1s': 'systematic error', '10x': 'systematic error' };
  function primaryRule(ev) { return ev.rules.length ? ev.rules[0] : (ev.warn ? '1-2s' : 'none'); }

  var LEVELS = [{ name: 'Level 1', mean: 2.0, sd: 0.08 }, { name: 'Level 2', mean: 4.0, sd: 0.1 }];
  var H1 = [0.4, -0.7, 0.9, -0.2, 0.3, -1.1, 0.6, 0.1, -0.5, 0.8, -0.9, 0.2, -0.3];
  var H2 = [-0.5, 0.6, -0.3, 1.0, -0.8, 0.2, 0.7, -0.6, 0.4, -1.0, 0.3, -0.2, 0.5];
  function sc(title, h1, h2, c1, c2, why) { return { title: title, z: [h1.concat([c1]), h2.concat([c2])], why: why }; }
  var SCENARIOS = [
    sc('Run A', H1, H2, 0.5, -0.4, 'Both controls are within 1 SD of their means and no run of points sits on one side. Accept.'),
    sc('Run B', H1, H2, 2.3, 0.6, 'One control is beyond 2 SD (a warning), but it is under 3 SD, the other control is fine, and the previous point was not beyond 2 SD on the same side. In this lab\'s convention a warning alone triggers a look at the other rules and a note, not a rejection.'),
    sc('Run C', H1, H2, -3.4, 0.2, 'One control is beyond 3 SD (1-3s). One point far from the mean in a single control is most often random error, such as a pipetting or reagent-addition mistake or a bubble; a large abrupt shift can also cause it, so check the other control and the next run.'),
    sc('Run D', H1, H2, 2.5, -2.4, 'One control is above +2 SD and the other is below -2 SD in the same run (R-4s). The two controls are pulling apart, which points to random error rather than a shift.'),
    sc('Run E', H1.slice(0, 12).concat([2.2]), H2, 2.4, 0.3, 'Level 1 was beyond +2 SD in the previous run and is beyond +2 SD again (2-2s across runs). Two warnings on the same side in a row point to systematic error such as calibration or reagent change.'),
    sc('Run F', [0.4, -0.7, 0.9, -0.2, 0.3, -1.1, 0.6, 0.1, -0.5, 0.8, 1.3, 1.2, 1.4], H2, 1.1, -0.1, 'The last four Level 1 points are all beyond +1 SD on the same side (4-1s). No point is outside 2 SD, so nothing looks wrong on a single run; the pattern shows a shift. Systematic error.'),
    sc('Run G', [0.4, -0.7, 0.9, -0.2, 0.3, 0.4, 0.6, 0.1, 0.5, 0.8, 0.3, 0.2, 0.7], H2, 0.4, -0.3, 'The last ten Level 1 points are all above the mean (10x), though none is beyond 1 SD. A steady drift to one side is systematic error that single-point rules miss.')
  ];
  function valuesOf(s, li) { return s.z[li].map(function (z) { return Math.round((LEVELS[li].mean + z * LEVELS[li].sd) * 1000) / 1000; }); }

  /* ---------- Part 2 logic: release or hold a sequencing run ---------- */
  var METRICS = [
    { id: 'depth', label: 'Mean depth of coverage', lo: 500, hi: Infinity, unit: 'x' },
    { id: 'unif', label: 'Uniformity (target bases at or above 0.2 x mean depth)', lo: 95, hi: Infinity, unit: '%' },
    { id: 'bq', label: 'Mean base-call quality score', lo: 30, hi: Infinity, unit: '' },
    { id: 'gc', label: 'GC bias ratio', lo: 0.8, hi: 1.2, unit: '' },
    { id: 'ntc', label: 'No-template control reads, as % of mean reads per sample', lo: 0, hi: 0.5, unit: '%' }
  ];
  var RUNS = [
    { title: 'Run 1', v: { depth: 820, unif: 97.1, bq: 34, gc: 1.05, ntc: 0.02 }, why: 'Every metric is inside this laboratory\'s limits. Release for the next review step.' },
    { title: 'Run 2', v: { depth: 760, unif: 91.3, bq: 33, gc: 1.1, ntc: 0.03 }, why: 'Uniformity is below the limit even though depth looks fine: the mean hides regions that are poorly covered. Hold; low-coverage regions may hide variants.' },
    { title: 'Run 3', v: { depth: 905, unif: 96.4, bq: 35, gc: 0.98, ntc: 2.1 }, why: 'All the quality metrics look good but the no-template control has far more reads than the limit. A good-looking run with a contaminated control is not a clean run: hold and open a contamination investigation.' },
    { title: 'Run 4', v: { depth: 430, unif: 96.0, bq: 32, gc: 1.35, ntc: 0.04 }, why: 'Two metrics are out: depth is under the limit and the GC bias ratio is above it. Two failures at once often point toward the library preparation step rather than one bad sample, though loading and instrument faults can look similar (the lesson\'s own reasoning). Hold.' }
  ];
  function metricFailures(run) {
    return METRICS.filter(function (m) { var x = run.v[m.id]; return x < m.lo - TOL || x > m.hi + TOL; }).map(function (m) { return m.id; });
  }
  function runDecision(run) { return metricFailures(run).length ? 'Hold' : 'Release'; }

  /* ---------- Part 3 logic: pattern to most likely source (lesson convention, not a published algorithm) ---------- */
  var SOURCES = {
    amplicon: 'Recurring signal in PCR-stage controls (amplicon carryover or contaminated reagent)',
    batch: 'Batch-wide low-level cross-contamination (extraction or library preparation)',
    extraction: 'Contamination at or before extraction',
    sporadic: 'Sporadic single event (aerosol, splash or pipetting)',
    biological: 'Real mixture in the specimen itself',
    identity: 'Sample identity or handling error (swap or mislabel)'
  };
  function classifySource(ev) {
    if (ev.idMismatch) return 'identity';
    if (ev.batchWide && !ev.pcrNTC) return 'batch';
    if (ev.extractionNTC === 'pos') return 'extraction';
    if (ev.pcrNTC && ev.recurs) return 'amplicon';
    if (ev.pcrNTC) return 'sporadic';
    if (ev.singleSample && ev.reproduces) return 'biological';
    if (ev.singleSample) return 'sporadic';
    return 'undetermined';
  }
  var CASES = [
    { title: 'Case 1', head: 'Real-time assay, no-template control positive', ev: { pcrNTC: true, extractionNTC: 'neg', recurs: true },
      facts: ['The PCR no-template control for the fictional SYN-K assay has amplified in three runs in a row, at a late cycle.', 'The extraction no-template control was negative in all three runs.', 'The melt curve of the control signal matches the assay product. Gel images of old runs are viewed on the bench next to the plate set-up area.'],
      why: 'The signal is in the PCR-stage control, it recurs, it matches the product, and extraction is clean. That pattern fits amplicon carryover (or a contaminated reagent), and the bench next to the set-up area is a lead. A single control cannot tell carryover from a contaminated reagent; check the work-flow and test fresh reagent aliquots.' },
    { title: 'Case 2', head: 'Sequencing run, low-level mixture across the batch', ev: { batchWide: true, pcrNTC: false, extractionNTC: 'neg' },
      facts: ['In 14 of 16 libraries of fictional run 48, the minor-allele fraction at control-informative positions is above this laboratory\'s established range. The in-run control library is also raised.', 'No-template controls are clean. The 16 extracts were spun together in one centrifuge step.'],
      why: 'Raised signal in most samples of a batch and in the control, with clean no-template controls, points to a batch step (extraction, library preparation or a shared centrifugation), not 14 separate biological mixtures. This is the batch pattern in the published sequencing study; whether the control shows it depends on the stage at which the control enters the workflow, so a clean control would not by itself exclude it. The run is held; repeating extraction and sequencing of the batch could be considered.' },
    { title: 'Case 3', head: 'One sample with a minor population', ev: { singleSample: true, reproduces: true, pcrNTC: false, extractionNTC: 'neg' },
      facts: ['One library in a clean run shows a minor population of about 11% at several independent informative positions. The other libraries and the controls are within range.', 'Repeat extraction from retained material gives the same minor fraction.'],
      why: 'One sample, clean controls and neighbours, and reproduction on re-extraction fit a real mixture in the specimen. Re-extraction does not exclude contamination that happened before the specimen reached the laboratory, so say so in the interpretation rather than call it excluded.' },
    { title: 'Case 4', head: 'Failed proficiency-test challenge', ev: { idMismatch: true, pcrNTC: false, extractionNTC: 'neg' },
      facts: ['In a fictional proficiency-test set, the laboratory reported a wrong genotype for challenge 3. The reported genotype is exactly the genotype of challenge 4, and challenge 4 was reported with the genotype of challenge 3.', 'Run controls and no-template controls were all acceptable.'],
      why: 'A clean run with a swap between two adjacent challenges is a sample identity or handling error (a pair swapped at set-up or at result entry), not an analytical failure. Check the chain of custody, the plate map and the result-entry step before repeating anything.' },
    { title: 'Case 5', head: 'Positive controls at extraction and in PCR', ev: { extractionNTC: 'pos', pcrNTC: true, recurs: false },
      facts: ['In one run of the fictional SYN-K assay both the extraction blank and the PCR no-template control are positive.', 'The previous four runs, run with the same reagent lots, had clean no-template controls.'],
      why: 'A positive extraction blank means contamination entered at or before extraction, and the PCR signal can simply be carried through from it. The recurrence test does not apply: the problem did not recur. Look at what was new in this run (operator, bench, extraction reagent lot, a high-concentration specimen in the same batch).' }
  ];

  window.L2_TEST = {
    zOf: zOf, evaluate: evaluate, primaryRule: primaryRule, RULE_TYPE: RULE_TYPE, SCENARIOS: SCENARIOS, LEVELS: LEVELS, valuesOf: valuesOf,
    METRICS: METRICS, RUNS: RUNS, metricFailures: metricFailures, runDecision: runDecision,
    SOURCES: SOURCES, classifySource: classifySource, CASES: CASES
  };

  if (typeof document === 'undefined') return;

  /* ---------- styles ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.l2-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.l2-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.l2-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.l2-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.l2-tabs button.done::after{content:" ✓"}' +
    '.l2-part{margin:0 0 10px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.l2-chart{display:block;width:100%;height:auto;max-width:640px;margin:6px 0}' +
    '.l2-chart text{font:11px var(--font-body);fill:var(--muted)}' +
    '.l2-chart .l2-grid{stroke:var(--line);stroke-width:1}.l2-chart .l2-mean{stroke:var(--text);stroke-width:1.2}' +
    '.l2-chart .l2-s2{stroke:var(--warn);stroke-width:1;stroke-dasharray:4 3}.l2-chart .l2-s3{stroke:var(--warn);stroke-width:1.5}' +
    '.l2-chart polyline{fill:none;stroke:var(--line-strong);stroke-width:1.2}.l2-chart circle{fill:var(--text)}' +
    '.l2-chart circle.l2-now{fill:var(--accent);stroke:var(--text);stroke-width:1.5}' +
    '.l2-lvl{margin:8px 0 0;font-weight:600;font-size:15px}' +
    '.l2-card{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:8px 0;background:var(--bg)}' +
    '.l2-card h4{margin:0 0 4px;font-size:15px}.l2-card ul{margin:4px 0 0;padding-left:20px;font-size:15px}.l2-card li{margin:3px 0}' +
    '.l2-seg{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}' +
    '.l2-seg button{min-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer;text-align:left}' +
    '.l2-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.l2-seg button:focus-visible,.l2-tabs button:focus-visible,.l2-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.l2-q{margin:10px 0 2px;font-size:13px;color:var(--muted);letter-spacing:.04em;text-transform:uppercase}' +
    '.l2-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.l2-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.l2-act button.l2-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.l2-act button:disabled{opacity:.5;cursor:default}' +
    '.l2-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.l2-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.l2-ok{color:var(--good);font-weight:600}.l2-bad{color:var(--warn);font-weight:600}' +
    '.l2-note{font-size:13px;color:var(--muted);margin:8px 0 0}' +
    '.l2-tbl{border-collapse:collapse;font-size:14px;margin:6px 0}.l2-tbl th,.l2-tbl td{padding:5px 9px;border-bottom:1px solid var(--line);text-align:right}' +
    '.l2-tbl th:first-child,.l2-tbl td:first-child{text-align:left}.l2-tbl .l2-out{color:var(--warn);font-weight:600}' +
    '.l2-det summary{cursor:pointer;font-size:14px;margin:4px 0}.l2-det summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}';
  document.head.appendChild(style);

  /* ---------- chart ---------- */
  function chartSvg(z, li) {
    var W = 640, H = 190, L = 40, R = 14, T = 12, B = 22, n = z.length;
    var x = function (i) { return L + (W - L - R) * (n === 1 ? 0 : i / (n - 1)); };
    var y = function (v) { return T + (H - T - B) * (1 - (Math.max(-3.8, Math.min(3.8, v)) + 3.8) / 7.6); };
    var g = '';
    [-3, -2, -1, 0, 1, 2, 3].forEach(function (k) {
      var cls = k === 0 ? 'l2-mean' : Math.abs(k) === 3 ? 'l2-s3' : Math.abs(k) === 2 ? 'l2-s2' : 'l2-grid';
      g += '<line class="' + cls + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(k).toFixed(1) + '" y2="' + y(k).toFixed(1) + '"/><text x="' + (L - 6) + '" y="' + (y(k) + 4).toFixed(1) + '" text-anchor="end">' + (k > 0 ? '+' : '') + k + '</text>';
    });
    var pts = z.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join(' ');
    var dots = z.map(function (v, i) { return '<circle class="' + (i === n - 1 ? 'l2-now' : '') + '" cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="' + (i === n - 1 ? 5.5 : 3.5) + '"/>'; }).join('');
    return '<svg class="l2-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(LEVELS[li].name) + ' control chart, ' + n + ' points. Values are in the table below the chart."><title>' + esc(LEVELS[li].name) + '</title>' + g + '<polyline points="' + pts + '"/>' + dots +
      '<text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">oldest to newest (large dot = today)</text></svg>';
  }
  function tableFor(s) {
    var v = [valuesOf(s, 0), valuesOf(s, 1)], n = v[0].length, h = '<table class="l2-tbl"><thead><tr><th>Point</th>';
    LEVELS.forEach(function (l) { h += '<th>' + esc(l.name) + ' value (z)</th>'; });
    h += '</tr></thead><tbody>';
    for (var i = n - 1; i >= 0; i--) {
      h += '<tr><td>' + (i === n - 1 ? 'Today' : (i - n + 1)) + '</td>';
      for (var j = 0; j < 2; j++) h += '<td>' + v[j][i].toFixed(3) + ' (' + (s.z[j][i] > 0 ? '+' : '') + s.z[j][i].toFixed(1) + ')</td>';
      h += '</tr>';
    }
    return h + '</tbody></table>';
  }

  /* ---------- widget ---------- */
  var RULE_OPTS = [['none', 'No rule fired'], ['1-2s', '1-2s warning only'], ['1-3s', '1-3s'], ['2-2s', '2-2s'], ['R-4s', 'R-4s'], ['4-1s', '4-1s'], ['10x', '10x']];

  function lab(host) {
    var tab = 0, idx = [0, 0, 0];
    var ans = [{}, {}, {}], done = [[], [], []];
    host.innerHTML = '<div class="l2-lab" id="l2-root"></div>';
    var root = host.querySelector('#l2-root');
    var TABS = ['Control chart', 'Sequencing run', 'Contamination'];
    var LISTS = [SCENARIOS, RUNS, CASES];

    function seg(name, opts, cur, locked) {
      return '<div class="l2-seg" role="group" aria-label="' + esc(name) + '">' + opts.map(function (o) {
        return '<button type="button" data-k="' + esc(name) + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (cur === o[0]) + '"' + (locked ? ' disabled' : '') + '>' + esc(o[1]) + '</button>';
      }).join('') + '</div>';
    }
    function chrome(list, i) {
      var h = '<div class="l2-tabs" role="group" aria-label="Parts of the lab">' + TABS.map(function (t, k) { return '<button type="button" data-tab="' + k + '" aria-pressed="' + (k === tab) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
      h += '<div class="l2-tabs" role="group" aria-label="Items">' + list.map(function (x, k) { return '<button type="button" data-item="' + k + '" aria-pressed="' + (k === i) + '" class="' + (done[tab][k] ? 'done' : '') + '">' + esc(x.title) + '</button>'; }).join('') + '</div>';
      return h;
    }
    function acts(locked, last) {
      return '<div class="l2-act"><button type="button" class="l2-go" data-act="check"' + (locked ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset</button>' +
        (last ? '' : '<button type="button" data-act="next">Next →</button>') + '</div><div id="l2-fb" aria-live="polite"></div>';
    }

    function render() {
      var list = LISTS[tab], i = idx[tab], x = list[i], a = ans[tab][i] || {}, locked = !!done[tab][i], h = chrome(list, i);
      if (tab === 0) {
        h += '<p class="l2-part">Part 1 · Review the run</p><p>Synthetic quantitative assay, control values in log10 units. Two control levels; the large dot is today\'s run. Decide whether to accept the run and name the rule that decides it. The rules are the lesson\'s own convention (see the chart step).</p>';
        h += LEVELS.map(function (l, li) { return '<p class="l2-lvl">' + esc(l.name) + ': mean ' + l.mean.toFixed(2) + ', SD ' + l.sd.toFixed(2) + '</p>' + chartSvg(x.z[li], li); }).join('');
        h += '<details class="l2-det"><summary>Show the values as a table</summary>' + tableFor(x) + '</details>';
        h += '<p class="l2-q">Your decision</p>' + seg('decision', [['Accept', 'Accept the run'], ['Reject', 'Reject the run']], a.decision, locked);
        h += '<p class="l2-q">The rule that decides it</p>' + seg('rule', RULE_OPTS, a.rule, locked);
      } else if (tab === 1) {
        h += '<p class="l2-part">Part 2 · Release or hold a sequencing run</p><p>The limits below are this fictional laboratory\'s, set in its own validation. They are not published thresholds. Decide whether to release the run for review or hold it.</p>';
        h += '<table class="l2-tbl"><thead><tr><th>Metric</th><th>Limit</th><th>' + esc(x.title) + '</th></tr></thead><tbody>' + METRICS.map(function (m) {
          var lim = m.hi === Infinity ? 'at least ' + m.lo : m.lo === 0 ? 'at most ' + m.hi : m.lo + ' to ' + m.hi;
          return '<tr><td>' + esc(m.label) + '</td><td>' + esc(lim) + esc(m.unit ? ' ' + m.unit : '') + '</td><td>' + esc(x.v[m.id]) + esc(m.unit ? ' ' + m.unit : '') + '</td></tr>';
        }).join('') + '</tbody></table>';
        h += '<p class="l2-q">Your decision</p>' + seg('decision', [['Release', 'Release'], ['Hold', 'Hold']], a.decision, locked);
      } else {
        h += '<p class="l2-part">Part 3 · Name the most likely source</p><div class="l2-card"><h4>' + esc(x.head) + '</h4><ul>' + x.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>';
        h += '<p class="l2-q">Most likely source</p>' + seg('source', Object.keys(SOURCES).map(function (k) { return [k, SOURCES[k]]; }), a.source, locked);
      }
      h += acts(locked, i === list.length - 1);
      root.innerHTML = h;
      if (locked) feedback();
    }

    function feedback() {
      var list = LISTS[tab], i = idx[tab], x = list[i], a = ans[tab][i] || {}, h = '';
      if (tab === 0) {
        var ev = evaluate(x.z), pr = primaryRule(ev);
        var okD = a.decision === ev.decision, okR = a.rule === pr;
        h = '<p>Key: <b>' + esc(ev.decision) + '</b>; rule: <b>' + esc(pr === 'none' ? 'none fired' : pr === '1-2s' ? '1-2s warning only' : pr) + '</b>' + (RULE_TYPE[pr] ? ' (' + RULE_TYPE[pr] + ')' : '') + '. Your decision: <span class="' + (okD ? 'l2-ok' : 'l2-bad') + '">' + (okD ? 'matches' : 'does not match') + '</span>; your rule: <span class="' + (okR ? 'l2-ok' : 'l2-bad') + '">' + (okR ? 'matches' : 'does not match') + '</span>.</p>' +
          '<p>' + esc(x.why) + '</p><p>If the run is rejected, patient results from it are not reported until the control problem is resolved and the controls meet the laboratory\'s criteria (the CLIA control rule, see the controls step).</p>';
      } else if (tab === 1) {
        var key = runDecision(x), f = metricFailures(x), ok = a.decision === key;
        h = '<p>Key: <b>' + esc(key) + '</b>' + (f.length ? ' (out of limit: ' + f.map(function (id) { return METRICS.filter(function (m) { return m.id === id; })[0].label; }).map(esc).join('; ') + ')' : '') + '. Your decision: <span class="' + (ok ? 'l2-ok' : 'l2-bad') + '">' + (ok ? 'matches' : 'does not match') + '</span>.</p><p>' + esc(x.why) + '</p>';
      } else {
        var k2 = classifySource(x.ev), ok2 = a.source === k2;
        h = '<p>Key: <b>' + esc(SOURCES[k2]) + '</b>. Your answer: <span class="' + (ok2 ? 'l2-ok' : 'l2-bad') + '">' + (ok2 ? 'matches' : 'does not match') + '</span>' + (ok2 ? '' : ' (you chose: ' + esc(SOURCES[a.source] || 'nothing') + ')') + '.</p><p>' + esc(x.why) + '</p>';
      }
      var el = root.querySelector('#l2-fb');
      el.innerHTML = '<div class="l2-key"><h4>Key</h4>' + h + '<p class="l2-note">The rules and limits are the lesson\'s own conventions, written out in the lesson text. The key is one defensible answer, not a laboratory procedure.</p></div>';
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-tab')) { tab = +b.getAttribute('data-tab'); render(); return; }
      if (b.hasAttribute('data-item')) { idx[tab] = +b.getAttribute('data-item'); render(); return; }
      if (b.hasAttribute('data-k')) {
        var i = idx[tab]; ans[tab][i] = ans[tab][i] || {}; ans[tab][i][b.getAttribute('data-k')] = b.getAttribute('data-v');
        var k = b.getAttribute('data-k'), v = b.getAttribute('data-v'); render();
        var again = root.querySelector('[data-k="' + k + '"][data-v="' + v + '"]'); if (again) again.focus(); return;
      }
      var act = b.getAttribute('data-act'), i2 = idx[tab], a = ans[tab][i2] || {};
      if (act === 'check') {
        var need = tab === 0 ? a.decision && a.rule : tab === 1 ? a.decision : a.source;
        if (!need) { var fb = root.querySelector('#l2-fb'); fb.innerHTML = '<p class="l2-note">Make every choice above first, then check.</p>'; return; }
        done[tab][i2] = true; render(); var f = root.querySelector('#l2-fb'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'nearest' });
      } else if (act === 'reset') { ans[tab][i2] = {}; done[tab][i2] = false; render(); }
      else if (act === 'next') { idx[tab] = Math.min(LISTS[tab].length - 1, i2 + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { l2lab: function (host) { lab(host); } };
})();
