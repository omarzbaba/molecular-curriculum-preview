/* D6 widgets: the tiering workbench, in three parts.
   Part 1 adds oncogenicity criteria into points and a class. Part 2 assigns an AMP-style tier and level from a small evidence table
   and lets the learner edit the table to see the tier move with tumour type. Part 3 decides what a finding needs before it can be tiered.
   Everything is invented: genes KINA, GRWF2, TSUP1, HOMR, EPIX; drugs K and G; tumour types carcinoma A, carcinoma B, sarcoma C. No patient data.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix d6-.
   Explanations below repeat only rules that the lab step body already cites; the engine does not number citations inside widgets. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.d6-tab{width:100%;border-collapse:collapse;font-size:14px;max-width:72ch;margin:10px 0}' +
    '.d6-tab th,.d6-tab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.d6-tab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.d6-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.d6-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}' +
    '.d6-tabs .btn{min-height:40px;padding:0 14px;font-size:14px}' +
    '.d6-tabs .btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.d6-h{margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.d6-id{font:600 16px var(--font-mono,monospace);margin:2px 0 6px;word-break:break-word}' +
    '.d6-note{font-size:13px;color:var(--muted);margin:8px 0 0}' +
    '.d6-row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.d6-row .btn{min-height:40px;padding:0 14px;font-size:14px}' +
    '.d6-row .btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.d6-items{display:grid;gap:8px;margin:10px 0;padding:0;list-style:none}' +
    '.d6-item{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line-strong);border-radius:var(--radius-sm);padding:10px 12px;cursor:pointer;font-size:15px}' +
    '.d6-item input{margin-top:4px;min-width:18px;min-height:18px}' +
    '.d6-item.is-bad{border-color:var(--warn);border-width:2px}.d6-item.is-ok{border-color:var(--good);border-width:2px}' +
    '.d6-code{font:600 12px var(--font-mono,monospace);border:1px solid var(--line-strong);border-radius:999px;padding:1px 8px;white-space:nowrap}' +
    '.d6-total{display:flex;flex-wrap:wrap;gap:14px;align-items:baseline;margin:10px 0;font-size:15px}' +
    '.d6-total b{font:600 26px var(--font-display);font-variant-numeric:tabular-nums}' +
    '.d6-view{border-left:3px solid var(--line-strong);padding:6px 12px;margin:12px 0 0;font-size:15px;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0}' +
    '.d6-view b{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}' +
    '.d6-opts{display:grid;gap:8px;margin-top:8px}' +
    '.d6-opt{display:block;width:100%;text-align:left;min-height:44px;padding:10px 14px;border-radius:12px;border:1px solid var(--line-strong);background:transparent;cursor:pointer;font:inherit;color:var(--text);line-height:1.4}' +
    '.d6-opt[disabled]{cursor:default}.d6-opt.is-pick{border-width:2px;border-color:var(--text)}.d6-opt.is-right{border-width:2px;border-color:var(--good)}' +
    '.d6-nav{display:flex;justify-content:space-between;gap:10px;margin-top:14px}' +
    '.d6-ed{display:grid;gap:10px 18px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin:10px 0}' +
    '.d6-ed label{display:grid;gap:4px;font-size:13px;color:var(--muted)}' +
    '.d6-ed select,.d6-sel{min-height:44px;font:600 14px var(--font-body);padding:0 10px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);max-width:100%}' +
    '.d6-res{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin:10px 0}' +
    '.d6-res div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;font-size:14px}' +
    '.d6-res b{display:block;font:600 20px var(--font-display);margin:2px 0}';
  document.head.appendChild(style);

  /* ---------- shared rules ---------- */
  function classOf(total) {
    if (total >= 10) return 'Oncogenic';
    if (total >= 6) return 'Likely Oncogenic';
    if (total >= 0) return 'VUS';
    if (total >= -6) return 'Likely Benign';
    return 'Benign';
  }
  var sum = function (xs) { return xs.reduce(function (a, b) { return a + b; }, 0); };
  var signed = function (n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); };

  /* ---------- Part 1: oncogenicity points ---------- */
  var ONCO = [
    { id: 'KINA p.Leu600Glu', key: 'Oncogenic', items: [
      { t: 'This amino-acid position has 140 samples in a hotspot resource, and this exact change is in 120 of them.', code: 'OS3', pts: 4, ok: true },
      { t: 'Replicated functional studies show the change switches the kinase on.', code: 'OS2', pts: 4, ok: true },
      { t: 'The change lies in the kinase activation segment, a critical part of the domain.', code: 'OM1', pts: 2, ok: false, why: 'OM1 cannot be used when OS3 applies.' },
      { t: 'The change is absent from the population database.', code: 'OP4', pts: 1, ok: true },
      { t: 'A conservation score and a missense predictor both support a damaging effect.', code: 'OP1', pts: 1, ok: true },
      { t: 'A third predictor, trained on the same data as the second, also says damaging.', code: 'OP1 again', pts: 1, ok: false, why: 'OP1 is used once. Tools that share inputs are not independent.' }
    ], expl: 'Counting items: OS3 (+4), OS2 (+4), OP4 (+1), OP1 (+1) = 10, which is Oncogenic. OM1 is excluded because OS3 applies, and the third predictor repeats OP1. If you missed OP4 the total is 9, Likely Oncogenic, one point short.' },
    { id: 'GRWF2 p.Ser310Pro', key: 'VUS', items: [
      { t: 'The change is absent from the population database.', code: 'OP4', pts: 1, ok: true },
      { t: 'A conservation score and a missense predictor both support a damaging effect.', code: 'OP1', pts: 1, ok: true },
      { t: 'The gene as a whole is mutated in 6% of carcinoma B samples in a catalogue.', code: 'no criterion', pts: 0, ok: false, why: 'Gene-level frequency is not a listed criterion. The hotspot criteria count samples at the position and the exact change.' }
    ], expl: 'Counting items: OP4 (+1) and OP1 (+1) = 2, which is a VUS (0 to 5). The gene-level frequency is not a criterion. A rare change with only supporting evidence stays a VUS.' },
    { id: 'KINA p.Val12Ile', key: 'Benign', items: [
      { t: 'The allele frequency is 8% in one of the five general continental populations.', code: 'SBVS1', pts: -8, ok: true },
      { t: 'A conservation score and a missense predictor both suggest no effect.', code: 'SBP1', pts: -1, ok: true },
      { t: 'The change is seen in 3 of 400 tumours of one type in a catalogue.', code: 'no criterion', pts: 0, ok: false, why: 'A tumour-catalogue count is not a benign criterion here. Presence in tumours does not make a change oncogenic either.' }
    ], expl: 'Counting items: SBVS1 (−8) and SBP1 (−1) = −9, which is Benign (−7 or lower). SBVS1 alone already reaches −8.' }
  ];

  function pointsPart(host) {
    var idx = 0, ticked = {}, checked = false;
    function draw() {
      var v = ONCO[idx];
      var picked = v.items.filter(function (_, i) { return ticked[idx + ':' + i]; });
      var total = sum(picked.map(function (x) { return x.pts; }));
      var html = '<div class="d6-row" role="group" aria-label="Choose a variant">' + ONCO.map(function (o, i) { return '<button type="button" class="btn ghost" data-v="' + i + '" aria-pressed="' + (i === idx) + '">Variant ' + (i + 1) + '</button>'; }).join('') + '</div>' +
        '<p class="d6-h">Part 1 · variant ' + (idx + 1) + ' of ' + ONCO.length + '</p><p class="d6-id">' + esc(v.id) + '</p>' +
        '<p>Tick only the statements that count under the rules. Then read the total and class.</p><ul class="d6-items">' +
        v.items.map(function (it, i) {
          var on = !!ticked[idx + ':' + i], cls = '';
          if (checked && on) cls = it.ok ? ' is-ok' : ' is-bad';
          return '<li><label class="d6-item' + cls + '"><input type="checkbox" data-i="' + i + '"' + (on ? ' checked' : '') + '><span><span class="d6-code">' + esc(it.code) + ' ' + esc(signed(it.pts)) + '</span> ' + esc(it.t) + (checked && on && !it.ok ? '<br><em>Does not count: ' + esc(it.why) + '</em>' : '') + '</span></label></li>';
        }).join('') + '</ul>' +
        '<div class="d6-total"><span>Total of ticked items</span><b>' + signed(total) + '</b><span>Class: <strong>' + classOf(total) + '</strong></span></div>' +
        '<p><button type="button" class="btn primary" data-check>Check my answer</button></p><div id="d6-pt-out" aria-live="polite"></div>';
      host.innerHTML = html;
      if (checked) result(v, picked, total);
    }
    function result(v, picked, total) {
      var bad = picked.filter(function (x) { return !x.ok; });
      var right = classOf(total) === v.key && bad.length === 0;
      host.querySelector('#d6-pt-out').innerHTML = '<div class="d6-view"><b>' + (right ? 'Right' : 'Not yet') + '</b>' +
        (right ? 'Class: ' + esc(v.key) + '. ' : bad.length ? 'You ticked ' + bad.length + ' item(s) that do not count. ' : 'Your class is ' + esc(classOf(total)) + ', but the key is ' + esc(v.key) + '. Look again at what you left unticked. ') + esc(v.expl) + '</div>';
    }
    host.addEventListener('click', function (e) {
      var vb = e.target.closest('[data-v]'); if (vb) { idx = +vb.getAttribute('data-v'); checked = false; draw(); return; }
      if (e.target.closest('[data-check]')) { checked = true; draw(); }
    });
    host.addEventListener('change', function (e) {
      var cb = e.target.closest('input[type=checkbox]'); if (!cb) return;
      ticked[idx + ':' + cb.getAttribute('data-i')] = cb.checked; checked = false; draw();
      var again = host.querySelector('input[data-i="' + cb.getAttribute('data-i') + '"]'); if (again) again.focus();
    });
    draw();
  }

  /* ---------- Part 2: tiers ---------- */
  var TUM = ['A', 'B', 'C'];
  var TNAME = { A: 'Carcinoma A', B: 'Carcinoma B', C: 'Sarcoma C' };
  var EVTXT = { none: 'No clinical evidence', case: 'Case reports only (exercise rule: Level D)', small: 'Investigational therapy, trial-inclusion biomarker or several small studies', well: 'Well-powered studies, experts agree, in this tumour type, no approval', approved: 'Approved and in guidelines for this tumour type (exercise: both)' };
  var EVORDER = ['none', 'case', 'small', 'well', 'approved'];
  var VAR = {
    kina600: { id: 'KINA p.Leu600Glu', cls: 'Oncogenic', ev: { A: 'approved', B: 'well', C: 'case' } },
    grwf20: { id: 'GRWF2 p.Arg20Cys', cls: 'Oncogenic', ev: { A: 'none', B: 'approved', C: 'none' } },
    tsup248: { id: 'TSUP1 p.Arg248Trp', cls: 'Oncogenic', ev: { A: 'none', B: 'none', C: 'none' } },
    grwf310: { id: 'GRWF2 p.Ser310Pro', cls: 'VUS', ev: { A: 'none', B: 'none', C: 'none' } },
    kina12: { id: 'KINA p.Val12Ile', cls: 'Benign', ev: { A: 'none', B: 'none', C: 'none' } }
  };
  var LABELS = ['Tier I, Level A', 'Tier I, Level B', 'Tier II, Level C', 'Tier II, Level D', 'Tier III', 'Tier IV'];

  /* Engine: highest level the evidence supports in one tumour type, using the lab step's rules. Returns an index into LABELS. */
  function tierIndex(cls, ev, t) {
    if (cls === 'Benign') return 5;
    if (cls === 'VUS') return 4;
    var own = ev[t], otherApproved = TUM.some(function (x) { return x !== t && ev[x] === 'approved'; });
    if (own === 'approved') return 0;
    if (own === 'well') return 1;
    if (own === 'small' || otherApproved) return 2;
    if (own === 'case') return 3;
    return 4;
  }

  var CASES = [
    { v: 'kina600', t: 'A', expl: 'Drug K is approved and in guidelines for carcinoma A. Either would be enough for Level A in Li\'s table; the exercise gives both. So Tier I, Level A.' },
    { v: 'kina600', t: 'B', expl: 'Carcinoma B has a well-powered trial with expert agreement but no approval: Level B. The approval in carcinoma A would give only Level C here, and the highest level the evidence supports wins.' },
    { v: 'kina600', t: 'C', expl: 'Sarcoma C has case reports only, which this exercise treats as Level D (its own rule, not Li\'s). But Drug K is approved in a different tumour type, which is Level C. The higher level wins: Tier II, Level C.' },
    { v: 'grwf20', t: 'A', expl: 'The only approval for GRWF2 p.Arg20Cys is in carcinoma B. For carcinoma A that is an approved therapy in a different tumour type: Tier II, Level C. It is not Level A, because the tier is for this tumour type.' },
    { v: 'tsup248', t: 'A', expl: 'TSUP1 p.Arg248Trp is oncogenic, but the table holds no therapy, diagnostic or prognostic evidence for it in any tumour type. By this lesson\'s convention that is Tier III. This is oncogenic but not actionable. The oncogenic class is still reported, separately.' },
    { v: 'grwf310', t: 'B', expl: 'GRWF2 p.Ser310Pro is a VUS (it scored 2 points in part 1). Drug G is approved in carcinoma B for a different variant, and under this exercise\'s convention that evidence does not transfer. Tier III. A VUS is not a basis for routine decisions.' },
    { v: 'kina12', t: 'A', expl: 'KINA p.Val12Ile scored −9 in part 1, which is Benign. Benign is Tier IV, whatever the tumour type.' }
  ];

  function decide(host, spec, state, onDone) {
    function draw() {
      var picked = state.picked;
      host.innerHTML = '<div class="d6-opts" role="radiogroup" aria-label="' + esc(spec.label) + '">' + spec.opts.map(function (o, i) {
        var cls = picked === null ? '' : (i === spec.right ? ' is-right' : (i === picked ? ' is-pick' : ''));
        return '<button type="button" role="radio" aria-checked="' + (picked === i) + '" class="d6-opt' + cls + '" data-o="' + i + '"' + (picked !== null ? ' disabled' : '') + '>' + esc(o) + '</button>';
      }).join('') + '</div>' + (picked === null ? '' : '<div class="d6-view" aria-live="polite"><b>' + (picked === spec.right ? 'Right' : 'Not quite: the key is ' + esc(spec.opts[spec.right])) + '</b>' + esc(spec.expl) + '</div>');
    }
    host.onclick = function (e) {
      var b = e.target.closest('[data-o]'); if (!b || state.picked !== null) return;
      state.picked = +b.getAttribute('data-o'); draw(); if (onDone) onDone(state.picked === spec.right);
    };
    draw();
  }

  function evidenceTable() {
    var rows = ['kina600', 'grwf20', 'tsup248', 'grwf310', 'kina12'].map(function (k) {
      var v = VAR[k];
      return '<tr><td><span class="d6-id" style="font-size:13px">' + esc(v.id) + '</span></td><td>' + esc(v.cls) + '</td>' +
        TUM.map(function (t) { return '<td>' + esc(EVTXT[v.ev[t]]) + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '<div style="overflow-x:auto"><table class="d6-tab"><caption class="d6-note" style="text-align:left;caption-side:top">Invented evidence table. Oncogenicity class is from part 1 or stated. Evidence is for the exact variant only (an exercise convention).</caption><thead><tr><th>Variant</th><th>Class</th>' +
      TUM.map(function (t) { return '<th>' + esc(TNAME[t]) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function tiersPart(host) {
    var n = 0, score = {}, states = CASES.map(function () { return { picked: null }; });
    host.innerHTML = evidenceTable() + '<div id="d6-case"></div><h3 style="margin:22px 0 6px;font-size:16px">Now change the evidence and watch the tier</h3><div id="d6-edit"></div>';
    var caseBox = host.querySelector('#d6-case');
    function drawCase() {
      var c = CASES[n], v = VAR[c.v], right = tierIndex(v.cls, v.ev, c.t);
      caseBox.innerHTML = '<p class="d6-h">Part 2 · case ' + (n + 1) + ' of ' + CASES.length + '</p><p class="d6-id">' + esc(v.id) + ' in ' + esc(TNAME[c.t]) + '</p>' +
        '<p>Oncogenicity class: <strong>' + esc(v.cls) + '</strong>. Which tier and level for this tumour type?</p><div id="d6-dec"></div>' +
        '<div class="d6-nav"><button type="button" class="btn ghost" data-nav="-1"' + (n === 0 ? ' disabled' : '') + '>Previous case</button><span class="d6-note" id="d6-sc"></span><button type="button" class="btn ghost" data-nav="1"' + (n === CASES.length - 1 ? ' disabled' : '') + '>Next case</button></div>';
      decide(caseBox.querySelector('#d6-dec'), { label: 'Tier and level', opts: LABELS, right: right, expl: c.expl }, states[n], function (ok) { score[n] = ok; tally(); });
      tally();
    }
    function tally() {
      var done = Object.keys(score).length, good = Object.keys(score).filter(function (k) { return score[k]; }).length;
      var el = caseBox.querySelector('#d6-sc'); if (el) el.textContent = good + ' right of ' + done + ' answered';
    }
    caseBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-nav]'); if (!b || b.disabled) return;
      n = Math.max(0, Math.min(CASES.length - 1, n + +b.getAttribute('data-nav'))); drawCase();
    });
    drawCase();
    editor(host.querySelector('#d6-edit'));
  }

  function editor(box) {
    var key = 'kina600', ev = Object.assign({}, VAR.kina600.ev);
    function draw() {
      var v = VAR[key];
      box.innerHTML = '<div class="d6-row" role="group" aria-label="Choose a variant">' + ['kina600', 'grwf20', 'tsup248'].map(function (k) { return '<button type="button" class="btn ghost" data-k="' + k + '" aria-pressed="' + (k === key) + '">' + esc(VAR[k].id) + '</button>'; }).join('') + '</div>' +
        '<div class="d6-ed">' + TUM.map(function (t) {
          return '<label>Evidence in ' + esc(TNAME[t]) + '<select data-t="' + t + '">' + EVORDER.map(function (e) { return '<option value="' + e + '"' + (ev[t] === e ? ' selected' : '') + '>' + esc(EVTXT[e]) + '</option>'; }).join('') + '</select></label>';
        }).join('') + '</div>' +
        '<div class="d6-res" aria-live="polite">' + TUM.map(function (t) {
          var i = tierIndex(v.cls, ev, t), own = ev[t];
          var why = i === 4 ? 'No clinical evidence here or an approval elsewhere (the lab convention puts an oncogenic variant with no evidence in Tier III).' : (i === 2 && own !== 'small' ? 'Approved in a different tumour type.' : i === 2 ? 'Investigational or several small studies in this tumour type.' : i === 3 ? 'Case reports only (exercise rule: Level D).' : i === 1 ? 'Well-powered studies with expert agreement.' : 'Approved and in guidelines for this tumour type.');
          return '<div><span class="d6-h">' + esc(TNAME[t]) + '</span><b>' + esc(LABELS[i]) + '</b>' + esc(why) + '</div>';
        }).join('') + '</div><p class="d6-note">Rule: the highest level the evidence supports in that tumour type wins. Evidence applies to the exact variant only. Both rules are exercise conventions.</p>';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]'); if (!b) return;
      key = b.getAttribute('data-k'); ev = Object.assign({}, VAR[key].ev); draw();
    });
    box.addEventListener('change', function (e) {
      var s = e.target.closest('select[data-t]'); if (!s) return;
      var next = Object.assign({}, ev); next[s.getAttribute('data-t')] = s.value; ev = next; draw();
      var again = box.querySelector('select[data-t="' + s.getAttribute('data-t') + '"]'); if (again) again.focus();
    });
    draw();
  }

  /* ---------- Part 3: flags ---------- */
  var FLAGS = [
    { id: 'Tumour-only panel', brief: 'HOMR (an invented hereditary-cancer gene) has a nonsense variant, p.Gln410Ter, at 47% of reads. No normal sample was sequenced. The invented gene is a loss-of-function hereditary-cancer gene.',
      opts: ['Report it as a somatic Tier I result because 47% is below 50%', 'Flag it as possibly germline, have it reviewed, and offer germline confirmation on a normal sample before tiering it as a tumour result', 'Discard it because the allele fraction is too high to be real', 'Call it a benign polymorphism'], right: 1,
      expl: 'A heterozygous germline variant is expected in about half of reads, and 47% is above the 30% working threshold for single-nucleotide variants. But the allele fraction cannot prove origin, because somatic variants can also exceed 50%. The next step is review and a germline sample, not a final label.' },
    { id: 'Plasma cell-free DNA panel', brief: 'EPIX (an invented gene in which clonal hematopoiesis variants occur) has a variant at 0.8% of reads in plasma cell-free DNA. No white-cell DNA was sequenced and no tumour tissue result is available for comparison.',
      opts: ['Call it tumour-derived and tier it', 'Flag possible clonal hematopoiesis; check matched white-cell DNA (or tumour tissue) before calling it tumour-derived', 'Call it germline because the fraction is low', 'Call it benign because the fraction is low'], right: 1,
      expl: 'Clonal hematopoiesis contributes many variants to cell-free DNA, and the gene is one where such variants occur. Matched white-cell sequencing is the way to decide. A low fraction does not by itself say germline or benign.' }
  ];

  function flagsPart(host) {
    var n = 0, states = FLAGS.map(function () { return { picked: null }; });
    function draw() {
      var f = FLAGS[n];
      host.innerHTML = '<p class="d6-h">Part 3 · case ' + (n + 1) + ' of ' + FLAGS.length + '</p><p class="d6-id">' + esc(f.id) + '</p><p>' + esc(f.brief) + ' What does this finding need?</p><div id="d6-fl"></div>' +
        '<div class="d6-nav"><button type="button" class="btn ghost" data-nav="-1"' + (n === 0 ? ' disabled' : '') + '>Previous case</button><span></span><button type="button" class="btn ghost" data-nav="1"' + (n === FLAGS.length - 1 ? ' disabled' : '') + '>Next case</button></div>';
      decide(host.querySelector('#d6-fl'), { label: 'Next step', opts: f.opts, right: f.right, expl: f.expl }, states[n]);
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-nav]'); if (!b || b.disabled) return;
      n = Math.max(0, Math.min(FLAGS.length - 1, n + +b.getAttribute('data-nav'))); draw();
    });
    draw();
  }

  /* ---------- shell ---------- */
  var PARTS = [['Points', pointsPart], ['Tiers', tiersPart], ['Flags', flagsPart]];
  function lab(host) {
    var cur = 0;
    host.innerHTML = '<div class="d6-lab"><div class="d6-tabs" role="group" aria-label="Workbench parts">' + PARTS.map(function (p, i) { return '<button type="button" class="btn ghost" data-part="' + i + '" aria-pressed="' + (i === 0) + '">' + (i + 1) + '. ' + p[0] + '</button>'; }).join('') + '</div><div id="d6-body"></div></div>';
    var body = host.querySelector('#d6-body');
    function show(i) {
      cur = i;
      Array.prototype.forEach.call(host.querySelectorAll('[data-part]'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-part') === cur)); });
      var fresh = body.cloneNode(false); body.parentNode.replaceChild(fresh, body); body = fresh;
      PARTS[cur][1](body);
    }
    host.querySelector('.d6-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-part]'); if (b) show(+b.getAttribute('data-part')); });
    show(0);
  }

  window.LESSON_WIDGETS = { d6lab: function (host) { lab(host); } };
  window.__D6 = { tierIndex: tierIndex, classOf: classOf, VAR: VAR, CASES: CASES, LABELS: LABELS, ONCO: ONCO };
})();
