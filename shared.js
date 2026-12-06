/* Shared content and behaviour for the three design-direction prototypes.
   Demo data only: no patient information and no real trainee records.
   Working title; authorship wording is still an open decision (decision 9). */
(function (global) {
  'use strict';

  var MODULES = 'F1|Genome structure and function;F2|Types and mechanisms of alteration;F3|Naming genes, variants and karyotypes;F4|Inheritance and risk;F5|Cancer genetics;F6|Choosing the test;M1|Specimens and pre-analytics;M2|Nucleic acid extraction and quality control;M3|PCR fundamentals;M4|Real-time PCR;M5|Digital PCR;M6|Fragment analysis;M7|Sanger sequencing and pyrosequencing;M8|Dosage and scanning methods;M9|Methylation analysis;M10|NGS chemistry and library preparation;M11|NGS assay designs;M12|Chromosome analysis;M13|FISH;M14|Chromosomal microarray;M15|Optical genome mapping;M16|Other and emerging platforms;D1|From reads to variants;D2|Beyond small variants;D3|Looking at the evidence;D4|Annotation and databases;D5|Germline variant classification;D6|Somatic variant classification;D7|Copy-number and structural variant interpretation;D8|Reporting;S1|Principles of tumor testing;S2|Lung;S3|Colorectal and gastrointestinal;S4|Breast and gynecologic;S5|Central nervous system;S6|Thyroid and endocrine;S7|Melanoma and skin;S8|Genitourinary;S9|Sarcoma and pediatric tumors;S10|Liquid biopsy and resistance;H1|Principles of hematologic testing;H2|CML and myeloproliferative neoplasms;H3|Acute myeloid leukemia;H4|MDS, clonal hematopoiesis and germline predisposition;H5|Acute lymphoblastic leukemia;H6|Mature B-cell neoplasms;H7|T-cell and histiocytic neoplasms;H8|Plasma cell neoplasms;H9|Transplant monitoring;G1|Principles of germline testing;G2|Prenatal and reproductive testing;G3|Developmental disorders and microdeletion syndromes;G4|Repeat expansion disorders;G5|Common single-gene disorders;G6|Imprinting and uniparental disomy;G7|Mitochondrial disease;G8|Hereditary cancer syndromes;G9|Cardiac, neuromuscular, connective tissue and other organ-system disorders;G10|Metabolic disease and newborn screening;X1|Pharmacogenomics;X2|Identity testing;X3|Histocompatibility overview;X4|Molecular infectious disease;X5|Gene therapy and gene editing;L1|Validation and verification;L2|Quality management;L3|Regulation and accreditation;L4|Ethics and law;L5|Coding, reimbursement and test stewardship;L6|Laboratory informatics;L7|Developing a new test;K1|Virtual sign-out: solid tumor;K2|Virtual sign-out: hematologic;K3|Virtual sign-out: constitutional and cytogenomics;K4|Molecular tumor board;K5|Track examination'
    .split(';').map(function (s) { var p = s.split('|'); return { id: p[0], title: p[1] }; });

  var GROUPS = [
    { k: 'F', name: 'Foundations', svc: 'core', done: 5, of: 6 },
    { k: 'M', name: 'Methods', svc: 'core', done: 7, of: 16 },
    { k: 'D', name: 'Data to decision', svc: 'core', done: 2, of: 8 },
    { k: 'S', name: 'Solid tumor', svc: 'solid', done: 1, of: 10 },
    { k: 'H', name: 'Hematologic', svc: 'heme', done: 1, of: 9 },
    { k: 'G', name: 'Constitutional', svc: 'const', done: 0, of: 10 },
    { k: 'X', name: 'Other applications', svc: 'core', done: 0, of: 5 },
    { k: 'L', name: 'Laboratory practice', svc: 'core', done: 2, of: 7 },
    { k: 'K', name: 'Capstones', svc: 'core', done: 0, of: 5 }
  ];
  var SVC = { S: 'solid', H: 'heme', G: 'const' };
  function svcOf(id) { return SVC[id.charAt(0)] || 'core'; }
  var BUILT = ['F2','F3','M1','M2','M3','M4','M10','D1','D3','D4','D5','D6','G8','S3','H2','H1','H3','G4','L1','S10','H9','S4','S5','H5','H6','G5','X1','L2','S6','S8','H4','G1','G3','X4','L3'];
  var isBuilt = function (id) { return BUILT.indexOf(id) > -1; };
  /* progress written by the lesson engine (m4.js) under one shared key */
  function progress() { return safe(function () { return JSON.parse(localStorage.getItem('mpp.index.v1') || '{}'); }) || {}; }
  function latestOpen() {
    var p = progress(), best = null;
    Object.keys(p).forEach(function (id) { if (id !== 'R0' && !p[id].done && p[id].seen > 0 && (!best || p[id].ts > best.ts)) best = { id: id, ts: p[id].ts, v: p[id] }; });
    return best;
  }
  function ago(ts) { var d = Math.floor((Date.now() - ts) / 86400000); return d <= 0 ? 'Today' : (d === 1 ? 'Yesterday' : d + ' days ago'); }
  function titleOf(id) { for (var i = 0; i < MODULES.length; i++) { if (MODULES[i].id === id) return MODULES[i].title; } return id; }

  var COMPETENCIES = [
    ['Patient care', 58], ['Medical knowledge', 71], ['Practice-based learning', 44],
    ['Interpersonal and communication skills', 39], ['Professionalism', 52], ['Systems-based practice', 47]
  ];
  var ROTATION_STEPS = [
    ['M3', 'done'], ['M4', 'doing'], ['D3', 'next'], ['S3', 'next'], ['H2', 'next'], ['K1', 'next']
  ];
  var STATUS_TEXT = { done: 'Finished', doing: 'In progress', next: 'Up next' };

  var COHORT = [
    ['Learner A', 'MGP fellow', 'Molecular Oncology and Genetics', 71, 'On pace', '2 h ago'],
    ['Learner B', 'MGP fellow', 'Cytogenomics', 54, 'Behind', '6 days ago'],
    ['Learner C', 'LGG fellow', 'Clinical Genetics', 38, 'On pace', 'Yesterday'],
    ['Learner D', 'LGG fellow', 'Molecular Oncology and Genetics', 29, 'Ahead', 'Today'],
    ['Learner E', 'AP/CP resident', 'Molecular rotation, week 3 of 4', 66, 'On pace', 'Today'],
    ['Learner F', 'AP/CP resident', 'Molecular rotation, week 1 of 4', 12, 'Behind', '4 days ago'],
    ['Learner G', 'Technologist', 'Onboarding', 47, 'On pace', 'Yesterday'],
    ['Learner H', 'Hem/Onc rotator', 'Three-day tour', 83, 'Ahead', 'Today']
  ];
  var COVERAGE = {
    rows: ['Molecular Oncology and Genetics', 'Cytogenomics', 'Clinical Genetics', 'Molecular Microbiology'],
    cols: ['Patient care', 'Medical knowledge', 'Practice-based learning', 'Communication', 'Professionalism', 'Systems-based practice'],
    v: [[78, 92, 64, 41, 55, 70], [66, 88, 58, 36, 49, 61], [72, 84, 52, 68, 60, 44], [49, 75, 40, 28, 35, 57]]
  };
  var REVIEWS = [
    ['M4', 'Real-time PCR', 5, 'Faculty sign-off', 3],
    ['D3', 'Looking at the evidence', 4, 'Design and accessibility check', 1],
    ['H2', 'CML and myeloproliferative neoplasms', 3, 'Fact-check', 0]
  ];

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bar(v, svc, label) {
    return '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + v + '" aria-label="' + esc(label) + '"><i style="--v:' + v + '%;--fill:var(--svc-' + svc + ')"></i></div>';
  }
  function safe(fn) { try { return fn(); } catch (e) { return null; } }

  /* ---------- screens ---------- */
  function homeLede() {
    var lo = latestOpen();
    return '<p class="lede">' + (lo ? 'Pick up <strong>' + esc(titleOf(lo.id)) + '</strong> at step ' + (lo.v.pos + 1) + ' of ' + lo.v.steps + ', or choose another lesson from the curriculum.' : 'Start with a lesson below. ' + BUILT.length + ' of the 76 modules are built so far.') + '</p>';
  }
  function resumeCard() {
    var lo = latestOpen(), id = lo ? lo.id : 'M3', v = lo ? lo.v : null, pct = v ? Math.round((v.pos + 1) / v.steps * 100) : 0;
    var grp = (GROUPS.filter(function (g) { return g.k === id.charAt(0); })[0] || {}).name || '';
    return '<article class="card resume" data-svc="core"><p class="eyebrow">' + (lo ? 'Continue' : 'Start here') + '</p><h2>' + esc(titleOf(id)) + '</h2>' +
      '<p class="meta">' + grp + ' · ' + id + (v ? ' · step ' + (v.pos + 1) + ' of ' + v.steps : ' · about 45 minutes') + '</p>' + (v ? bar(pct, 'core', titleOf(id) + ' progress') : '') +
      '<p class="meta small">' + (v ? pct + '% through' : 'Draft lesson. Your place is saved in this browser as you go.') + '</p><a class="btn primary" href="' + id.toLowerCase() + '.html">' + (lo ? 'Resume lesson' : 'Open the lesson') + '</a></article>';
  }
  function statsHtml() {
    var p = progress(), ids = Object.keys(p), done = ids.filter(function (k) { return p[k].done; }).length, last = ids.reduce(function (m, k) { return Math.max(m, p[k].ts || 0); }, 0);
    return '<div><dt>Lessons finished</dt><dd>' + done + '<small> of ' + BUILT.length + ' built</small></dd></div>' +
      '<div><dt>Modules in the curriculum</dt><dd>76<small> in nine groups</small></dd></div>' +
      '<div><dt>Last active</dt><dd class="word">' + (last ? ago(last) : 'Not yet') + '</dd></div>';
  }
  function home() {
    var prog = progress(), steps = ROTATION_STEPS.map(function (s) {
      var pv = prog[s[0]]; s = [s[0], pv ? (pv.done ? 'done' : (pv.seen ? 'doing' : 'next')) : 'next'];
      return '<li class="step is-' + s[1] + '" data-svc="' + svcOf(s[0]) + '"><span class="dot" aria-hidden="true"></span>' +
        '<span class="step-id">' + s[0] + '</span><span class="step-title">' + esc(titleOf(s[0])) + '</span>' +
        '<span class="step-status">' + STATUS_TEXT[s[1]] + '</span></li>';
    }).join('');
    var comps = COMPETENCIES.map(function (c) {
      return '<li><span class="row-label">' + esc(c[0]) + '</span><span class="row-num">' + c[1] + '%</span>' + bar(c[1], 'core', c[0] + ' coverage') + '</li>';
    }).join('');
    var pillars = GROUPS.map(function (g) {
      var pct = Math.round(g.done / g.of * 100);
      return '<li data-svc="' + g.svc + '"><span class="row-label">' + g.name + '</span><span class="row-num">' + g.done + ' of ' + g.of + '</span>' + bar(pct, g.svc, g.name + ' progress') + '</li>';
    }).join('');
    return '<section class="screen" data-screen="home" aria-labelledby="t-home" hidden>' +
      '<header class="page-head"><p class="eyebrow">MGP fellow · Molecular Oncology and Genetics rotation</p>' +
      '<h1 id="t-home" tabindex="-1">Good morning, Alex.</h1>' +
      homeLede() + '</header>' +
      '<aside class="card review-invite" aria-label="Reviewer walkthrough"><p class="eyebrow">For faculty reviewers</p><h2>A 25-minute guided tour</h2>' +
      '<p class="meta">Everything that exists in this portal, how it was made and checked, and exactly what needs your review.</p><a class="btn primary" href="review.html">Start the walkthrough</a></aside>' +
      '<div class="home-grid">' +
      resumeCard() +
      '<article class="card stats" aria-label="Your totals"><dl>' +
      statsHtml() + '</dl></article>' +
      '<article class="card rotation"><h2>This rotation</h2><ol class="steps">' + steps + '</ol></article>' +
      '<details class="card more"><summary><span>Your wider progress</span><span class="meta small">Six competencies and nine curriculum groups</span></summary>' +
      '<div class="more-body"><section class="competencies"><h3>Six competencies</h3><p class="meta small">Share of objectives with a finished module behind them.</p><ul class="rows">' + comps + '</ul></section>' +
      '<section class="pillars"><h3>The whole curriculum</h3><ul class="rows">' + pillars + '</ul></section></div></details>' +
      '</div></section>';
  }

  function lesson() {
    return '<section class="screen" data-screen="lesson" aria-labelledby="t-lesson" hidden>' +
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a><span>Methods</span><span aria-current="page">M4 · Real-time PCR</span></nav>' +
      '<header class="page-head"><p class="eyebrow">Methods · M4 · Simulator lesson</p>' +
      '<h1 id="t-lesson" tabindex="-1">Real-time PCR</h1>' +
      '<p class="lede">Watch a reaction cross its threshold, then use the result to work out how much template you started with.</p>' +
      '<ol class="stepper" aria-label="Lesson steps"><li class="is-done">Idea</li><li class="is-now" aria-current="step">Simulator</li><li>Check</li><li>Apply</li></ol></header>' +
      '<div class="lesson-grid"><div class="lesson-main">' +
      '<section class="card prose" aria-labelledby="t-idea"><h2 id="t-idea">The idea</h2>' +
      '<p>Each cycle can at best double the amount of target. A fluorescent signal follows the amount of product, so a reaction that starts with more template crosses a fixed fluorescence threshold earlier. The cycle where it crosses is the <strong>Ct</strong>.</p>' +
      '<p>The early cycles show nothing, the middle is exponential, and the end flattens as reagents run out. That is why Ct is read in the exponential phase and never at the plateau.</p></section>' +
      '<section class="card sim-card" aria-labelledby="t-sim"><h2 id="t-sim">Simulator</h2><div id="sim"></div></section>' +
      '<section class="card quiz" aria-labelledby="t-check"><h2 id="t-check">Check yourself</h2><div id="quiz"></div></section>' +
      '</div><aside class="lesson-side" aria-label="Lesson details">' +
      '<section class="card"><h3>You will be able to</h3><ol class="objectives">' +
      '<li>Explain what Ct measures and why a lower Ct means more starting template.</li>' +
      '<li>Predict the Ct shift for a 10-fold change at a given efficiency.</li>' +
      '<li>Read a standard curve and judge whether the efficiency is acceptable.</li></ol></section>' +
      '<section class="card"><h3>Where it leads</h3><p class="small"><strong>H2 · CML and myeloproliferative neoplasms.</strong> BCR::ABL1 transcript levels are followed by quantitative RT-PCR and reported on the International Scale.</p><p class="small">Next module: <strong>M5 · Digital PCR</strong></p></section>' +
      '<section class="card"><h3>Faculty pre-read</h3><p class="small">DNA methods overview, chosen by the faculty. Opens the original paper (placeholder in this prototype).</p></section>' +
      '</aside></div></section>';
  }

  function consoleScreen() {
    var rows = COHORT.map(function (r) {
      var cls = r[4] === 'Behind' ? 'is-behind' : (r[4] === 'Ahead' ? 'is-ahead' : 'is-pace');
      var icon = r[4] === 'Behind' ? '▲' : (r[4] === 'Ahead' ? '●' : '●');
      return '<tr><th scope="row">' + r[0] + '<span class="sub">' + r[1] + '</span></th><td>' + esc(r[2]) + '</td>' +
        '<td class="num">' + r[3] + '%' + bar(r[3], 'core', r[0] + ' progress') + '</td>' +
        '<td><span class="chip ' + cls + '"><span aria-hidden="true">' + icon + '</span> ' + r[4] + '</span></td><td>' + r[5] + '</td></tr>';
    }).join('');
    var head = '<tr><th scope="col"></th>' + COVERAGE.cols.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '</tr>';
    var heat = COVERAGE.rows.map(function (r, i) {
      return '<tr><th scope="row">' + r + '</th>' + COVERAGE.v[i].map(function (v) {
        return '<td class="cell' + (v >= 60 ? ' hi' : '') + '" style="--v:' + v + '">' + v + '</td>';
      }).join('') + '</tr>';
    }).join('');
    var reviews = REVIEWS.map(function (r) {
      return '<li><span class="rv-id">' + r[0] + '</span><span class="rv-title">' + esc(r[1]) + '</span>' +
        '<span class="rv-gates">' + r[2] + ' of 7 gates</span><span class="rv-wait">Waiting on ' + r[3] + '</span>' +
        '<span class="rv-days">' + (r[4] ? r[4] + ' days' : 'Today') + '</span></li>';
    }).join('');
    return '<section class="screen" data-screen="console" aria-labelledby="t-console" hidden>' +
      '<header class="page-head"><p class="eyebrow">Director console</p><h1 id="t-console" tabindex="-1">Program overview</h1>' +
      '<p class="lede">Eight demo learners, four rotations and three pilot modules. Nothing here is real trainee data.</p></header>' +
      '<div class="kpis"><div class="kpi"><span class="kpi-n">8</span><span class="kpi-l">Active learners</span></div>' +
      '<div class="kpi"><span class="kpi-n">51%</span><span class="kpi-l">Median progress</span></div>' +
      '<div class="kpi"><span class="kpi-n">3</span><span class="kpi-l">Modules in review</span></div>' +
      '<div class="kpi"><span class="kpi-n">2</span><span class="kpi-l">Learners behind pace</span></div></div>' +
      '<div class="console-grid">' +
      '<article class="card wide"><h2>Learners</h2><div class="table-wrap"><table class="cohort"><caption class="sr-only">Learner progress</caption>' +
      '<thead><tr><th scope="col">Learner</th><th scope="col">Where</th><th scope="col">Progress</th><th scope="col">Pace</th><th scope="col">Last active</th></tr></thead><tbody>' + rows + '</tbody></table></div></article>' +
      '<article class="card wide"><h2>Competency coverage by rotation</h2><p class="meta small">Percent of each rotation\'s objectives that have a finished module mapped to the competency.</p>' +
      '<div class="table-wrap"><table class="heat"><caption class="sr-only">Coverage by rotation and competency</caption><thead>' + head + '</thead><tbody>' + heat + '</tbody></table></div></article>' +
      '<article class="card"><h2>Review queue</h2><ul class="reviews">' + reviews + '</ul><p class="meta small">Faculty review time, about two hours per module, sets the pace of release.</p></article>' +
      '</div></section>';
  }

  /* ---------- simulator ---------- */
  var K = 1e10, NMAX = 40, NOISE = [0.12, -0.2, 0.08, -0.05, 0.18];
  function ctOf(n0, E, t) { var c = Math.log(K * t / (1 - t) / n0) / Math.log(1 + E); return c > 0 ? c : 0; }
  function fit(xs, ys) {
    var n = xs.length, mx = xs.reduce(function (a, b) { return a + b; }) / n, my = ys.reduce(function (a, b) { return a + b; }) / n, sxy = 0, sxx = 0, syy = 0;
    for (var i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); }
    var s = sxy / sxx; return { slope: s, icpt: my - s * mx, r2: syy ? (sxy * sxy) / (sxx * syy) : 1 };
  }

  function mountSim(root, opts) {
    opts = opts || {};
    var uid = (mountSim.n = (mountSim.n || 0) + 1);
    var st = { logn: 2.0, eff: 95, thr: 10, mode: opts.mode || 'single', noise: false };
    root.innerHTML =
      '<div class="sim-controls">' +
      '<label class="ctl"><span>Starting copies <output id="o-n">100</output></span><input id="c-n" type="range" min="0" max="4" step="0.05" value="2"></label>' +
      '<label class="ctl"><span>Efficiency <output id="o-e">95%</output></span><input id="c-e" type="range" min="70" max="100" step="1" value="95"></label>' +
      '<label class="ctl"><span>Threshold <output id="o-t">10%</output></span><input id="c-t" type="range" min="2" max="40" step="1" value="10"></label>' +
      (opts.lock ? '' : '<div class="seg" role="group" aria-label="What to show"><button type="button" data-mode="single" aria-pressed="' + (st.mode === 'single') + '">One reaction</button><button type="button" data-mode="series" aria-pressed="' + (st.mode === 'series') + '">Ten-fold series</button></div>') +
      '<label class="check" id="noise-wrap" hidden><input id="c-noise" type="checkbox"> Add a small offset to each dilution</label></div>' +
      '<figure class="sim-fig"><svg id="amp" viewBox="0 0 640 300" role="img" aria-labelledby="amp-t' + uid + '"><title id="amp-t' + uid + '">Amplification curves</title></svg>' +
      '<figcaption>Fluorescence against cycle number. The dashed line is the threshold.</figcaption></figure>' +
      '<div class="sim-read" aria-live="polite" id="read"></div>' +
      '<figure class="sim-fig std" id="std-wrap" hidden><svg id="std" viewBox="0 0 640 260" role="img" aria-labelledby="std-t' + uid + '"><title id="std-t' + uid + '">Standard curve</title></svg>' +
      '<figcaption>Standard curve: Ct against log10 starting copies, with the fitted line.</figcaption></figure>';
    var $ = function (s) { return root.querySelector(s); };
    var amp = $('#amp'), std = $('#std'), read = $('#read');
    var X = function (n) { return 52 + n / NMAX * 560; };
    var Y = function (f) { return 262 - f * 238; };

    function axes(extra) {
      var g = '';
      for (var f = 0; f <= 1.001; f += 0.25) g += '<line class="grid" x1="52" x2="612" y1="' + Y(f) + '" y2="' + Y(f) + '"/><text class="tick" x="44" y="' + (Y(f) + 4) + '" text-anchor="end">' + f.toFixed(2).replace(/0$/, '') + '</text>';
      for (var n = 0; n <= NMAX; n += 10) g += '<text class="tick" x="' + X(n) + '" y="284" text-anchor="middle">' + n + '</text>';
      g += '<text class="axis-t" x="332" y="298" text-anchor="middle">Cycle</text>';
      return g + (extra || '');
    }
    function path(n0, E, off) {
      var d = '';
      for (var n = 0; n <= NMAX + 0.001; n += 0.5) {
        var N = n0 * Math.pow(1 + E, n - (off || 0)), f = N / (N + K);
        d += (n ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(f).toFixed(1);
      }
      return d;
    }
    function drawStd(pts, E) {
      var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.ct; }), ft = fit(xs, ys);
      var x0 = xs[0] - 0.3, x1 = xs[xs.length - 1] + 0.3;
      var SX = function (x) { return 64 + (x - x0) / (x1 - x0) * 540; }, SY = function (c) { return 224 - (c - 0) / 36 * 200; };
      var s = '';
      for (var c = 0; c <= 36; c += 12) s += '<line class="grid" x1="64" x2="604" y1="' + SY(c) + '" y2="' + SY(c) + '"/><text class="tick" x="56" y="' + (SY(c) + 4) + '" text-anchor="end">' + c + '</text>';
      s += '<text class="axis-t" x="334" y="254" text-anchor="middle">log10 starting copies</text>';
      s += '<line class="fitline" x1="' + SX(x0) + '" y1="' + SY(ft.icpt + ft.slope * x0) + '" x2="' + SX(x1) + '" y2="' + SY(ft.icpt + ft.slope * x1) + '"/>';
      pts.forEach(function (p, i) { s += '<circle class="pt s' + (i + 1) + '" cx="' + SX(p.x) + '" cy="' + SY(p.ct) + '" r="6"/><text class="tick" x="' + SX(p.x) + '" y="240" text-anchor="middle">' + p.x.toFixed(1).replace('.0', '') + '</text>'; });
      std.innerHTML = s;
      return ft;
    }

    function render() {
      var E = st.eff / 100, t = st.thr / 100, n0 = Math.pow(10, st.logn), g = axes();
      g += '<line class="thr" x1="52" x2="612" y1="' + Y(t) + '" y2="' + Y(t) + '"/><text class="thr-t" x="608" y="' + (Y(t) - 6) + '" text-anchor="end">threshold</text>';
      var html = '', stdWrap = $('#std-wrap');
      $('#o-n').textContent = n0 >= 1000 ? Math.round(n0).toLocaleString('en-US') : (n0 < 10 ? n0.toFixed(1).replace('.0', '') : Math.round(n0));
      $('#o-e').textContent = st.eff + '%'; $('#o-t').textContent = st.thr + '%';
      if (st.mode === 'single') {
        var ct = ctOf(n0, E, t);
        g += '<path class="curve one" d="' + path(n0, E) + '"/>';
        if (ct <= NMAX) g += '<line class="ctmark" x1="' + X(ct) + '" x2="' + X(ct) + '" y1="' + Y(t) + '" y2="262"/><circle class="ctdot" cx="' + X(ct) + '" cy="' + Y(t) + '" r="5"/><text class="ct-t" x="' + (X(ct) + 9) + '" y="' + (Y(t) + 20) + '">Ct ' + ct.toFixed(1) + '</text>';
        html = ct <= NMAX
          ? '<div class="big"><span>Ct</span><b>' + ct.toFixed(1) + '</b></div><p>At ' + st.eff + '% efficiency, ' + Math.round(n0).toLocaleString('en-US') + ' starting copies cross the threshold at cycle ' + ct.toFixed(1) + '. Every ten-fold drop in template adds about ' + (1 / Math.log10(1 + E)).toFixed(1) + ' cycles.</p>'
          : '<div class="big"><span>Ct</span><b>undetermined</b></div><p>No crossing by cycle ' + NMAX + '.</p>';
        stdWrap.hidden = true; $('#noise-wrap').hidden = true;
      } else {
        var pts = [], i;
        for (i = 0; i < 5; i++) {
          var x = st.logn + i, n = Math.pow(10, x), c = ctOf(n, E, t) + (st.noise ? NOISE[i] : 0);
          pts.push({ x: x, ct: c });
          g += '<path class="curve s' + (i + 1) + '" d="' + path(n, E, st.noise ? NOISE[i] : 0) + '"/>';
        }
        var ft = drawStd(pts, E), eff = Math.pow(10, -1 / ft.slope) - 1, ok = Math.round(eff * 100) >= 90 && Math.round(eff * 100) <= 110;
        g += pts.map(function (p, i) { return '<text class="ser-t" x="' + (X(p.ct) - 5) + '" y="' + (Y(t) - 10) + '" text-anchor="end">10<tspan dy="-4" font-size="9">' + (Math.round((st.logn + i) * 10) / 10) + '</tspan></text>'; }).join('');
        html = '<div class="big"><span>Slope</span><b>' + ft.slope.toFixed(2) + '</b></div><p>Fitted efficiency <strong>' + (eff * 100).toFixed(0) + '%</strong>, R² ' + ft.r2.toFixed(3) + '. ' +
          (ok ? '<span class="chip is-pace"><span aria-hidden="true">✓</span> Within the usual 90–110% window</span>' : '<span class="chip is-behind"><span aria-hidden="true">▲</span> Outside the usual 90–110% window</span>') +
          ' A slope near −3.32 means 100%.</p>';
        stdWrap.hidden = false; $('#noise-wrap').hidden = false;
      }
      amp.innerHTML = '<title id="amp-t' + uid + '">Amplification curves</title>' + g;
      read.innerHTML = html;
    }

    root.addEventListener('input', function (e) {
      if (e.target.id === 'c-n') st.logn = +e.target.value;
      else if (e.target.id === 'c-e') st.eff = +e.target.value;
      else if (e.target.id === 'c-t') st.thr = +e.target.value;
      else if (e.target.id === 'c-noise') st.noise = e.target.checked;
      render();
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mode]'); if (!b) return;
      st.mode = b.getAttribute('data-mode');
      root.querySelectorAll('[data-mode]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render();
    });
    render();
  }

  function mountQuiz(root) {
    var opts = ['About 2-fold', 'About 10-fold', 'About 100-fold', 'It cannot be told from Ct alone'];
    root.innerHTML = '<p id="q-t">At 100% efficiency, sample B has a Ct 3.3 cycles earlier than sample A. How much more starting template does B have?</p>' +
      '<div role="radiogroup" aria-labelledby="q-t" class="opts">' + opts.map(function (o, i) { return '<button type="button" role="radio" aria-checked="false" data-i="' + i + '">' + o + '</button>'; }).join('') + '</div>' +
      '<p class="feedback" role="status"></p>';
    var fb = root.querySelector('.feedback');
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]'); if (!b) return;
      root.querySelectorAll('[data-i]').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); x.classList.remove('right', 'wrong'); });
      var ok = b.getAttribute('data-i') === '1';
      b.classList.add(ok ? 'right' : 'wrong');
      fb.innerHTML = ok ? '<span aria-hidden="true">✓</span> Correct. At 100% each cycle doubles the product, and 2<sup>3.3</sup> is about 10. Try the ten-fold series above to see the same spacing.'
        : '<span aria-hidden="true">▲</span> Not quite. Each cycle doubles the product at best, so 3.3 cycles is 2<sup>3.3</sup>, about 10-fold. Compare the spacing of the ten-fold series above.';
    });
  }


  /* ---------- curriculum map ---------- */
  var TRACK_NAMES = { MGP: 'MGP fellow', LGG: 'LGG fellow', APCP: 'AP/CP resident', Tech: 'Technologist', HemOnc: 'Hem/Onc rotator' };
  var DEPTH_NAMES = { O: 'Orientation', C: 'Core', A: 'Advanced', F: 'Fellow' };
  var cm = { track: 'MGP', essentials: false, sel: 'M4' };
  function cmDepth(m, idx) {
    var C = global.CURRICULUM, t = C.tracks[idx];
    if (cm.essentials && C.ess[t]) return C.ess[t][m[0]] || '-';
    return m[4].charAt(idx);
  }
  function curriculum() {
    var tabs = global.CURRICULUM ? global.CURRICULUM.tracks.map(function (t) {
      return '<button type="button" role="radio" aria-checked="' + (t === cm.track) + '" data-track="' + t + '">' + TRACK_NAMES[t] + '</button>';
    }).join('') : '';
    var legend = ['O', 'C', 'A', 'F'].map(function (d) {
      return '<li><span class="tile d-' + d + '" aria-hidden="true">' + d + '</span>' + DEPTH_NAMES[d] + ' <span class="meta small">' + (global.CURRICULUM ? global.CURRICULUM.minutes[d] : '') + ' min</span></li>';
    }).join('') + '<li><span class="tile d-none" aria-hidden="true">–</span>Not in this track</li>';
    return '<section class="screen" data-screen="curriculum" aria-labelledby="t-curriculum" hidden>' +
      '<header class="page-head"><p class="eyebrow">76 modules · nine groups</p>' +
      '<h1 id="t-curriculum" tabindex="-1">The whole curriculum</h1>' +
      '<p class="lede">Choose a track to see which modules it includes and how deep each one goes. Select any module for its details.</p></header>' +
      '<div class="cm-controls"><div class="seg" role="radiogroup" aria-label="Track" id="cm-tracks">' + tabs + '</div>' +
      '<label class="cm-switch" id="cm-ess-wrap"><input type="checkbox" id="cm-ess"> <span>Essentials only</span></label></div>' +
      '<p class="cm-summary" id="cm-summary" aria-live="polite"></p>' +
      '<div class="cm-layout"><div class="cm-main"><ul class="cm-legend" aria-label="Depth key">' + legend + '</ul><div id="cm-groups"></div></div>' +
      '<aside class="card cm-detail" id="cm-detail" aria-live="polite" aria-label="Module details"></aside></div></section>';
  }
  function mountCurriculum() {
    var root = document.querySelector('[data-screen="curriculum"]'); if (!root || !global.CURRICULUM) return;
    var C = global.CURRICULUM, groupsEl = root.querySelector('#cm-groups'), detail = root.querySelector('#cm-detail'),
      summary = root.querySelector('#cm-summary'), ess = root.querySelector('#cm-ess'), essWrap = root.querySelector('#cm-ess-wrap');
    function paint() {
      var idx = C.tracks.indexOf(cm.track), count = 0, mins = 0;
      essWrap.hidden = !C.ess[cm.track]; if (essWrap.hidden) cm.essentials = false; ess.checked = cm.essentials;
      groupsEl.innerHTML = GROUPS.map(function (g) {
        var tiles = C.mods.filter(function (m) { return m[0].charAt(0) === g.k; }).map(function (m) {
          var d = cmDepth(m, idx), isIn = d !== '-';
          if (isIn) { count++; mins += C.minutes[d]; }
          return '<button type="button" class="tile ' + (isIn ? 'd-' + d : 'd-none') + (isBuilt(m[0]) ? ' is-built' : ' is-soon') + (m[0] === cm.sel ? ' is-sel' : '') + '" data-mod="' + m[0] + '" aria-pressed="' + (m[0] === cm.sel) + '" aria-label="' + m[0] + ', ' + esc(titleOf(m[0])) + ', ' + (isIn ? DEPTH_NAMES[d] : 'not in this track') + ', ' + (isBuilt(m[0]) ? 'lesson available' : 'lesson not built yet') + '"><b>' + m[0] + '</b><i>' + (isIn ? d : '–') + '</i></button>';
        }).join('');
        return '<section class="cm-group" data-svc="' + g.svc + '"><h2><span class="dot" aria-hidden="true"></span>' + g.name + '</h2><div class="cm-tiles">' + tiles + '</div></section>';
      }).join('');
      summary.innerHTML = '<strong>' + count + ' modules</strong> · about <strong>' + (Math.floor(mins / 6) / 10) + ' hours</strong> for the ' + TRACK_NAMES[cm.track] + (cm.essentials ? ' essentials' : ' track at full depth') + ' · <strong>' + BUILT.length + ' lessons</strong> built so far';
      root.querySelectorAll('#cm-tracks button').forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute('data-track') === cm.track); });
      paintDetail();
    }
    function paintDetail() {
      var idx = C.tracks.indexOf(cm.track), m = C.mods.filter(function (x) { return x[0] === cm.sel; })[0]; if (!m) return;
      var d = cmDepth(m, idx), isIn = d !== '-', built = isBuilt(m[0]), pr = progress()[m[0]];
      detail.innerHTML = '<p class="eyebrow">' + m[0] + ' · ' + (GROUPS.filter(function (g) { return g.k === m[0].charAt(0); })[0] || {}).name + '</p>' +
        '<h2>' + esc(titleOf(m[0])) + '</h2>' +
        (built ? '<p><a class="btn primary" href="' + m[0].toLowerCase() + '.html">' + (pr && pr.done ? 'Review the lesson' : (pr && pr.seen ? 'Resume the lesson' : 'Open the lesson')) + '</a></p>' : '<p class="meta small cm-soon">Lesson not built yet. ' + BUILT.length + ' of 76 are built; the rest follow in batches.</p>') +
        '<p class="meta">' + (isIn ? '<span class="chip">' + DEPTH_NAMES[d] + '</span> about ' + C.minutes[d] + ' minutes for the ' + TRACK_NAMES[cm.track] : 'Not part of the ' + TRACK_NAMES[cm.track] + ' track') + '</p>' +
        '<h3>What it covers</h3><p class="small">' + esc(m[1]) + '</p>' +
        '<h3>Hands-on</h3><p class="small">' + esc(m[2]) + '</p>' +
        '<p class="meta small">Board anchor: ' + esc(m[3]) + '</p>' +
        '';
    }
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-mod]'); if (t) { cm.sel = t.getAttribute('data-mod'); paint(); var b = root.querySelector('[data-mod="' + cm.sel + '"]'); if (b) b.focus({ preventScroll: true }); if (window.innerWidth < 960) detail.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
      var k = e.target.closest('[data-track]'); if (k) { cm.track = k.getAttribute('data-track'); paint(); }
    });
    ess.addEventListener('change', function () { cm.essentials = ess.checked; paint(); });
    global.CM_SELECT = function (id) { cm.sel = id; paint(); };
    paint();
  }

  /* ---------- shell: routing, theme, palette, toast ---------- */
  var SCREENS = ['home', 'lesson', 'curriculum', 'console'], TITLES = { home: 'Home', lesson: 'Real-time PCR', curriculum: 'Curriculum', console: 'Director console' };
  function show(name) {
    if (SCREENS.indexOf(name) < 0) name = 'home';
    document.querySelectorAll('.screen').forEach(function (s) { s.hidden = s.getAttribute('data-screen') !== name; });
    document.querySelectorAll('[data-nav]').forEach(function (a) { if (a.getAttribute('data-nav') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.documentElement.setAttribute('data-view', name);
    var h = document.querySelector('.screen:not([hidden]) h1'); if (h) h.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    document.title = TITLES[name] + ' · ' + (global.PROTO_NAME || 'Prototype');
  }
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    safe(function () { localStorage.setItem('proto-theme-' + global.PROTO_ID, t); });
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false'); b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'); });
  }
  function toast(msg) {
    var t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }
  function palette() {
    var dlg = document.createElement('dialog'); dlg.id = 'palette'; dlg.setAttribute('aria-label', 'Command palette');
    dlg.innerHTML = '<input type="search" id="pq" placeholder="Search modules and screens" aria-label="Search modules and screens" autocomplete="off"><ul id="pl" role="listbox"></ul><p class="hint">Enter to open · Esc to close</p>';
    document.body.appendChild(dlg);
    var pq = dlg.querySelector('#pq'), pl = dlg.querySelector('#pl'), sel = 0, cur = [];
    var base = [{ t: 'Go to Home', a: 'home' }, { t: 'Continue your lesson', a: 'lesson' }, { t: 'Go to Curriculum map', a: 'curriculum' }, { t: 'Go to Director console', a: 'console' }, { t: 'Switch theme', a: 'theme' }];
    function items(q) {
      q = q.toLowerCase();
      var m = MODULES.map(function (x) { return { t: x.id + ' · ' + x.title + (isBuilt(x.id) ? '' : ' (not built yet)'), a: x.id }; });
      return base.concat(m).filter(function (x) { return !q || x.t.toLowerCase().indexOf(q) >= 0; }).slice(0, 8);
    }
    function paint() {
      cur = items(pq.value); sel = Math.min(sel, Math.max(cur.length - 1, 0));
      pl.innerHTML = cur.map(function (x, i) { return '<li role="option" aria-selected="' + (i === sel) + '" data-i="' + i + '">' + esc(x.t) + '</li>'; }).join('') || '<li class="none">No match</li>';
    }
    function run(x) {
      if (!x) return; dlg.close();
      if (x.a === 'lesson') { var lo = latestOpen(); location.href = (lo ? lo.id : 'M4').toLowerCase() + '.html'; }
      else if (SCREENS.indexOf(x.a) >= 0) location.hash = x.a;
      else if (x.a === 'theme') setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
      else if (isBuilt(x.a)) location.href = x.a.toLowerCase() + '.html';
      else if (global.CM_SELECT) { global.CM_SELECT(x.a); location.hash = 'curriculum'; }
      else toast('That lesson is not built yet.');
    }
    pq.addEventListener('input', function () { sel = 0; paint(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, cur.length - 1); paint(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); paint(); e.preventDefault(); }
      else if (e.key === 'Enter') { run(cur[sel]); e.preventDefault(); }
    });
    pl.addEventListener('click', function (e) { var li = e.target.closest('[data-i]'); if (li) run(cur[+li.getAttribute('data-i')]); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    function open() { pq.value = ''; sel = 0; paint(); if (!dlg.open) dlg.showModal(); pq.focus(); }
    document.addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); } });
    document.querySelectorAll('[data-palette]').forEach(function (b) { b.addEventListener('click', open); });
  }

  function boot(opts) {
    global.PROTO_ID = opts.id; global.PROTO_NAME = opts.name;
    var app = document.getElementById('app');
    app.innerHTML = home() + lesson() + curriculum() + consoleScreen();
    mountSim(document.getElementById('sim')); mountQuiz(document.getElementById('quiz')); mountCurriculum();
    var saved = safe(function () { return localStorage.getItem('proto-theme-' + opts.id); });
    var pref = saved || opts.defaultTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(pref);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) { b.addEventListener('click', function () { setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); }); });
    palette();
    window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });
    show(location.hash.slice(1));
  }

  var MODTITLES = {}; MODULES.forEach(function (m) { MODTITLES[m.id] = m.title; });
  global.Proto = { boot: boot, mountSim: mountSim, esc: esc, built: BUILT.slice(), titles: MODTITLES };
})(window);
