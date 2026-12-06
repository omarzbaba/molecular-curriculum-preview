/* S4 widgets: case workbench. Tab 1 reads seven synthetic HER2 results (IHC score plus dual-probe ISH numbers);
   tab 2 classifies six synthetic endometrial carcinomas by POLE, MMR and p53 findings.
   Everything here is invented: case numbers, scores, ratios and copy numbers. No patient data.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix s4-.
   Rules are the lesson's rule card; where the primary source table could not be read the code says so. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- pure logic (exposed as window.S4_TEST) ---------- */
  var RATIO_CUT = 2.0, LOW_COPY_CUT = 4.0, HIGH_COPY_CUT = 6.0;

  /* ISH group from the dual-probe numbers. Groups 2 to 4 are the ASCO-CAP 2018 patterns; 1 and 5 are the
     remaining cells (lesson inference, not read directly). Returns null when no ISH numbers exist. */
  function ishGroup(ratio, copy) {
    if (ratio == null || copy == null) return null;
    if (ratio >= RATIO_CUT) return copy >= LOW_COPY_CUT ? 1 : 2;
    if (copy >= HIGH_COPY_CUT) return 3;
    if (copy >= LOW_COPY_CUT) return 4;
    return 5;
  }

  /* c = { ihc: '0'|'1+'|'2+'|'3+', ratio, copy }. low: true or false (null never returned now). */
  function classifyHer2(c) {
    var g = ishGroup(c.ratio, c.copy);
    if (c.ihc === '3+') return { group: g, status: 'positive', low: false, needsIsh: false };
    if (c.ihc === '2+') {
      if (g === null) return { group: null, status: 'pending', low: null, needsIsh: true };
      /* IHC 2+ resolves by group: positive for groups 1 and 3; negative (and HER2-low) for groups 2, 4 and 5.
         Taken from a published secondary reproduction of the ASCO-CAP 2018 algorithm (PMID 37770765);
         the primary algorithm table was not opened. */
      if (g === 1 || g === 3) return { group: g, status: 'positive', low: false, needsIsh: true };
      return { group: g, status: 'negative', low: true, needsIsh: true };
    }
    if (c.ihc === '1+') return { group: g, status: 'negative', low: true, needsIsh: false };
    return { group: g, status: 'negative', low: false, needsIsh: false };
  }

  function isPathogenicPole(pole) { return pole === 'hotspot' || pole === 'edm-path'; }

  /* f = { pole: 'wt'|'hotspot'|'edm-path'|'edm-nonpath'|'edm-vus'|'non-edm', mmr: 'retained'|'loss', p53: 'wt'|'abn' } */
  function classifyEndo(f) {
    var cls, rule;
    if (isPathogenicPole(f.pole)) { cls = 'POLEmut'; rule = 'Pathogenic POLE exonuclease domain variant: POLEmut whatever the MMR or p53 result.'; }
    else if (f.mmr === 'loss') { cls = 'MMRd'; rule = 'MMR protein loss, with no pathogenic POLE variant: MMRd, even with an abnormal p53 pattern.'; }
    else if (f.p53 === 'abn') { cls = 'p53abn'; rule = 'Abnormal p53 pattern, with no pathogenic POLE variant and retained MMR: p53abn.'; }
    else { cls = 'NSMP'; rule = 'No classifying feature: no specific molecular profile.'; }
    var provisional = f.pole === 'edm-vus';
    var n = (isPathogenicPole(f.pole) ? 1 : 0) + (f.mmr === 'loss' ? 1 : 0) + (f.p53 === 'abn' ? 1 : 0);
    return { cls: cls, rule: rule, provisional: provisional, multiple: n > 1 };
  }

  function gradeHer2(c, ans) {
    var k = classifyHer2(c), exp = {
      group: k.group === null ? 'none' : 'G' + k.group,
      status: k.status === 'positive' ? 'Positive' : 'Negative',
      low: k.low === null ? null : (k.low ? 'Yes' : 'No')
    };
    var ok = { group: ans.group === exp.group, status: ans.status === exp.status, low: exp.low === null ? true : ans.low === exp.low };
    return { expected: exp, ok: ok, all: ok.group && ok.status && ok.low };
  }
  function gradeEndo(c, ans) {
    var k = classifyEndo(c.f);
    var ok = { cls: ans.cls === k.cls, more: (ans.more === 'Yes') === k.provisional };
    return { expected: { cls: k.cls, more: k.provisional ? 'Yes' : 'No' }, ok: ok, all: ok.cls && ok.more, rule: k.rule };
  }

  /* ---------- synthetic cases ---------- */
  var HER2_CASES = [
    { id: 'H1', ihc: '3+', ratio: null, copy: null, note: 'Core biopsy, primary breast carcinoma. Complete intense membrane staining. No ISH was run.', why: 'IHC 3+ is HER2-positive without ISH.' },
    { id: 'H2', ihc: '2+', ratio: 2.4, copy: 5.1, note: 'IHC equivocal; reflex dual-probe ISH.', why: 'Ratio 2.0 or more and copy number 4.0 or more is the concordant amplified pattern (group 1, a lesson inference), so the 2+ tumor is positive.' },
    { id: 'H3', ihc: '2+', ratio: 1.3, copy: 2.9, note: 'IHC equivocal; reflex dual-probe ISH.', why: 'Ratio below 2.0 and copy number below 4.0 is group 5 (lesson inference): ISH negative. IHC 2+ with negative ISH is HER2-negative, and it fits the trial definition of HER2-low.' },
    { id: 'H4', ihc: '0', ratio: null, copy: null, note: 'No membrane staining in tumor cells. No ISH was run.', why: 'IHC 0 is negative and is not HER2-low: IHC 0 was excluded from the trial that defined HER2-low.' },
    { id: 'H5', ihc: '3+', ratio: 1.6, copy: 6.4, note: 'ISH was run on this tumor and the IHC was reviewed together with it: intense complete staining, score 3+.', why: 'Ratio below 2.0 with copy number 6.0 or more is group 3. For groups 2 to 4 the IHC review decides; IHC 3+ on review makes it positive in each of them (secondary source, not checked against the primary algorithm table).' },
    { id: 'H6', ihc: '2+', ratio: 1.5, copy: 6.5, note: 'IHC equivocal; reflex dual-probe ISH.', why: 'Ratio below 2.0 with copy number 6.0 or more is group 3. With IHC 2+ the group 3 pattern resolves positive (secondary-source algorithm, primary table not opened), so a ratio below 2.0 does not make this tumor negative.' },
    { id: 'H7', ihc: '1+', ratio: null, copy: null, note: 'Faint, incomplete staining that the reviewer scored 1+. No ISH was run.', why: 'IHC 1+ is negative and meets the trial definition of HER2-low. The 0 versus 1+ line is the subtle one; the lesson did not read the guideline criteria for it.' }
  ];

  var ENDO_CASES = [
    { id: 'E1', f: { pole: 'hotspot', mmr: 'retained', p53: 'abn' }, text: 'POLE exonuclease domain hotspot variant (P286R). MMR proteins retained. p53 shows an abnormal pattern.', why: 'A pathogenic POLE variant outranks p53 abnormal: POLEmut.' },
    { id: 'E2', f: { pole: 'wt', mmr: 'loss', p53: 'abn' }, text: 'No POLE exonuclease domain variant. Loss of MLH1 and PMS2. p53 shows an abnormal pattern.', why: 'Two features, no POLE: MMR loss with an abnormal p53 pattern was allocated to MMRd.' },
    { id: 'E3', f: { pole: 'wt', mmr: 'retained', p53: 'wt' }, text: 'No POLE exonuclease domain variant. MMR proteins retained. p53 wild-type pattern.', why: 'No classifying feature: NSMP.' },
    { id: 'E4', f: { pole: 'edm-nonpath', mmr: 'loss', p53: 'wt' }, text: 'Non-hotspot POLE exonuclease domain variant; exome data give a POLE-score of 2. Loss of MSH2 and MSH6. p53 wild-type.', why: 'A POLE variant that scores as non-pathogenic does not make the tumor POLEmut; with MMR loss it is MMRd.' },
    { id: 'E5', f: { pole: 'edm-vus', mmr: 'retained', p53: 'wt' }, text: 'Novel POLE exonuclease domain variant; only a targeted panel was run, so no exome score exists. In silico tools call it damaging. MMR retained; p53 wild-type.', why: 'Pathogenicity cannot be scored without exome data and the tools are not specific. Without it the case reads provisionally as NSMP and needs further testing (exome) or conservative handling.' },
    { id: 'E6', f: { pole: 'non-edm', mmr: 'retained', p53: 'abn' }, text: 'POLE missense variant outside the exonuclease domain. MMR proteins retained. p53 shows an abnormal pattern.', why: 'Variants outside the exonuclease domain were non-pathogenic in nearly all cases, so POLE does not classify this tumor; abnormal p53 makes it p53abn.' }
  ];

  var GROUPS = ['none', 'G1', 'G2', 'G3', 'G4', 'G5'];
  var CLASSES = ['POLEmut', 'MMRd', 'p53abn', 'NSMP'];

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.s4-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.s4-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.s4-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s4-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.s4-tabs button.done::after{content:" \\2713"}' +
    '.s4-mode{display:flex;gap:8px;margin-bottom:10px}' +
    '.s4-mode button{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s4-mode button[aria-pressed=true]{border-width:2px;border-color:var(--text)}' +
    '.s4-gene{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.s4-dossier{margin:8px 0 12px;padding:10px 12px;border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--bg);font-size:15px}' +
    '.s4-dossier p{margin:4px 0}' +
    '.s4-nums{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin:10px 0}' +
    '.s4-nums div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:8px 10px}' +
    '.s4-nums span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.s4-nums b{display:block;font:600 20px var(--font-display);margin-top:2px}' +
    '.s4-q{margin:12px 0 4px;font-weight:600;font-size:15px}' +
    '.s4-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.s4-seg button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer}' +
    '.s4-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.s4-seg button:focus-visible,.s4-tabs button:focus-visible,.s4-mode button:focus-visible,.s4-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.s4-act{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 10px}' +
    '.s4-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s4-act button.s4-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.s4-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.s4-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.s4-ok{color:var(--good);font-weight:600}.s4-bad{color:var(--warn);font-weight:600}' +
    '.s4-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  var POLE_TEXT = { wt: 'none', hotspot: 'hotspot, pathogenic', 'edm-path': 'exonuclease domain, scored pathogenic', 'edm-nonpath': 'exonuclease domain, scored non-pathogenic', 'edm-vus': 'exonuclease domain, not scored', 'non-edm': 'outside the exonuclease domain' };

  /* ---------- widget ---------- */
  function lab(host) {
    var mode = 'her2', cur = { her2: 0, endo: 0 };
    var ans = { her2: HER2_CASES.map(function () { return {}; }), endo: ENDO_CASES.map(function () { return {}; }) };
    var done = { her2: HER2_CASES.map(function () { return false; }), endo: ENDO_CASES.map(function () { return false; }) };
    host.innerHTML = '<div class="s4-lab" id="s4-root"></div>';
    var root = host.querySelector('#s4-root');

    function seg(field, label, opts, value, locked) {
      return '<p class="s4-q" id="s4-q-' + field + '">' + esc(label) + '</p><div class="s4-seg" role="group" aria-labelledby="s4-q-' + field + '">' +
        opts.map(function (o) { return '<button type="button" data-f="' + field + '" data-v="' + esc(o) + '" aria-pressed="' + (value === o) + '"' + (locked ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>';
    }

    function render() {
      var i = cur[mode], locked = done[mode][i], list = mode === 'her2' ? HER2_CASES : ENDO_CASES, a = ans[mode][i], c = list[i];
      var h = '<div class="s4-mode" role="group" aria-label="Lab part"><button type="button" data-mode="her2" aria-pressed="' + (mode === 'her2') + '">HER2 results</button><button type="button" data-mode="endo" aria-pressed="' + (mode === 'endo') + '">Endometrial cases</button></div>';
      h += '<div class="s4-tabs" role="group" aria-label="Cases">' + list.map(function (x, j) {
        return '<button type="button" data-case="' + j + '" aria-pressed="' + (j === i) + '" class="' + (done[mode][j] ? 'done' : '') + '">' + esc(x.id) + '</button>';
      }).join('') + '</div>';
      if (mode === 'her2') {
        h += '<p class="s4-gene">Case ' + esc(c.id) + ' of ' + list.length + ' · synthetic breast carcinoma</p><div class="s4-dossier"><p>' + esc(c.note) + '</p></div>';
        h += '<div class="s4-nums"><div><span>IHC score</span><b>' + esc(c.ihc) + '</b></div><div><span>HER2/CEP17 ratio</span><b>' + (c.ratio == null ? 'not run' : c.ratio.toFixed(1)) + '</b></div><div><span>Avg HER2 copies</span><b>' + (c.copy == null ? 'not run' : c.copy.toFixed(1)) + '</b></div></div>';
        h += seg('group', 'ISH group (none if ISH was not run)', GROUPS, a.group, locked) + seg('status', 'Result', ['Positive', 'Negative'], a.status, locked) + seg('low', 'HER2-low by the trial definition?', ['Yes', 'No'], a.low, locked);
      } else {
        h += '<p class="s4-gene">Case ' + esc(c.id) + ' of ' + list.length + ' · synthetic endometrial carcinoma</p><div class="s4-dossier"><p>' + esc(c.text) + '</p></div>';
        h += '<div class="s4-nums"><div><span>POLE</span><b style="font-size:15px">' + esc(POLE_TEXT[c.f.pole]) + '</b></div><div><span>MMR proteins</span><b>' + (c.f.mmr === 'loss' ? 'loss' : 'retained') + '</b></div><div><span>p53</span><b>' + (c.f.p53 === 'abn' ? 'abnormal' : 'wild-type') + '</b></div></div>';
        h += seg('cls', 'Molecular class', CLASSES, a.cls, locked) + seg('more', 'Does the call need further testing before it is final?', ['Yes', 'No'], a.more, locked);
      }
      h += '<div class="s4-act"><button type="button" class="s4-go" data-act="check"' + (locked ? ' disabled' : '') + '>Check</button><button type="button" data-act="reset">Reset this case</button>' +
        (i < list.length - 1 ? '<button type="button" data-act="next">Next case</button>' : '') + '</div><div id="s4-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (locked) feedback();
    }

    function line(ok, label, mine, exp) {
      return '<li><b>' + esc(label) + '</b>: you chose ' + esc(mine || 'nothing') + '; the key has ' + esc(exp) + '. <span class="' + (ok ? 's4-ok">matches' : 's4-bad">differs') + '</span></li>';
    }

    function feedback() {
      var i = cur[mode], a = ans[mode][i], h;
      if (mode === 'her2') {
        var c = HER2_CASES[i], g = gradeHer2(c, a), e = g.expected;
        h = '<div class="s4-key"><h4>Key</h4><ul>' + line(g.ok.group, 'ISH group', a.group, e.group) + line(g.ok.status, 'Result', a.status, e.status) +
          line(g.ok.low, 'HER2-low', a.low, e.low) + '</ul><p>' + esc(c.why) + '</p>' +
          '<p class="s4-note">Groups 1 and 5 are lesson inferences, and the IHC 2+ resolution of groups 2 to 4 comes from a secondary source: the primary guideline algorithm could not be opened. Check them against the guideline.</p></div>';
      } else {
        var d = ENDO_CASES[i], r = gradeEndo(d, a);
        h = '<div class="s4-key"><h4>Key</h4><ul>' + line(r.ok.cls, 'Molecular class', a.cls, r.expected.cls) + line(r.ok.more, 'Further testing needed', a.more, r.expected.more) + '</ul>' +
          '<p>' + esc(r.rule) + '</p><p>' + esc(d.why) + '</p><p class="s4-note">The order follows the lesson rule card from the PORTEC-3 allocation and the POLE interpretation table. It is one defensible answer, not a laboratory policy.</p></div>';
      }
      root.querySelector('#s4-fb').innerHTML = h;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-mode')) { mode = b.getAttribute('data-mode'); render(); return; }
      if (b.hasAttribute('data-case')) { cur[mode] = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-f')) {
        var f = b.getAttribute('data-f'), v = b.getAttribute('data-v'), i = cur[mode];
        ans[mode][i][f] = v; render();
        var again = root.querySelector('[data-f="' + f + '"][aria-pressed="true"]'); if (again) again.focus();
        return;
      }
      var act = b.getAttribute('data-act'), n = cur[mode], last = (mode === 'her2' ? HER2_CASES : ENDO_CASES).length - 1;
      if (act === 'check') { done[mode][n] = true; render(); var fb = root.querySelector('#s4-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { ans[mode][n] = {}; done[mode][n] = false; render(); }
      else if (act === 'next') { cur[mode] = Math.min(last, n + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { s4lab: function (host) { lab(host); } };
  window.S4_TEST = { ishGroup: ishGroup, classifyHer2: classifyHer2, classifyEndo: classifyEndo, gradeHer2: gradeHer2, gradeEndo: gradeEndo, HER2_CASES: HER2_CASES, ENDO_CASES: ENDO_CASES };
})();
