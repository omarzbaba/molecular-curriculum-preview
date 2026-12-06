/* M4 lesson engine: step pager, scripted tutor, numbered citations, first-run tour, saved progress.
   Content lives in m4-content.js. Nothing is sent anywhere; progress stays in this browser.
   Pattern follows the Louis primer (steps, tutor, labs, checkpoints) rebuilt for the curriculum platform. */
(function () {
  'use strict';
  var C = window.LESSON || window.M4, P = window.Proto, esc = P.esc;
  var KEY = 'mpp.' + (C.meta.id || 'm4').toLowerCase() + '.v1.' + C.meta.learnerKey; // own key per lesson and learner
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- saved progress ---------- */
  var S = { pos: 0, seen: [], answers: {}, first: {}, tries: {}, rev: {}, labs: {}, tour: false, tutor: 'on', done: false };
  try { var raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { /* no storage: nothing is remembered */ }
  /* The tour is shown once per browser, not once per lesson. */
  var TOUR_KEY = 'mpp.tour.v1';
  try { if (localStorage.getItem(TOUR_KEY)) S.tour = true; } catch (e) { /* ignore */ }
  /* A small shared index lets the home and map screens show real progress for every lesson. */
  var INDEX_KEY = 'mpp.index.v1';
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
      var idx = JSON.parse(localStorage.getItem(INDEX_KEY) || '{}'), id = C.meta.id || 'M4';
      idx[id] = { pos: S.pos, steps: C.steps.length, seen: S.seen.length, done: !!S.done, answered: Object.keys(S.answers).length, quiz: C.quiz.length, right: C.quiz.filter(function (q) { return S.first[q.id] === q.correct; }).length, ts: Date.now() };
      localStorage.setItem(INDEX_KEY, JSON.stringify(idx));
    } catch (e) { /* ignore */ }
  }

  /* ---------- citation numbering: by first appearance ---------- */
  var order = [];
  function scan(text) { String(text || '').replace(/\[\[(\w+)\]\]/g, function (_, id) { if (order.indexOf(id) < 0) order.push(id); return ''; }); }
  C.steps.forEach(function (st) { scan(st.body); if (st.tutor) { scan(st.tutor.say); scan(st.tutor.next); if (st.tutor.ask) scan(st.tutor.ask.a); } });
  C.quiz.forEach(function (q) { scan(q.why); });
  var num = function (id) { return order.indexOf(id) + 1; };
  function cite(html) {
    return String(html || '').replace(/\[\[(\w+)\]\]/g, function (_, id) {
      if (!C.refs[id]) return '<span class="cite" title="missing reference">?</span>';
      return '<span class="cite"><button type="button" data-ref="' + id + '" aria-expanded="false" aria-label="Reference ' + num(id) + ': ' + esc(String(C.refs[id].title).split(/\s+/).slice(0, 7).join(' ')) + '">' + num(id) + '</button></span>';
    });
  }
  var name = function (t) { return String(t).replace(/\{name\}/g, C.meta.learner); };
  var rich = function (t) { return cite(name(t)); };
  var plain = function (t) { return name(t).replace(/\[\[\w+\]\]/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'); };

  /* ---------- shell ---------- */
  var root = $('#lesson'), cur = 0, view, railChips, railBar, foot = {};
  var steps = C.steps;

  function shell() {
    root.innerHTML =
      '<div class="lesson-wrap">' +
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html#home">Home</a><a href="index.html#curriculum">Curriculum</a><span>' + esc(C.meta.group) + '</span><span aria-current="page">' + esc(C.meta.id || 'M4') + '</span></nav>' +
      '<header class="lesson-top"><p class="eyebrow">' + esc(C.meta.kicker) + '</p><h1>' + esc(C.meta.title) + '</h1><p class="lede">' + esc(C.meta.lede) + '</p><p class="lesson-meta">About ' + esc(C.meta.minutes) + ' minutes · ' + steps.length + ' short steps · your place is saved in this browser</p></header>' +
      '<div class="rail"><nav class="chips" aria-label="Steps in this lesson">' +
      steps.map(function (s, i) { return '<button type="button" class="chip-step" data-i="' + i + '"><i aria-hidden="true">' + (i + 1) + '</i><span>' + esc(s.label) + '</span></button>'; }).join('') +
      '</nav><div class="track" aria-hidden="true"><i></i></div></div>' +
      '<section id="step"></section>' +
      '<div class="pg-foot"><button type="button" class="btn ghost" id="back"></button><span class="count" id="count"></span><button type="button" class="btn primary" id="next"></button></div>' +
      '</div>';
    view = $('#step'); railBar = $('.track i'); railChips = $$('.chip-step');
    foot = { back: $('#back'), next: $('#next'), count: $('#count') };
    $('.chips').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) go(+b.getAttribute('data-i'), true); });
    foot.back.addEventListener('click', function () { go(cur - 1, true); });
    foot.next.addEventListener('click', function () { go(cur + 1, true); });
  }

  /* ---------- step content ---------- */
  function tutorCard(st) {
    var t = st.tutor; if (!t) return '';
    var doList = (t.do || []).length ? '<ol class="tutor-do" id="t-do">' + t.do.map(function (d) { return '<li>' + rich(d) + '</li>'; }).join('') + '</ol>' : '';
    var ask = t.ask ? '<div class="tutor-ask" id="t-ask" hidden><p class="q">' + rich(t.ask.q) + '</p><p><button type="button" class="btn ghost" id="t-reveal">Show the model answer</button></p><p class="a" id="t-a" hidden>' + rich(t.ask.a) + '</p></div>' : '';
    var acts = ((t.do || []).length ? '<button type="button" class="tutor-act" id="t-do-btn" aria-expanded="true" aria-controls="t-do">What to do</button>' : '') +
      (t.ask ? '<button type="button" class="tutor-act" id="t-ask-btn" aria-expanded="false" aria-controls="t-ask">Think first</button>' : '');
    return '<aside class="tutor" aria-label="Your tutor"><header class="tutor-head"><span class="tutor-av" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9M9.5 6.5h5M9.5 17.5h5"/></svg></span>' +
      '<div class="tutor-who"><strong>Your tutor</strong><small>' + esc(st.label) + '</small></div>' +
      ('speechSynthesis' in window ? '<button type="button" class="tbtn" id="t-listen" aria-pressed="false">Read aloud</button>' : '') +
      '<button type="button" class="tbtn" id="t-hide">Hide</button></header>' +
      '<div class="tutor-body"><p class="tutor-say">' + rich(t.say) + '</p>' + (acts ? '<div class="tutor-acts">' + acts + '</div>' : '') + doList + ask +
      (t.next ? '<p class="tutor-next">' + rich(t.next) + '</p>' : '') + '</div></aside>' +
      '<button type="button" class="btn ghost tutor-show" id="t-show">Show tutor</button>';
  }

  var speaking = false;
  function stopSpeech() { if ('speechSynthesis' in window) speechSynthesis.cancel(); speaking = false; var b = $('#t-listen'); if (b) { b.textContent = 'Read aloud'; b.setAttribute('aria-pressed', 'false'); } }

  function wireTutor(st) {
    var t = st.tutor; if (!t) return;
    var toggle = function (btn, box) { var open = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', String(open)); box.hidden = !open; };
    var db = $('#t-do-btn'), ab = $('#t-ask-btn');
    if (db) db.addEventListener('click', function () { toggle(db, $('#t-do')); });
    if (ab) ab.addEventListener('click', function () { toggle(ab, $('#t-ask')); });
    var rv = $('#t-reveal'); if (rv) rv.addEventListener('click', function () { $('#t-a').hidden = false; rv.hidden = true; });
    var applyHide = function () { view.classList.toggle('tutor-hidden', S.tutor === 'off'); };
    applyHide();
    $('#t-hide').addEventListener('click', function () { S.tutor = 'off'; save(); stopSpeech(); applyHide(); });
    $('#t-show').addEventListener('click', function () { S.tutor = 'on'; save(); applyHide(); });
    var lb = $('#t-listen');
    if (lb) lb.addEventListener('click', function () {
      if (speaking) { stopSpeech(); return; }
      var text = plain(t.say) + ' ' + (t.do || []).map(function (d, i) { return 'Step ' + (i + 1) + '. ' + plain(d); }).join(' ');
      var u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.96;
      u.onend = u.onerror = stopSpeech; speaking = true; lb.textContent = 'Stop'; lb.setAttribute('aria-pressed', 'true'); speechSynthesis.speak(u);
    });
  }

  /* ---------- widgets ---------- */
  var K = 1e10;
  function cyclesWidget(host) {
    var st = { eff: 100, n: 0, timer: null }, N0 = 100, T = 0.1;
    var ctOf = function (E) { return Math.log(K * T / (1 - T) / N0) / Math.log(1 + E); };
    host.innerHTML = '<div class="cycles"><div class="cyc-top"><div class="seg" role="group" aria-label="Efficiency">' +
      [100, 90, 80].map(function (e) { return '<button type="button" data-e="' + e + '" aria-pressed="' + (e === st.eff) + '">' + e + '% efficient</button>'; }).join('') + '</div>' +
      '<button type="button" class="btn primary" id="cy-play">▶ Run</button><button type="button" class="btn ghost" id="cy-step">+1 cycle</button><button type="button" class="btn ghost" id="cy-reset">Reset</button></div>' +
      '<dl class="cyc-read" aria-live="off"><div><dt>Cycle</dt><dd id="cy-n">0</dd></div><div><dt>Copies</dt><dd id="cy-c">100</dd></div><div><dt>Signal</dt><dd id="cy-f">0.00</dd></div></dl>' +
      '<svg viewBox="0 0 640 220" role="img" aria-label="Signal rising cycle by cycle, with a dashed threshold line" style="width:100%;height:auto"><g id="cy-g"></g></svg>' +
      '<p class="cyc-msg" id="cy-msg" aria-live="polite">Start with 100 copies. Press Run and watch the copies, then the signal.</p></div>';
    var X = function (n) { return 40 + n / 40 * 580; }, Y = function (f) { return 190 - f * 170; };
    function draw() {
      var E = st.eff / 100, g = '';
      for (var f = 0; f <= 1.001; f += .25) g += '<line class="grid" x1="40" x2="620" y1="' + Y(f) + '" y2="' + Y(f) + '"/>';
      for (var n = 0; n <= 40; n += 10) g += '<text class="tick" x="' + X(n) + '" y="212" text-anchor="middle">' + n + '</text>';
      g += '<line class="thr" x1="40" x2="620" y1="' + Y(T) + '" y2="' + Y(T) + '"/><text class="thr-t" x="616" y="' + (Y(T) - 6) + '" text-anchor="end">threshold</text>';
      var d = '';
      for (var k = 0; k <= st.n; k++) { var N = N0 * Math.pow(1 + E, k); d += (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(N / (N + K)).toFixed(1); }
      g += '<path class="curve one" d="' + d + '"/>';
      var Nn = N0 * Math.pow(1 + E, st.n), fn = Nn / (Nn + K);
      g += '<circle class="ctdot" cx="' + X(st.n) + '" cy="' + Y(fn) + '" r="5"/>';
      var ct = ctOf(E); if (st.n >= ct) g += '<line class="ctmark" x1="' + X(ct) + '" x2="' + X(ct) + '" y1="' + Y(T) + '" y2="190"/>';
      $('#cy-g', host).innerHTML = g;
      $('#cy-n', host).textContent = st.n; $('#cy-c', host).textContent = Math.round(Nn).toLocaleString('en-US'); $('#cy-f', host).textContent = fn.toFixed(2);
      var msg = $('#cy-msg', host);
      if (st.n >= ct) msg.innerHTML = '<strong>Crossed the threshold at cycle ' + ct.toFixed(1) + '.</strong> That cycle is the Ct. A start of 100 copies at ' + st.eff + '% efficiency gets there at cycle ' + ct.toFixed(1) + '.';
      else if (st.n === 0) msg.textContent = 'Start with 100 copies. Press Run and watch the copies, then the signal.';
      else msg.textContent = st.eff === 100 ? 'Copies double every cycle, but the signal stays near zero until there are billions of them.' : 'Each cycle adds ' + st.eff + '% more copies, so growth is slower than doubling.';
    }
    function stop() { clearInterval(st.timer); st.timer = null; $('#cy-play', host).textContent = '▶ Run'; }
    function tick() { if (st.n >= 40) { stop(); return; } st.n++; draw(); S.labs.cycles = true; save(); }
    $('#cy-play', host).addEventListener('click', function () {
      if (st.timer) { stop(); return; }
      if (st.n >= 40) st.n = 0;
      $('#cy-play', host).textContent = '❚❚ Pause';
      if (reduce) { st.n = 40; draw(); stop(); return; }
      st.timer = setInterval(tick, 160);
    });
    $('#cy-step', host).addEventListener('click', function () { stop(); tick(); });
    $('#cy-reset', host).addEventListener('click', function () { stop(); st.n = 0; draw(); });
    host.addEventListener('click', function (e) { var b = e.target.closest('[data-e]'); if (!b) return; st.eff = +b.getAttribute('data-e'); $$('[data-e]', host).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); stop(); st.n = 0; draw(); });
    draw();
    host.cleanup = stop;
  }

  function simWidget(host, mode, labKey) {
    var d = document.createElement('div'); d.className = 'card sim-card'; host.appendChild(d);
    P.mountSim(d, { mode: mode, lock: true });
    var svg = $('svg', d); if (svg && !reduce) { svg.classList.add('wipe'); setTimeout(function () { svg.classList.remove('wipe'); }, 1300); }
    d.addEventListener('input', function () { if (!S.labs[labKey]) { S.labs[labKey] = true; save(); refreshRail(); } });
  }

  function quizWidget(host) {
    var html = '', i;
    C.quiz.forEach(function (q, qi) {
      html += '<div class="qcard" data-q="' + q.id + '"><span class="qn">Question ' + (qi + 1) + ' of ' + C.quiz.length + '</span><p class="qt" id="q-' + q.id + '">' + rich(q.q) + '</p>' +
        '<div class="opts" role="radiogroup" aria-labelledby="q-' + q.id + '">' + q.opts.map(function (o, oi) { return '<button type="button" role="radio" aria-checked="false" data-o="' + oi + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
        '<div class="why" hidden></div></div>';
    });
    html += '<div class="card" id="q-sum"></div>';
    host.innerHTML = html;
    /* A wrong pick marks only that option and keeps the answer hidden, so a second try is real practice.
       The answer and explanation appear on a correct pick, after two misses, or when the learner asks. */
    var MAX_MISSES = 2;
    function paintQ(card, q) {
      var a = S.answers[q.id], misses = S.tries[q.id] || [], settled = a !== undefined, why = $('.why', card);
      if (!settled && !misses.length) return;
      $$('.opts button', card).forEach(function (b, bi) {
        var missed = misses.indexOf(bi) >= 0, isRight = settled && bi === q.correct;
        b.setAttribute('aria-checked', String(bi === a || missed)); b.classList.toggle('right', isRight); b.classList.toggle('wrong', missed);
        b.disabled = settled || missed; b.setAttribute('data-mark', isRight ? '✓' : (missed ? '▲' : ''));
      });
      why.hidden = false; why.setAttribute('role', 'status'); why.tabIndex = -1;
      if (!settled) { why.innerHTML = '<strong>▲ Not quite.</strong> Look again and try another option. <button type="button" class="btn ghost" data-reveal="' + q.id + '">Show the answer</button>'; return; }
      var lead = S.rev[q.id] ? 'The answer is shown below. ' : (a === q.correct ? '✓ Correct. ' : '');
      why.innerHTML = '<strong>' + lead + '</strong>' + rich(q.why);
    }
    function summary() {
      var n = C.quiz.length, right = C.quiz.filter(function (q) { return S.first[q.id] === q.correct; }).length, done = C.quiz.filter(function (q) { return S.answers[q.id] !== undefined; }).length;
      var objDone = C.meta.objectives.map(function (o, oi) { var qs = C.quiz.filter(function (q) { return q.obj === oi; }); return qs.length && qs.every(function (q) { return S.answers[q.id] === q.correct && !S.rev[q.id]; }); });
      $('#q-sum', host).innerHTML = '<h3>Where you are</h3><p class="score"><strong>' + right + ' of ' + n + ' right the first time</strong> <span class="meta">' + (done < n ? (n - done) + ' to go' : 'All answered') + '</span></p>' +
        '<ol class="objectives objs">' + C.meta.objectives.map(function (o, oi) { return '<li class="' + (objDone[oi] ? 'is-done' : '') + '">' + esc(o) + '</li>'; }).join('') + '</ol>';
    }
    $$('.qcard', host).forEach(function (card) { paintQ(card, C.quiz.filter(function (q) { return q.id === card.dataset.q; })[0]); });
    summary();
    host.addEventListener('click', function (e) {
      var card = e.target.closest('.qcard'); if (!card) return;
      var q = C.quiz.filter(function (x) { return x.id === card.dataset.q; })[0];
      var b = e.target.closest('[data-o]'), rv = e.target.closest('[data-reveal]');
      if (rv) { S.answers[q.id] = q.correct; S.rev[q.id] = true; save(); paintQ(card, q); summary(); refreshRail(); $('.why', card).focus({ preventScroll: true }); return; }
      if (!b || b.disabled) return;
      var a = +b.getAttribute('data-o'); if (S.first[q.id] === undefined) S.first[q.id] = a;
      if (a === q.correct) S.answers[q.id] = a;
      else { S.tries[q.id] = (S.tries[q.id] || []).concat(a); if (S.tries[q.id].length >= MAX_MISSES) { S.answers[q.id] = q.correct; S.rev[q.id] = true; } }
      save(); paintQ(card, q); summary(); refreshRail(); $('.why', card).focus({ preventScroll: true });
    });
    /* arrow keys move between the options of a question instead of leaving the step */
    host.addEventListener('keydown', function (e) {
      var g = e.target.closest('[role=radiogroup]'); if (!g || ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].indexOf(e.key) < 0) return;
      var items = $$('button[role=radio]:not(:disabled)', g), at = items.indexOf(e.target); if (at < 0) return;
      e.preventDefault(); e.stopPropagation(); items[(at + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length].focus();
    });
  }

  function sourcesWidget(host) {
    var meta = C.meta;
    host.innerHTML = '<p class="verify">Last reviewed <strong>' + esc(meta.lastReviewed) + '</strong>. Reviewed by: <strong>' + esc(meta.reviewedBy) + '</strong>. Each reference below was looked up in PubMed or on the publisher\'s site on ' + esc(meta.verifiedOn) + ', and checked against the sentence it supports.</p>' +
      '<ol class="src-list">' + order.map(function (id) {
        var r = C.refs[id], au = r.authors.replace(/\.$/, ''), warn = /supersed|replaced/i.test(r.status) && !/current/i.test(r.status);
        return '<li id="src-' + id + '"><span class="n">' + num(id) + '</span><span class="ttl">' + esc(r.title) + '</span><div class="meta">' + esc(au) + '. <em>' + esc(r.journal) + '</em>, ' + esc(r.year) + '.</div>' +
          '<div class="meta"><span class="badge' + (warn ? ' warn' : '') + '">' + esc(r.status) + '</span>' + (r.open ? 'Open access · ' : '') + (r.pmid ? 'PMID ' + esc(r.pmid) + ' · ' : '') + '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">Open the source</a></div>' +
          '<div class="meta">Supports: ' + esc(r.supports) + '</div></li>';
      }).join('') + '</ol>' +
      '<div class="callout"><strong>Guideline versions this lesson relies on</strong>' + meta.versions.map(esc).join('<br>') + '</div>' +
      '<p class="verify">This lesson teaches principles and one idealized simulator. It does not replace your laboratory\'s validated procedure.</p>';
  }

  /* ---------- paging ---------- */
  function refreshRail() {
    railChips.forEach(function (b, i) {
      b.classList.toggle('is-seen', i !== cur && S.seen.indexOf(i) >= 0);
      if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.setAttribute('aria-label', 'Step ' + (i + 1) + ' of ' + steps.length + ': ' + steps[i].label + (i === cur ? ', current' : (S.seen.indexOf(i) >= 0 ? ', visited' : '')));
    });
    railBar.style.width = ((cur + 1) / steps.length * 100) + '%';
  }
  function go(i, user) {
    i = Math.max(0, Math.min(steps.length - 1, i));
    var prev = view.querySelector('.cycles'); if (prev && prev.parentNode.cleanup) prev.parentNode.cleanup();
    stopSpeech();
    cur = i; if (S.seen.indexOf(i) < 0) S.seen.push(i); S.pos = i; save();
    var st = steps[i];
    view.className = ''; view.innerHTML = '<div class="step-view"><h2 tabindex="-1" id="step-h">' + esc(st.title) + '</h2>' + tutorCard(st) + (st.widgetFirst ? '<div id="widget"></div><div class="body">' + rich(st.body || '') + '</div>' : '<div class="body">' + rich(st.body || '') + '</div><div id="widget"></div>') + '</div>';
    var host = $('#widget');
    if (st.widget === 'cycles') cyclesWidget(host);
    else if (st.widget === 'sim1') simWidget(host, 'single', 'sim1');
    else if (st.widget === 'sim2') simWidget(host, 'series', 'sim2');
    else if (st.widget === 'quiz') quizWidget(host);
    else if (window.LESSON_WIDGETS && window.LESSON_WIDGETS[st.widget]) window.LESSON_WIDGETS[st.widget](host, st, P);
    else if (st.widget === 'sources') sourcesWidget(host);
    wireTutor(st);
    refreshRail();
    foot.back.textContent = '← Back'; foot.back.disabled = i === 0;
    foot.next.textContent = i < steps.length - 1 ? 'Next: ' + steps[i + 1].label + ' →' : 'Finish and return to the curriculum';
    foot.count.textContent = (i + 1) + ' of ' + steps.length + ' · ' + st.label;
    if (i === steps.length - 1) { foot.next.onclick = function () { S.done = true; save(); location.href = 'index.html#curriculum'; }; } else { foot.next.onclick = function () { go(cur + 1, true); }; }
    try { history.replaceState(null, '', '#' + st.key); } catch (e) { /* file origins may refuse */ }
    document.title = st.label + ' · ' + C.meta.title + ' · Molecular Pathology Curriculum';
    if (user) { var top = $('.lesson-top').getBoundingClientRect().bottom + window.scrollY - 70; window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' }); $('#step-h').focus({ preventScroll: true }); }
  }

  /* ---------- citation popover ---------- */
  var pop = $('#cite-pop'), popFor = null;
  function closePop(restore) { pop.hidden = true; if (popFor) { popFor.setAttribute('aria-expanded', 'false'); if (restore === true) popFor.focus(); } popFor = null; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.cite button');
    if (!b) { if (!e.target.closest('#cite-pop')) closePop(); return; }
    if (popFor === b) { closePop(); return; }
    closePop(); popFor = b; b.setAttribute('aria-expanded', 'true');
    var id = b.getAttribute('data-ref'), r = C.refs[id], n = num(id);
    pop.innerHTML = '<b>Reference ' + n + '</b><span>' + esc(r.authors.replace(/\.$/, '')) + '. ' + esc(r.title) + ' <em>' + esc(r.journal) + '</em>, ' + esc(r.year) + '.</span><br><span class="meta small">' + esc(r.status) + '</span><br><a href="' + esc(r.url) + '" target="_blank" rel="noopener">Open the source</a> · <a href="#" data-jump="' + id + '">All sources</a>';
    pop.hidden = false;
    var rc = b.getBoundingClientRect(), w = pop.offsetWidth;
    pop.style.left = Math.max(12, Math.min(window.scrollX + rc.left, window.scrollX + document.documentElement.clientWidth - w - 12)) + 'px';
    var below = rc.bottom + 8 + pop.offsetHeight < window.innerHeight;
    pop.style.top = (window.scrollY + (below ? rc.bottom + 8 : Math.max(8, rc.top - pop.offsetHeight - 8))) + 'px';
    pop.tabIndex = -1; pop.focus({ preventScroll: true });
  });
  pop.addEventListener('click', function (e) {
    var j = e.target.closest('[data-jump]'); if (!j) return; e.preventDefault();
    var id = j.getAttribute('data-jump'); closePop(); go(steps.length - 1, true);
    setTimeout(function () { var li = $('#src-' + id); if (li) { li.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); li.classList.add('is-flash'); } }, 350);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePop(true);
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.metaKey || e.ctrlKey || e.altKey || tag === 'input' || tag === 'textarea' || tag === 'select' || $('#tour').open) return;
    if (e.target.closest && e.target.closest('[role=radiogroup],[role=radio],[role=slider],.seg,[contenteditable]')) return;
    if (e.key === 'ArrowRight') go(cur + 1, true); else if (e.key === 'ArrowLeft') go(cur - 1, true);
  });

  /* ---------- first-run tour ---------- */
  var tour = $('#tour'), ti = 0;
  var TOUR = [
    ['▤', 'One step at a time', 'This lesson takes about ' + C.meta.minutes + ' minutes in ' + steps.length + ' short steps. The row of steps at the top shows where you are. Use Next and Back' + (matchMedia('(pointer:coarse)').matches ? '.' : ', or the arrow keys.')],
    ['✦', 'Your tutor is beside you', 'Each step opens with a short note from a tutor: what the step is for, what to do with the controls, and a question to think about before you reveal the answer. Hide it or have it read aloud whenever you like.'],
    ['◎', 'Try things. You cannot break anything', 'The sliders and the cycle player are a safe simulator. Change one thing at a time and watch what moves. The check questions come after you have played with it.'],
    ['①', 'Every claim has a source', 'The small numbered tags open the reference behind a statement. The last step lists every source with its year, a link and whether it is current.'],
    ['⟲', 'Pick up where you left off', 'Your place and your answers are kept in this browser only. Nothing is sent anywhere. Press the ? button any time to see this tour again.']
  ];
  function paintTour() {
    var t = TOUR[ti];
    tour.innerHTML = '<div class="tour-in" aria-live="polite"><span class="ico" aria-hidden="true">' + t[0] + '</span><h2 id="tour-t">' + esc(t[1]) + '</h2><p>' + esc(t[2]) + '</p>' +
      '<div class="dots" aria-hidden="true">' + TOUR.map(function (_, i) { return '<i class="' + (i === ti ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="row"><button type="button" class="btn ghost" id="tour-skip">' + (ti === TOUR.length - 1 ? 'Close' : 'Skip tour') + '</button><button type="button" class="btn primary" id="tour-next">' + (ti === TOUR.length - 1 ? 'Start the lesson' : 'Next') + '</button></div></div>';
    $('#tour-next').addEventListener('click', function () { if (ti === TOUR.length - 1) tour.close(); else { ti++; paintTour(); $('#tour-next').focus(); } });
    $('#tour-skip').addEventListener('click', function () { tour.close(); });
  }
  function openTour() { ti = 0; paintTour(); if (!tour.open) tour.showModal(); $('#tour-next').focus(); }
  tour.addEventListener('close', function () { S.tour = true; try { localStorage.setItem(TOUR_KEY, '1'); } catch (e) { /* ignore */ } save(); });
  $('#tour-btn').addEventListener('click', openTour);

  /* ---------- theme (shares the choice made on the curriculum pages) ---------- */
  function setTheme(t) { document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('proto-theme-quiet', t); } catch (e) { /* ignore */ } $$('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', String(t === 'dark')); }); }
  var savedTheme = null; try { savedTheme = localStorage.getItem('proto-theme-quiet'); } catch (e) { /* ignore */ }
  setTheme(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $$('[data-theme-toggle]').forEach(function (b) { b.addEventListener('click', function () { setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); }); });

  /* ---------- start ---------- */
  function syncTopHeight() { var t = $('.top'); if (t) document.documentElement.style.setProperty('--top-h', t.offsetHeight + 'px'); }
  syncTopHeight(); window.addEventListener('resize', syncTopHeight);
  shell();
  var fromHash = steps.map(function (s) { return s.key; }).indexOf(location.hash.slice(1));
  go(fromHash >= 0 ? fromHash : Math.min(S.pos || 0, steps.length - 1), false);
  document.title = C.meta.title + ' · Molecular Pathology Curriculum';
  if (!S.tour) setTimeout(openTour, 500);
})();
