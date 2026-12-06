/* L1 widgets: validation calculator. Three bench tabs on synthetic data:
   (1) accuracy: PPA, NPA, OPA and PPV with exact, Wilson-score and simple intervals, and the sample size needed when everything is correct;
   (2) limit of detection: hit-rate table, logistic fit on ln(allele fraction), seeded resampling interval, Poisson and binomial-depth helpers;
   (3) precision: within-run and between-run summary of replicate allele fractions.
   Everything here is invented: fictional panel and sample names (SYN-...), counts and fractions. No patient data.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix l1-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  if (typeof document !== 'undefined' && document.head) {
    var style = document.createElement('style');
    style.textContent =
      '.l1-tab,.l1-tab-static{width:100%;border-collapse:collapse;font-size:14px;max-width:72ch}' +
      '.l1-tab th,.l1-tab td,.l1-tab-static th,.l1-tab-static td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
      '.l1-tab th,.l1-tab-static th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
      '.l1-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
      '.l1-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
      '.l1-tabs button,.l1-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
      '.l1-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
      '.l1-tabs button:focus-visible,.l1-act button:focus-visible,.l1-in:focus-visible,.l1-sel:focus-visible,.l1-ta:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
      '.l1-h{margin:0 0 4px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
      '.l1-task{margin:0 0 12px;font-size:15px}' +
      '.l1-row{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin:10px 0}' +
      '.l1-row label{display:flex;flex-direction:column;font-size:13px;color:var(--muted);gap:4px}' +
      '.l1-in,.l1-sel{min-height:44px;padding:0 10px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:15px var(--font-body);width:9.5em;max-width:100%}' +
      '.l1-sel{width:auto;min-width:12em}' +
      '.l1-ta{min-height:96px;padding:8px 10px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:14px var(--font-mono,monospace);width:100%;max-width:34em;box-sizing:border-box}' +
      '.l1-grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin:12px 0}' +
      '.l1-grid div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px}' +
      '.l1-grid span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
      '.l1-grid b{display:block;font:600 20px var(--font-display);margin-top:2px}' +
      '.l1-grid small{display:block;color:var(--muted);font-size:13px;margin-top:2px}' +
      '.l1-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
      '.l1-note{font-size:13px;color:var(--muted);margin:8px 0 0}' +
      '.l1-box{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
      '.l1-ok{color:var(--good);font-weight:600}.l1-bad{color:var(--warn);font-weight:600}' +
      '.l1-scroll{overflow-x:auto}';
    document.head.appendChild(style);
  }

  /* ---------- statistics (pure functions, also exposed for testing) ---------- */
  var Z95 = 1.959963984540054;

  function lgamma(x) {
    var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5, s = 1.000000000190015, j;
    t -= (x + 0.5) * Math.log(t);
    for (j = 0; j < 6; j++) { y += 1; s += c[j] / y; }
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function betacf(x, a, b) {
    var qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap, m, aa, del, h;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    d = 1 / d; h = d;
    for (m = 1; m <= 300; m++) {
      var m2 = 2 * m;
      aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30;
      c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30;
      c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d; del = d * c; h *= del;
      if (Math.abs(del - 1) < 3e-14) break;
    }
    return h;
  }
  /* regularized incomplete beta I_x(a, b) */
  function betaI(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(x, a, b) / a : 1 - bt * betacf(1 - x, b, a) / b;
  }
  /* quantile of Beta(a, b) by bisection */
  function betaInv(q, a, b) {
    var lo = 0, hi = 1, mid, i;
    for (i = 0; i < 200; i++) { mid = (lo + hi) / 2; if (betaI(mid, a, b) < q) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  /* exact (Clopper-Pearson) two-sided interval at confidence 1 - alpha */
  function exactCI(k, n, alpha) {
    if (n <= 0) return null;
    alpha = alpha == null ? 0.05 : alpha;
    return {
      lo: k === 0 ? 0 : betaInv(alpha / 2, k, n - k + 1),
      hi: k === n ? 1 : betaInv(1 - alpha / 2, k + 1, n - k)
    };
  }
  /* exact one-sided lower bound at confidence 1 - alpha */
  function exactLower(k, n, alpha) {
    if (n <= 0) return null;
    alpha = alpha == null ? 0.05 : alpha;
    return k === 0 ? 0 : betaInv(alpha, k, n - k + 1);
  }
  function wilsonCI(k, n, z) {
    if (n <= 0) return null;
    z = z || Z95;
    var p = k / n, z2 = z * z, den = 1 + z2 / n, ctr = (p + z2 / (2 * n)) / den, half = z * Math.sqrt(p * (1 - p) / n + z2 / (4 * n * n)) / den;
    return { lo: Math.max(0, ctr - half), hi: Math.min(1, ctr + half) };
  }
  /* simple (Wald) interval, shown only for contrast */
  function waldCI(k, n, z) {
    if (n <= 0) return null;
    z = z || Z95;
    var p = k / n, half = z * Math.sqrt(p * (1 - p) / n);
    return { lo: Math.max(0, p - half), hi: Math.min(1, p + half), raw: [p - half, p + half] };
  }
  /* samples needed if every result is correct: n = ln(1 - confidence) / ln(reliability), rounded up */
  function samplesAllCorrect(confidence, reliability) {
    if (!(confidence > 0 && confidence < 1 && reliability > 0 && reliability < 1)) return null;
    return Math.ceil(Math.log(1 - confidence) / Math.log(reliability) - 1e-9);
  }
  /* P(X >= t) for X ~ Binomial(n, p) by summing the lower tail in log space */
  function binomAtLeast(t, n, p) {
    if (t <= 0) return 1;
    if (t > n) return 0;
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    var i, lt = 0, lc = n * Math.log(1 - p), terms = [];
    for (i = 0; i < t; i++) { terms.push(lc); lc += Math.log((n - i) / (i + 1)) + Math.log(p / (1 - p)); }
    var mx = Math.max.apply(null, terms), s = 0;
    for (i = 0; i < terms.length; i++) s += Math.exp(terms[i] - mx);
    lt = Math.exp(mx) * s;
    return Math.max(0, 1 - lt);
  }
  function poissonDetect(lambda) { return 1 - Math.exp(-lambda); }

  /* logistic fit of detected counts on ln(level) by iteratively reweighted least squares */
  function logisticFit(rows) {
    var pts = rows.filter(function (r) { return r.level > 0 && r.n > 0; }).map(function (r) { return { x: Math.log(r.level), n: r.n, k: r.k }; });
    if (pts.length < 2) return { ok: false, why: 'need at least two levels with replicates' };
    var mixed = pts.some(function (p) { return p.k > 0 && p.k < p.n; });
    var anyHit = pts.some(function (p) { return p.k > 0; }), anyMiss = pts.some(function (p) { return p.k < p.n; });
    if (!anyHit || !anyMiss) return { ok: false, why: 'every level gave the same result, so no transition can be fitted' };
    if (!mixed) return { ok: false, why: 'the data separate completely (no level is partly detected), so the curve slope is not determined; report the bracketing levels instead' };
    var xm = pts.reduce(function (s, p) { return s + p.x; }, 0) / pts.length, b0 = 0, b1 = 1, it, ok = false;
    for (it = 0; it < 200; it++) {
      var g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0;
      pts.forEach(function (p) {
        var z = b0 + b1 * (p.x - xm), pr = 1 / (1 + Math.exp(-z)), w = p.n * pr * (1 - pr);
        g0 += p.k - p.n * pr; g1 += (p.k - p.n * pr) * (p.x - xm);
        h00 += w; h01 += w * (p.x - xm); h11 += w * (p.x - xm) * (p.x - xm);
      });
      var det = h00 * h11 - h01 * h01;
      if (!isFinite(det) || Math.abs(det) < 1e-14) break;
      var d0 = (h11 * g0 - h01 * g1) / det, d1 = (-h01 * g0 + h00 * g1) / det, step = 1;
      if (Math.abs(d0) > 5) step = 5 / Math.abs(d0);
      if (Math.abs(d1) > 5) step = Math.min(step, 5 / Math.abs(d1));
      b0 += step * d0; b1 += step * d1;
      if (Math.abs(d0) + Math.abs(d1) < 1e-10) { ok = true; break; }
    }
    if (!ok || !(b1 > 0) || Math.abs(b1) > 60) return { ok: false, why: 'the fit did not settle on a rising curve; check the counts' };
    var lod = Math.exp(xm + (Math.log(0.95 / 0.05) - b0) / b1);
    return { ok: true, b0: b0, b1: b1, xm: xm, lod: lod, prob: function (level) { return 1 / (1 + Math.exp(-(b0 + b1 * (Math.log(level) - xm)))); } };
  }
  /* small seeded generator so the same data always give the same resampling interval */
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function binomDraw(n, p, rnd) { var k = 0, i; for (i = 0; i < n; i++) if (rnd() < p) k++; return k; }
  function lodInterval(rows, fit, reps) {
    reps = reps || 400;
    var rnd = mulberry32(20260101), vals = [], i;
    for (i = 0; i < reps; i++) {
      var sim = rows.map(function (r) { return { level: r.level, n: r.n, k: binomDraw(r.n, fit.prob(r.level), rnd) }; });
      var f = logisticFit(sim);
      if (f.ok && isFinite(f.lod)) vals.push(f.lod);
    }
    if (vals.length < reps * 0.5) return null;
    vals.sort(function (a, b) { return a - b; });
    return { lo: vals[Math.floor(vals.length * 0.025)], hi: vals[Math.min(vals.length - 1, Math.ceil(vals.length * 0.975) - 1)], used: vals.length, of: reps };
  }

  function summarize(xs) {
    var n = xs.length, m = xs.reduce(function (s, v) { return s + v; }, 0) / n;
    var ss = xs.reduce(function (s, v) { return s + (v - m) * (v - m); }, 0);
    return { n: n, mean: m, sd: n > 1 ? Math.sqrt(ss / (n - 1)) : null, ss: ss };
  }
  /* runs: array of arrays of replicate values */
  function precision(runs) {
    var all = [], ssw = 0, dfw = 0;
    runs.forEach(function (r) { var s = summarize(r); all = all.concat(r); if (r.length > 1) { ssw += s.ss; dfw += r.length - 1; } });
    var t = summarize(all);
    var within = dfw > 0 ? Math.sqrt(ssw / dfw) : null;
    return { n: t.n, runs: runs.length, mean: t.mean, within: within, total: t.sd, cvWithin: within != null && t.mean ? 100 * within / t.mean : null, cvTotal: t.sd != null && t.mean ? 100 * t.sd / t.mean : null };
  }
  function parseRuns(text) {
    var lines = String(text).split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean), runs = [], bad = null;
    lines.forEach(function (l, i) {
      var vals = l.split(/[,\s;]+/).filter(Boolean).map(Number);
      if (!vals.length || vals.some(function (v) { return !isFinite(v) || v < 0; })) { if (bad === null) bad = i + 1; } else runs.push(vals);
    });
    return { runs: runs, bad: bad };
  }

  var pct = function (x, d) { return (100 * x).toFixed(d == null ? 1 : d) + '%'; };
  var fixed = function (x, d) { return isFinite(x) ? x.toFixed(d == null ? 2 : d) : 'n/a'; };
  var num = function (el, dflt) { var v = Number(el && el.value); return isFinite(v) ? v : dflt; };
  var int0 = function (el) { var v = Math.floor(num(el, 0)); return v < 0 ? 0 : v; };

  /* ---------- synthetic scenarios ---------- */
  var ACC = [
    { id: 'snv', label: 'Panel SYN-A, single-nucleotide variants', note: 'Many variants: the interval is narrow, but one miss and two false calls still show in the agreement figures.', a: 118, b: 2, c: 1, d: 249898 },
    { id: 'indel', label: 'Panel SYN-A, small insertions and deletions', note: 'Fewer variants, so a wider interval for the same style of result. Performance usually differs by variant type, so it is stated for each type.', a: 41, b: 3, c: 4, d: 249897 },
    { id: 'big', label: 'Panel SYN-A, exon-level deletions (few samples)', note: 'Twelve of twelve is 100% agreement, but with so few samples the lower limit is far from 100%.', a: 12, b: 0, c: 0, d: 400 },
    { id: 'n59', label: 'Fifty-nine of fifty-nine correct', note: 'Every known variant detected in 59 samples. Look at the exact one-sided lower bound.', a: 59, b: 0, c: 0, d: 59 },
    { id: 'custom', label: 'Your own counts', note: 'Type any counts. Detected positives (a), false calls (b), missed positives (c), correct negatives (d).', a: 50, b: 0, c: 0, d: 50 }
  ];
  var LOD = [
    { id: 'wide', label: 'Dilution series SYN-D1 (wide range, 20 replicates per level)', note: 'Detected counts fall off between 5% and 0.6%; only the 2.5% and 1.25% levels are in the transition, so few levels inform the fit.', rows: [[10, 20, 20], [5, 20, 20], [2.5, 20, 18], [1.25, 20, 11], [0.6, 20, 3]] },
    { id: 'narrow', label: 'Dilution series SYN-D2 (narrowed around the transition)', note: 'A second experiment narrowed to the region of interest, as a two-step approach would do.', rows: [[4, 20, 20], [3, 20, 19], [2.5, 20, 17], [2, 20, 14], [1.5, 20, 9]] },
    { id: 'twenty', label: 'Series SYN-D3 (20 of 20 at the lowest tested level)', note: 'All 20 detected at every level. Is the limit known? See the lower bound column.', rows: [[5, 20, 20], [2.5, 20, 20], [1.25, 20, 20]] },
    { id: 'blank', label: 'Your own table', note: 'Edit the levels, replicates and detected counts.', rows: [[8, 20, 20], [4, 20, 18], [2, 20, 12], [1, 20, 4]] }
  ];
  var PREC = [
    { id: 's1', label: 'Sample SYN-S1 (about 10% allele fraction)', note: 'Three runs, three replicates each, in percent allele fraction.', text: '9.6, 10.0, 9.8\n10.7, 10.4, 10.9\n10.0, 9.8, 10.2' },
    { id: 's2', label: 'Sample SYN-S2 (about 5%)', note: 'Same design at a lower fraction: the spread relative to the mean grows.', text: '4.6, 5.3, 5.0\n5.9, 5.5, 6.0\n4.1, 4.5, 4.3' },
    { id: 's3', label: 'Sample SYN-S3 (run 2 shifted)', note: 'Replicates agree within a run, but run 2 sits higher. Repeatability looks fine; intermediate precision does not.', text: '5.0, 5.1, 4.9\n6.4, 6.6, 6.5\n5.0, 4.8, 5.2' },
    { id: 'custom', label: 'Your own replicates', note: 'One run per line, replicates separated by commas.', text: '2.4, 2.9, 2.6\n3.1, 2.7, 3.3\n2.0, 2.4, 2.2' }
  ];

  /* ---------- the widget ---------- */
  function lab(host) {
    host.innerHTML = '<div class="l1-lab" id="l1-root"></div>';
    var root = host.querySelector('#l1-root'), tab = 'acc';

    function shell(inner) {
      return '<div class="l1-tabs" role="group" aria-label="Bench tabs">' +
        [['acc', 'Accuracy'], ['lod', 'Limit of detection'], ['prec', 'Precision']].map(function (t) { return '<button type="button" data-tab="' + t[0] + '" aria-pressed="' + (t[0] === tab) + '">' + t[1] + '</button>'; }).join('') + '</div>' + inner;
    }
    function opts(list) { return list.map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + '</option>'; }).join(''); }

    /* --- accuracy --- */
    function accTab() {
      root.innerHTML = shell(
        '<p class="l1-h">Accuracy against a comparator</p><p class="l1-task">Pick a synthetic result set. The comparator is treated as the known truth for the exercise. Read the intervals before the percentages.</p>' +
        '<div class="l1-row"><label>Result set<select class="l1-sel" id="a-sel">' + opts(ACC) + '</select></label></div>' +
        '<div class="l1-row"><label>a: detected positives<input class="l1-in" id="a-a" type="number" min="0" step="1"></label><label>b: false calls<input class="l1-in" id="a-b" type="number" min="0" step="1"></label><label>c: missed positives<input class="l1-in" id="a-c" type="number" min="0" step="1"></label><label>d: correct negatives<input class="l1-in" id="a-d" type="number" min="0" step="1"></label></div>' +
        '<p class="l1-note" id="a-note"></p><div id="a-out" aria-live="polite"></div>' +
        '<h3 class="l1-h" style="margin-top:18px">How many samples if every result is right?</h3>' +
        '<div class="l1-row"><label>Confidence<input class="l1-in" id="n-c" type="number" min="0.5" max="0.999" step="0.01" value="0.95"></label><label>Reliability to show<input class="l1-in" id="n-r" type="number" min="0.5" max="0.999" step="0.01" value="0.95"></label></div><div id="n-out" aria-live="polite"></div>');
      var sel = root.querySelector('#a-sel');
      function load() {
        var s = ACC.filter(function (x) { return x.id === sel.value; })[0];
        ['a', 'b', 'c', 'd'].forEach(function (k) { root.querySelector('#a-' + k).value = s[k]; });
        root.querySelector('#a-note').textContent = s.note;
        calc();
      }
      function row(name, k, n, claim) {
        if (n <= 0) return '<tr><td>' + name + '</td><td>0/0</td><td colspan="4">no denominator</td></tr>';
        var e = exactCI(k, n), w = wilsonCI(k, n), wd = waldCI(k, n);
        var wdTxt = pct(wd.lo) + ' to ' + pct(wd.hi) + (k === n || k === 0 ? ' (zero width)' : '');
        return '<tr><td>' + name + '</td><td>' + k + '/' + n + ' = ' + pct(k / n, 2) + '</td><td>' + pct(e.lo, 2) + ' to ' + pct(e.hi, 2) + '</td><td>' + pct(w.lo, 2) + ' to ' + pct(w.hi, 2) + '</td><td>' + wdTxt + '</td></tr>';
      }
      function calc() {
        var a = int0(root.querySelector('#a-a')), b = int0(root.querySelector('#a-b')), c = int0(root.querySelector('#a-c')), d = int0(root.querySelector('#a-d')), N = a + b + c + d;
        var h = '<div class="l1-scroll"><table class="l1-tab"><thead><tr><th>Measure</th><th>Result</th><th>Exact 95% (Clopper-Pearson)</th><th>Wilson score 95%</th><th>Simple (Wald) 95%</th></tr></thead><tbody>' +
          row('PPA = a/(a+c)', a, a + c) + row('NPA = d/(b+d)', d, b + d) + row('OPA = (a+d)/N', a + d, N) + row('PPV = a/(a+b)', a, a + b) + '</tbody></table></div>';
        var lowA = a + c > 0 ? exactLower(a, a + c) : null;
        h += '<div class="l1-grid"><div><span>Exact one-sided 95% lower bound for PPA</span><b>' + (lowA == null ? 'n/a' : pct(lowA, 1)) + '</b><small>' + (lowA == null ? '' : (a === a + c ? 'Everything detected, yet the lower bound is below 100%. With all correct this equals 0.05^(1/n); 3/n is the rule-of-three approximation.' : 'Misses present: the rule of three no longer applies; use the exact interval.')) + '</small></div>' +
          (a + c > 0 && a === a + c ? '<div><span>Rule of three, 1 - 3/n</span><b>' + pct(1 - 3 / (a + c), 1) + '</b><small>Approximation to the one-sided bound; the lesson text says when it is valid.</small></div>' : '') + '</div>';
        h += '<div class="l1-box"><p><b>What to notice.</b> A claim such as "PPA of at least 95%" is supported only when the lower limit clears 95%, not when the point estimate does. The simple interval collapses to zero width when every call is correct; the exact and Wilson intervals do not. Agreement figures also depend on how many negatives were tested, which is why PPV and PPA are reported by variant type, and why a figure without its numerator and denominator says little.</p></div>';
        root.querySelector('#a-out').innerHTML = h;
      }
      function nCalc() {
        var cf = num(root.querySelector('#n-c'), 0.95), r = num(root.querySelector('#n-r'), 0.95), n = samplesAllCorrect(cf, r);
        var out = n == null ? '<p class="l1-bad">Enter confidence and reliability between 0 and 1.</p>' :
          '<div class="l1-grid"><div><span>Samples, all correct</span><b>' + n + '</b><small>n = ln(1 - confidence) / ln(reliability), rounded up. Assumes independent, representative samples.</small></div><div><span>Chance of all ' + n + ' correct if true reliability is ' + pct(Math.max(0, r - 0.05), 0) + '</span><b>' + pct(Math.pow(Math.max(0, r - 0.05), n), 1) + '</b><small>Why a run of correct results is weaker evidence than it looks.</small></div></div>';
        root.querySelector('#n-out').innerHTML = out;
      }
      sel.addEventListener('change', load);
      ['a', 'b', 'c', 'd'].forEach(function (k) { root.querySelector('#a-' + k).addEventListener('input', calc); });
      root.querySelector('#n-c').addEventListener('input', nCalc); root.querySelector('#n-r').addEventListener('input', nCalc);
      sel.value = 'snv'; load(); nCalc();
    }

    /* --- limit of detection --- */
    function lodTab() {
      root.innerHTML = shell(
        '<p class="l1-h">Limit of detection from hit rates</p><p class="l1-task">Choose a dilution series, or edit the table. The lab fits a rising curve to the detected fractions and reports the allele fraction at which the fitted hit rate reaches 95%. Then compare it with what the raw counts can show.</p>' +
        '<div class="l1-row"><label>Series<select class="l1-sel" id="l-sel">' + opts(LOD) + '</select></label></div><p class="l1-note" id="l-note"></p>' +
        '<div class="l1-scroll"><table class="l1-tab"><thead><tr><th>Allele fraction (%)</th><th>Replicates</th><th>Detected</th><th>Observed hit rate</th><th>Exact one-sided 95% lower bound</th></tr></thead><tbody id="l-body"></tbody></table></div>' +
        '<div id="l-out" aria-live="polite"></div>' +
        '<h3 class="l1-h" style="margin-top:18px">Sampling-only helpers</h3>' +
        '<div class="l1-row"><label>Mean molecules per reaction<input class="l1-in" id="p-l" type="number" min="0" step="0.1" value="3"></label><label>Depth (reads)<input class="l1-in" id="b-d" type="number" min="1" step="1" value="250"></label><label>Allele fraction (%)<input class="l1-in" id="b-p" type="number" min="0" max="100" step="0.1" value="5"></label><label>Variant reads needed to call<input class="l1-in" id="b-t" type="number" min="1" step="1" value="5"></label></div><div id="h-out" aria-live="polite"></div>');
      var sel = root.querySelector('#l-sel'), body = root.querySelector('#l-body');
      function load() {
        var s = LOD.filter(function (x) { return x.id === sel.value; })[0];
        root.querySelector('#l-note').textContent = s.note;
        body.innerHTML = s.rows.map(function (r, i) {
          return '<tr><td><input class="l1-in" data-r="' + i + '" data-f="level" type="number" min="0" step="0.05" value="' + r[0] + '" aria-label="Allele fraction, row ' + (i + 1) + '"></td><td><input class="l1-in" data-r="' + i + '" data-f="n" type="number" min="1" step="1" value="' + r[1] + '" aria-label="Replicates, row ' + (i + 1) + '"></td><td><input class="l1-in" data-r="' + i + '" data-f="k" type="number" min="0" step="1" value="' + r[2] + '" aria-label="Detected, row ' + (i + 1) + '"></td><td data-o="rate"></td><td data-o="lb"></td></tr>';
        }).join('');
        calc();
      }
      function readRows() {
        var rows = [];
        body.querySelectorAll('tr').forEach(function (tr) {
          var g = function (f) { return Number(tr.querySelector('[data-f="' + f + '"]').value); };
          var n = Math.max(0, Math.floor(g('n'))), k = Math.max(0, Math.floor(g('k')));
          rows.push({ level: g('level'), n: n, k: Math.min(k, n), tr: tr, kRaw: k });
        });
        return rows;
      }
      function calc() {
        var rows = readRows(), warn = '';
        rows.forEach(function (r) {
          var ok = r.n > 0 && isFinite(r.level) && r.level > 0;
          r.tr.querySelector('[data-o="rate"]').textContent = ok ? r.k + '/' + r.n + ' = ' + pct(r.k / r.n, 0) : 'n/a';
          r.tr.querySelector('[data-o="lb"]').textContent = ok ? pct(exactLower(r.k, r.n), 1) : 'n/a';
          if (r.kRaw > r.n) warn = '<p class="l1-bad">A detected count is larger than the replicates in a row; it was capped at the replicate count.</p>';
        });
        var valid = rows.filter(function (r) { return r.n > 0 && isFinite(r.level) && r.level > 0; }).sort(function (a, b) { return b.level - a.level; });
        var h = warn, fit = logisticFit(valid);
        var firstOk = valid.filter(function (r) { return r.k / r.n >= 0.95; });
        var lowestOk = firstOk.length ? firstOk[firstOk.length - 1] : null;
        h += '<div class="l1-grid"><div><span>Lowest tested level with observed hit rate 95% or more</span><b>' + (lowestOk ? lowestOk.level + '%' : 'none') + '</b><small>Rough bracket from the raw counts. It is not the same as showing the true hit rate is 95%.</small></div>';
        if (fit.ok) {
          var ci = lodInterval(valid, fit);
          h += '<div><span>Fitted limit of detection (95% hit rate)</span><b>' + fixed(fit.lod, 2) + '%</b><small>' + (ci ? 'Seeded resampling interval ' + fixed(ci.lo, 2) + '% to ' + fixed(ci.hi, 2) + '% (' + ci.used + ' of ' + ci.of + ' resamples fitted). Interval widens with fewer replicates.' : 'Resampling interval not available for these data.') + '</small></div>';
          if (valid.every(function (r) { return r.level >= fit.lod; })) h += '<div><span>Note</span><b>Extrapolated</b><small>The fitted limit lies below every tested level; the series did not reach it.</small></div>';
        } else {
          h += '<div><span>Fitted limit of detection</span><b>Not fitted</b><small>' + esc(fit.why) + '</small></div>';
        }
        h += '</div>';
        var perfect = valid.filter(function (r) { return r.k === r.n; });
        if (perfect.length) {
          var low = perfect.reduce(function (m, r) { return r.level < m.level ? r : m; });
          h += '<div class="l1-box"><p><b>What to notice.</b> At ' + low.level + '% all ' + low.n + ' replicates were detected, yet the exact one-sided lower bound for the true hit rate is ' + pct(exactLower(low.n, low.n), 1) + '. Twenty of twenty cannot show that the hit rate is 95% or more; about 59 of 59 are needed.</p></div>';
        }
        root.querySelector('#l-out').innerHTML = h;
        helpers();
      }
      function helpers() {
        var lam = num(root.querySelector('#p-l'), 3), D = Math.floor(num(root.querySelector('#b-d'), 250)), p = num(root.querySelector('#b-p'), 5) / 100, t = Math.floor(num(root.querySelector('#b-t'), 5));
        var bad = D < 1 || p < 0 || p > 1 || t < 1 || lam < 0;
        var h = bad ? '<p class="l1-bad">Check the helper inputs.</p>' :
          '<div class="l1-grid"><div><span>Poisson: chance a reaction holds at least one molecule</span><b>' + pct(poissonDetect(lam), 2) + '</b><small>1 - e^(-mean). At a mean of 3 this is about 95%. Counts sampling only.</small></div>' +
          '<div><span>Binomial: chance of at least ' + t + ' variant reads of ' + D + '</span><b>' + pct(binomAtLeast(t, D, p), 3) + '</b><small>Counts read sampling only; it leaves out platform and chemistry errors.</small></div>' +
          '<div><span>Expected variant reads</span><b>' + fixed(D * p, 1) + '</b><small>depth x fraction</small></div></div>';
        root.querySelector('#h-out').innerHTML = h;
      }
      sel.addEventListener('change', load);
      body.addEventListener('input', calc);
      ['#p-l', '#b-d', '#b-p', '#b-t'].forEach(function (q) { root.querySelector(q).addEventListener('input', helpers); });
      sel.value = 'wide'; load();
    }

    /* --- precision --- */
    function precTab() {
      root.innerHTML = shell(
        '<p class="l1-h">Repeatability and intermediate precision</p><p class="l1-task">Each line is one run; the numbers on a line are replicates of the same sample in that run. The lab summarises the spread within runs and across all results.</p>' +
        '<div class="l1-row"><label>Sample<select class="l1-sel" id="r-sel">' + opts(PREC) + '</select></label><label>Acceptance limit for CV (%) (placeholder)<input class="l1-in" id="r-lim" type="number" min="0" step="1" value="20"></label><label>Depth for sampling-only check<input class="l1-in" id="r-dep" type="number" min="1" step="1" value="250"></label></div>' +
        '<p class="l1-note" id="r-note"></p><label class="l1-h" for="r-ta">Allele fractions (%)</label><textarea class="l1-ta" id="r-ta" spellcheck="false"></textarea><div id="r-out" aria-live="polite"></div>');
      var sel = root.querySelector('#r-sel'), ta = root.querySelector('#r-ta');
      function load() {
        var s = PREC.filter(function (x) { return x.id === sel.value; })[0];
        ta.value = s.text; root.querySelector('#r-note').textContent = s.note; calc();
      }
      function calc() {
        var pr = parseRuns(ta.value), lim = num(root.querySelector('#r-lim'), 20), dep = Math.max(1, Math.floor(num(root.querySelector('#r-dep'), 250)));
        if (pr.bad !== null) { root.querySelector('#r-out').innerHTML = '<p class="l1-bad">Line ' + pr.bad + ' has a value that is not a non-negative number.</p>'; return; }
        if (!pr.runs.length) { root.querySelector('#r-out').innerHTML = '<p class="l1-bad">Enter at least one run.</p>'; return; }
        var P = precision(pr.runs), runMeans = pr.runs.map(function (r) { return summarize(r).mean; });
        var spread = Math.max.apply(null, runMeans) - Math.min.apply(null, runMeans);
        var samp = Math.sqrt((P.mean / 100) * (1 - P.mean / 100) / dep) * 100, sampCv = P.mean ? 100 * samp / P.mean : null;
        var h = '<div class="l1-grid"><div><span>Mean</span><b>' + fixed(P.mean, 2) + '%</b><small>' + P.n + ' results in ' + P.runs + ' runs</small></div>' +
          '<div><span>Repeatability (within-run SD, CV)</span><b>' + (P.within == null ? 'n/a' : fixed(P.within, 2) + ' (' + fixed(P.cvWithin, 1) + '%)') + '</b><small>Pooled over runs</small></div>' +
          '<div><span>Intermediate precision (SD of all results, CV)</span><b>' + (P.total == null ? 'n/a' : fixed(P.total, 2) + ' (' + fixed(P.cvTotal, 1) + '%)') + '</b><small>Includes run-to-run shifts. The lesson\'s simple summary, not a full variance-components analysis.</small></div>' +
          '<div><span>Range of run means</span><b>' + fixed(spread, 2) + ' points</b><small>Largest run mean minus smallest</small></div>' +
          '<div><span>Binomial sampling alone at depth ' + dep + '</span><b>' + fixed(samp, 2) + ' (' + (sampCv == null ? 'n/a' : fixed(sampCv, 1) + '%') + ')</b><small>sqrt(p(1-p)/depth). A floor; real assays add more.</small></div></div>';
        if (P.cvTotal != null) {
          var okW = P.cvWithin != null && P.cvWithin <= lim, okT = P.cvTotal <= lim;
          h += '<div class="l1-box"><p>Against the placeholder limit of ' + lim + '%: repeatability <span class="' + (okW ? 'l1-ok' : 'l1-bad') + '">' + (P.cvWithin == null ? 'not estimable' : (okW ? 'within' : 'outside')) + '</span>, intermediate precision <span class="' + (okT ? 'l1-ok' : 'l1-bad') + '">' + (okT ? 'within' : 'outside') + '</span>. The limit is not from any source; a laboratory sets its own acceptance criteria before collecting validation data. With few replicates these SDs are themselves uncertain.</p></div>';
        }
        root.querySelector('#r-out').innerHTML = h;
      }
      sel.addEventListener('change', load); ta.addEventListener('input', calc);
      root.querySelector('#r-lim').addEventListener('input', calc); root.querySelector('#r-dep').addEventListener('input', calc);
      sel.value = 's1'; load();
    }

    function show() { if (tab === 'acc') accTab(); else if (tab === 'lod') lodTab(); else precTab(); }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-tab]'); if (!b) return;
      tab = b.getAttribute('data-tab'); show();
      var again = root.querySelector('button[data-tab="' + tab + '"]'); if (again) again.focus();
    });
    show();
  }

  if (typeof window !== 'undefined') {
    window.LESSON_WIDGETS = { l1lab: function (host) { lab(host); } };
    window.L1_TEST = { exactCI: exactCI, exactLower: exactLower, wilsonCI: wilsonCI, waldCI: waldCI, samplesAllCorrect: samplesAllCorrect, binomAtLeast: binomAtLeast, poissonDetect: poissonDetect, logisticFit: logisticFit, lodInterval: lodInterval, precision: precision, parseRuns: parseRuns, LOD: LOD, ACC: ACC, PREC: PREC };
  }
})();
