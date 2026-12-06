/* S6 widgets: indeterminate-nodule molecular result reader. Six synthetic reports from a fictional laboratory and a fictional
   panel ("SynThyro"). The learner reads each report, names the result pattern, picks the next step, then checks against a key.
   Everything here is invented: report IDs, allele fractions and counts. Gene names and hotspots are generic textbook examples,
   not a real patient. No patient data. The pattern table and the next-step table are the lesson's own teaching conventions,
   built on the sources named in the lesson text; they are not a laboratory rule.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix s6-. Pure logic is exposed as window.S6_TEST. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- pure logic ---------- */
  var RAS_GENES = ['NRAS', 'HRAS', 'KRAS'];

  /* Pattern of one alteration. Order of strength used by the lab: medullary > driver > rasLike > other. */
  function patternOf(alt) {
    if (!alt) return 'other';
    if (alt.gene === 'RET' && alt.change === 'p.Met918Thr') return 'medullary';
    if (alt.gene === 'BRAF' && alt.change === 'p.Val600Glu') return 'driver';
    if (alt.type === 'fusion') return 'driver';
    if (RAS_GENES.indexOf(alt.gene) >= 0 && /^p\.(Gly12|Gly13|Gln61)/.test(alt.change || '')) return 'rasLike';
    if (alt.gene === 'BRAF' && alt.change === 'p.Lys601Glu') return 'rasLike';
    return 'other';
  }
  var RANK = { medullary: 4, driver: 3, rasLike: 2, other: 1, none: 0 };
  function topPattern(alts) {
    var best = 'none';
    (alts || []).forEach(function (a) { var p = patternOf(a); if (RANK[p] > RANK[best]) best = p; });
    return best;
  }

  /* Tier of the whole report. */
  function tierOf(c) {
    if (c.call === 'noninformative') return 'nonInf';
    if (c.call === 'negative') return c.us === 'high' ? 'discordant' : 'neg';
    var p = topPattern(c.alts);
    if (p === 'medullary') return 'medullary';
    if (p === 'driver') return 'driver';
    if (p === 'rasLike') return 'rasLike';
    return 'otherPos';
  }
  var ACTION_OF_TIER = { neg: 'surveil', discordant: 'usLed', nonInf: 'repeat', rasLike: 'lobectomy', driver: 'surgery', medullary: 'medullary', otherPos: 'usLed' };
  function actionOf(c) { return ACTION_OF_TIER[tierOf(c)]; }

  var TIERS = [
    { id: 'neg', label: 'Negative result' },
    { id: 'discordant', label: 'Negative result that does not fit the ultrasound' },
    { id: 'nonInf', label: 'Not interpretable' },
    { id: 'rasLike', label: 'Positive: RAS-like pattern' },
    { id: 'driver', label: 'Positive: BRAF V600E-like or fusion pattern' },
    { id: 'medullary', label: 'Positive: medullary pattern (RET Met918Thr)' }
  ];
  var ACTIONS = [
    { id: 'surveil', label: 'Surveillance with ultrasound' },
    { id: 'usLed', label: 'Decide on ultrasound and cytology; do not let the test downgrade' },
    { id: 'repeat', label: 'Repeat the aspiration' },
    { id: 'lobectomy', label: 'Discuss diagnostic lobectomy' },
    { id: 'surgery', label: 'Discuss surgery for probable carcinoma' },
    { id: 'medullary', label: 'Calcitonin work-up and genetics referral' }
  ];

  function score(c, ans) {
    var t = tierOf(c), a = actionOf(c);
    var tierOk = ans.tier === t, actOk = ans.action === a;
    return { tier: t, action: a, tierOk: tierOk, actionOk: actOk, points: (tierOk ? 1 : 0) + (actOk ? 1 : 0), complete: !!(ans.tier && ans.action) };
  }
  function total(cases, answers) {
    return cases.reduce(function (n, c, i) { return n + (answers[i] ? score(c, answers[i]).points : 0); }, 0);
  }

  /* Cautions shown with the key; each is a logic check, not a clinical rule. */
  function cautions(c) {
    var out = [];
    if (c.call === 'positive' && c.us === 'high') out.push('Ultrasound is already high suspicion: in the UCLA cohort a positive result added little to the malignancy rate in that group, so the report should not be read as new information.');
    if (c.call === 'negative' && c.us === 'high') out.push('Negative result with a high-suspicion ultrasound: the test does not rule out a nodule the imaging already worries about.');
    if (c.call === 'positive' && c.alts && c.alts.length > 1) out.push('More than one alteration: the lab reads the strongest pattern; co-occurring changes are not weighted here.');
    if (c.call === 'noninformative') out.push('A result with no call is not a negative result.');
    return out;
  }

  /* ---------- cases (synthetic) ---------- */
  var CASES = [
    { id: 'S6-A', cyto: 'Bethesda III', us: 'lowint', call: 'negative', alts: [],
      note: 'Report SYN-0417. Adequate sample. "SynThyro" panel: negative. No alteration reported. Median nodule size in this synthetic series: 2.0 cm.',
      why: 'Negative result, low or intermediate suspicion on ultrasound, cytology only indeterminate: the pattern in which published data support surveillance. In the prospective multicenter study the negative predictive value was 97% at a 28% cancer or NIFTP prevalence; the missed cancers were low risk.' },
    { id: 'S6-B', cyto: 'Bethesda IV', us: 'lowint', call: 'positive', alts: [{ gene: 'BRAF', change: 'p.Val600Glu', type: 'snv', vaf: 31 }],
      note: 'Report SYN-0522. Adequate sample. Positive. BRAF p.Val600Glu, allele fraction 31% (synthetic).',
      why: 'BRAF V600E in an indeterminate nodule is the textbook papillary carcinoma driver. The lesson treats it as a high-probability pattern: the prospective study reported cancer probabilities of 59% to 100% across groups of alterations, so a driver pattern is a reason to discuss surgery, not a diagnosis.' },
    { id: 'S6-C', cyto: 'Bethesda IV', us: 'lowint', call: 'positive', alts: [{ gene: 'NRAS', change: 'p.Gln61Arg', type: 'snv', vaf: 44 }],
      note: 'Report SYN-0633. Adequate sample. Positive. NRAS p.Gln61Arg, allele fraction 44% (synthetic). No other alteration.',
      why: 'A RAS-like change marks a neoplasm, but not necessarily a carcinoma: in one single-centre series of 69 nodules with RAS or BRAF K601E, risk of malignancy was 45%, the risk of surgical disease (carcinoma, NIFTP or similar) 75%, and most carcinomas were follicular-variant papillary. That supports a lobectomy conversation, and it keeps NIFTP on the list.' },
    { id: 'S6-D', cyto: 'Bethesda III', us: 'high', call: 'negative', alts: [],
      note: 'Report SYN-0701. Adequate sample. Negative. The ultrasound report for this synthetic nodule says high suspicion (irregular margins, taller than wide).',
      why: 'In a prospective UCLA cohort the tests had limited value in ATA high-suspicion nodules, so a negative result is not enough to override the imaging (the study reports figures for positive results; extending the caution to a negative result is the lesson\'s inference). The next step is decided on ultrasound and cytology.' },
    { id: 'S6-E', cyto: 'Bethesda IV', us: 'lowint', call: 'positive', alts: [{ gene: 'RET', change: 'p.Met918Thr', type: 'snv', vaf: 38 }],
      note: 'Report SYN-0815. Adequate sample. Positive. RET p.Met918Thr, allele fraction 38% (synthetic). The panel cannot say whether the change is germline or somatic.',
      why: 'RET Met918Thr is a recognised medullary carcinoma change (lesson teaching convention; the MTC guideline was read at abstract level only). The follicular-cell panel was not designed around it, so the next step is a calcitonin work-up and a genetics referral, since a tumor-only result cannot separate somatic from germline.' },
    { id: 'S6-F', cyto: 'Bethesda III', us: 'lowint', call: 'noninformative', alts: [],
      note: 'Report SYN-0902. The laboratory could not generate a call: sample quality below the panel\'s acceptance limit (synthetic).',
      why: 'No call is not a negative call. The lesson convention is to repeat the aspiration. A real laboratory has its own policy for failed samples.' }
  ];

  /* ---------- styles ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.s6-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.s6-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.s6-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s6-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.s6-tabs button.done::after{content:" ✓"}' +
    '.s6-head{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.s6-rep{border:1px solid var(--line-strong);border-radius:var(--radius-sm);padding:12px 14px;margin:8px 0 14px;background:var(--bg);font-size:15px}' +
    '.s6-rep dl{margin:0;display:grid;grid-template-columns:max-content 1fr;gap:4px 14px}.s6-rep dt{color:var(--muted);font-size:13px}.s6-rep dd{margin:0}' +
    '.s6-rep p{margin:8px 0 0}' +
    '.s6-q{margin:12px 0 4px;font-weight:600;font-size:15px}' +
    '.s6-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.s6-seg button{min-height:44px;padding:6px 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer;text-align:left}' +
    '.s6-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.s6-seg button:disabled{cursor:default;opacity:.8}' +
    '.s6-seg button:focus-visible,.s6-tabs button:focus-visible,.s6-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.s6-act{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 10px}' +
    '.s6-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s6-act button.s6-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.s6-act button:disabled{opacity:.5;cursor:default}' +
    '.s6-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.s6-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.s6-key p{margin:6px 0}.s6-key ul{margin:6px 0;padding-left:20px}' +
    '.s6-ok{color:var(--good);font-weight:600}.s6-bad{color:var(--warn);font-weight:600}' +
    '.s6-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  /* ---------- widget ---------- */
  var USLABEL = { lowint: 'low or intermediate suspicion', high: 'high suspicion' };
  function altText(a) { return a.gene + ' ' + a.change + (a.type === 'fusion' ? ' (fusion)' : '') + ', allele fraction ' + a.vaf + '%'; }

  function lab(host) {
    var cur = 0, answers = CASES.map(function () { return {}; }), checked = CASES.map(function () { return false; });
    host.innerHTML = '<div class="s6-lab" id="s6-root"></div>';
    var root = host.querySelector('#s6-root');

    function group(label, opts, key, chosen, locked) {
      return '<p class="s6-q" id="s6-q-' + key + '">' + esc(label) + '</p><div class="s6-seg" role="group" aria-labelledby="s6-q-' + key + '">' +
        opts.map(function (o) { return '<button type="button" data-k="' + key + '" data-v="' + o.id + '" aria-pressed="' + (chosen === o.id) + '"' + (locked ? ' disabled' : '') + '>' + esc(o.label) + '</button>'; }).join('') + '</div>';
    }
    function render() {
      var c = CASES[cur], ans = answers[cur], locked = checked[cur];
      var h = '<div class="s6-tabs" role="group" aria-label="Reports">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">Report ' + (i + 1) + '</button>';
      }).join('') + '</div>';
      h += '<p class="s6-head">Report ' + (cur + 1) + ' of ' + CASES.length + ' · ' + esc(c.id) + ' · synthetic</p>';
      h += '<div class="s6-rep"><dl><dt>Cytology</dt><dd>' + esc(c.cyto) + '</dd><dt>Ultrasound</dt><dd>' + esc(USLABEL[c.us]) + '</dd><dt>Panel call</dt><dd>' + esc(c.call) + '</dd>' +
        '<dt>Alterations</dt><dd>' + (c.alts.length ? c.alts.map(function (a) { return esc(altText(a)); }).join('; ') : 'none reported') + '</dd></dl><p>' + esc(c.note) + '</p></div>';
      h += group('1. What pattern does this report show?', TIERS, 'tier', ans.tier, locked);
      h += group('2. What is the next step in this lesson\'s convention?', ACTIONS, 'action', ans.action, locked);
      h += '<div class="s6-act"><button type="button" class="s6-go" data-act="check"' + ((locked || !(ans.tier && ans.action)) ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this report</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next report →</button>' : '') + '</div>';
      h += '<div id="s6-fb" aria-live="polite"></div><p class="s6-note" id="s6-score" aria-live="polite">' + scoreLine() + '</p>';
      root.innerHTML = h;
      if (locked) feedback();
    }
    function scoreLine() {
      var done = checked.filter(Boolean).length;
      var pts = CASES.reduce(function (n, c, i) { return n + (checked[i] ? score(c, answers[i]).points : 0); }, 0);
      return done ? 'Checked so far: ' + pts + ' of ' + (done * 2) + ' points on ' + done + ' of ' + CASES.length + ' reports.' : 'Pick a pattern and a next step, then check.';
    }
    function lbl(list, id) { return list.filter(function (x) { return x.id === id; })[0].label; }
    function feedback() {
      var c = CASES[cur], s = score(c, answers[cur]), cs = cautions(c);
      var h = '<div class="s6-key"><h4>Key</h4>' +
        '<p>Pattern: <b class="' + (s.tierOk ? 's6-ok' : 's6-bad') + '">' + esc(lbl(TIERS, s.tier)) + '</b> (' + (s.tierOk ? 'you matched it' : 'you chose: ' + esc(lbl(TIERS, answers[cur].tier))) + ').</p>' +
        '<p>Next step: <b class="' + (s.actionOk ? 's6-ok' : 's6-bad') + '">' + esc(lbl(ACTIONS, s.action)) + '</b> (' + (s.actionOk ? 'you matched it' : 'you chose: ' + esc(lbl(ACTIONS, answers[cur].action))) + ').</p>' +
        '<p>' + esc(c.why) + '</p>' + (cs.length ? '<ul>' + cs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
        '<p class="s6-note">The key is one defensible answer under the lesson\'s pattern and next-step tables, not a laboratory or clinical rule.</p></div>';
      root.querySelector('#s6-fb').innerHTML = h;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-k')) {
        var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
        answers[cur][k] = answers[cur][k] === v ? undefined : v;
        render(); var again = root.querySelector('[data-k="' + k + '"][data-v="' + v + '"]'); if (again) again.focus(); return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); var fb = root.querySelector('#s6-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { answers[cur] = {}; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    /* Arrow keys move between options inside a group and must not turn the lesson page. */
    root.addEventListener('keydown', function (e) {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
      e.stopPropagation();
      var b = e.target.closest && e.target.closest('.s6-seg button'); if (!b) return;
      var sibs = Array.prototype.slice.call(b.parentNode.querySelectorAll('button'));
      var i = sibs.indexOf(b), d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
      var n = sibs[(i + d + sibs.length) % sibs.length]; if (n) { e.preventDefault(); n.focus(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { s6lab: function (host) { lab(host); } };
  window.S6_TEST = { patternOf: patternOf, topPattern: topPattern, tierOf: tierOf, actionOf: actionOf, score: score, total: total, cautions: cautions, CASES: CASES, TIERS: TIERS, ACTIONS: ACTIONS };
})();
