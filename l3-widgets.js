/* L3 widgets: scenario sorter. Eight synthetic laboratory scenarios; for each, the learner marks which of nine requirements apply,
   then checks against a key built from the rule card in the lesson text. The key is the lesson's own teaching convention
   (built from the sources listed in the lesson), not a legal opinion. All laboratories and tests are invented. No patient data.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix l3-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- pure logic (exposed for testing) ---------- */
  /* facts: { lab: 'other' | 'WA', ny: bool (accepts specimens that originate in New York State),
              test: 'cleared' | 'modified' | 'ldt' | 'kit', patient: bool (reports patient-specific results), cap: bool } */
  var REQS = [
    { id: 'clia', label: 'Federal CLIA certificate from CMS (unless exempt)', src: 'CLIA applicability (42 CFR 493.3)' },
    { id: 'wa', label: 'Washington state program (in place of a federal certificate)', src: 'CMS list of exempt states' },
    { id: 'verify', label: 'Verify the manufacturer\'s performance specifications', src: '42 CFR 493.1253(b)(1)' },
    { id: 'establish', label: 'Establish performance specifications before reporting', src: '42 CFR 493.1253(b)(2)' },
    { id: 'cap', label: 'CAP inspection against its checklists', src: 'CAP accreditation program' },
    { id: 'nyPermit', label: 'New York State clinical laboratory permit', src: 'NYS CLEP FAQ' },
    { id: 'nyApproval', label: 'New York test-specific review and approval', src: 'NYS CLEP FAQ' },
    { id: 'fdaPremarket', label: 'FDA premarket pathway for the test itself (510(k), De Novo, PMA or exempt)', src: 'FDA IVD overview' },
    { id: 'fdaRule', label: 'Obligations from the 2024 FDA laboratory-developed test rule', src: 'FDA vacatur rule, 19 Sep 2025' }
  ];

  function applicable(f) {
    var out = {};
    out.clia = (f.patient && f.lab !== 'WA') ? 'yes' : 'no';
    out.wa = (f.patient && f.lab === 'WA') ? 'yes' : 'no';
    out.verify = (f.patient && f.test === 'cleared') ? 'yes' : 'no';
    out.establish = (f.patient && (f.test === 'modified' || f.test === 'ldt')) ? 'yes' : 'no';
    out.cap = f.cap ? 'yes' : 'no';
    out.nyPermit = (f.ny && f.patient) ? 'yes' : 'no';
    if (!(f.ny && f.patient)) out.nyApproval = 'no';
    else if (f.test === 'ldt') out.nyApproval = 'yes';
    else if (f.test === 'modified') out.nyApproval = 'varies';
    else out.nyApproval = 'no';
    out.fdaPremarket = f.test === 'kit' ? 'yes' : 'no';
    out.fdaRule = 'no';
    return out;
  }

  function reasonFor(id, f) {
    var a = applicable(f)[id];
    switch (id) {
      case 'clia':
        if (!f.patient) return 'No patient-specific results are reported, so the CLIA applicability rule does not reach this activity (research laboratories that report no patient-specific results are excluded).';
        if (f.lab === 'WA') return 'This laboratory is in Washington, which CMS lists as a state whose licensure program is exempt from CLIA program requirements; the state program takes the place of the federal certificate. The exemption applies to laboratories holding the Washington Medical Test Site license; confirm its scope with the state.';
        return 'A laboratory that reports patient-specific results needs a CLIA certificate (or must be exempt). In this scenario the laboratory is not in an exempt state.';
      case 'wa':
        if (a === 'yes') return 'Washington is on the CMS exempt-state list, so the state program applies. The lesson did not read that program\'s requirements.';
        return f.lab === 'WA' ? 'No patient-specific results are reported here.' : 'The laboratory is not in Washington.';
      case 'verify':
        if (a === 'yes') return 'An unmodified FDA-cleared test: the laboratory shows it can reach the manufacturer\'s accuracy, precision and reportable range, and checks that the reference intervals suit its patients.';
        return f.test === 'cleared' ? 'No patient results are reported, so no reporting-related verification applies.' : 'This is not an unmodified FDA-cleared test, so the verification route does not apply. The test needs establishment instead, if it reports patient results.';
      case 'establish':
        if (a === 'yes') return 'A laboratory-developed or modified test: before reporting, the laboratory establishes accuracy, precision, analytical sensitivity, analytical specificity including interferences, reportable range and reference intervals, as applicable.';
        return !f.patient ? 'No patient results are reported.' : 'This is an unmodified FDA-cleared test, so the verification route applies, not establishment.';
      case 'cap':
        return a === 'yes' ? 'The laboratory chose CAP accreditation, so CAP inspects it against its checklists (this is the route to meeting CLIA, with a certificate of accreditation).' : 'The laboratory is not CAP-accredited in this scenario. CAP requirements are a choice of accreditor, not a law.';
      case 'nyPermit':
        if (a === 'yes') return 'It accepts specimens that originate in New York State, and the New York program requires a permit of any laboratory testing those specimens, inside or outside the state.';
        return f.ny ? 'No patient results are reported.' : 'No New York specimens are tested.';
      case 'nyApproval':
        if (a === 'yes') return 'A laboratory-developed test (not FDA-cleared or approved) on New York specimens goes through New York\'s review as part of the permit.';
        if (a === 'varies') return 'A modified FDA-cleared test on New York specimens: the New York FAQ says modifications may require review. Ask the program. This item is not scored.';
        if (f.ny && f.patient && f.test === 'cleared') return 'An FDA-cleared or approved test does not need New York test review, but the permit is still required.';
        return 'No New York patient specimens are tested with a non-FDA-cleared test.';
      case 'fdaPremarket':
        return a === 'yes' ? 'The laboratory makes and distributes a kit to other laboratories. That is a manufactured in vitro diagnostic, and the class decides the pathway.' : 'The test is used inside the laboratory that made it. After the vacatur, no premarket pathway is required of such a test by the 2024 rule. (Whether FDA would act in a specific case was not verified.)';
      case 'fdaRule':
        return 'The May 2024 rule was vacated on 31 March 2025 and FDA removed its text on 19 September 2025, so none of its phase-in obligations (for example registration and listing) apply.';
    }
    return '';
  }

  function score(answers, f) {
    var key = applicable(f), correct = 0, total = 0, rows = [];
    REQS.forEach(function (r) {
      var k = key[r.id], mine = answers[r.id] || '';
      if (k === 'varies') { rows.push({ id: r.id, key: k, mine: mine, ok: null }); return; }
      total++;
      var ok = mine === k;
      if (ok) correct++;
      rows.push({ id: r.id, key: k, mine: mine, ok: ok });
    });
    return { correct: correct, total: total, rows: rows };
  }

  /* ---------- scenarios (all invented) ---------- */
  var SCENARIOS = [
    { title: 'Case 1', name: 'Hillcrest Regional Lab (fictional)', facts: { lab: 'other', ny: false, test: 'cleared', patient: true, cap: true },
      brief: ['A hospital laboratory in a state with no CLIA exemption. It is accredited by CAP.', 'It begins running a commercial FDA-cleared PCR assay for a tumor marker, exactly as the package insert describes. Patient results will be reported.', 'All specimens come from its own hospital.'] },
    { title: 'Case 2', name: 'Same laboratory, new panel', facts: { lab: 'other', ny: false, test: 'ldt', patient: true, cap: true },
      brief: ['The same CAP-accredited hospital laboratory designs, builds and validates its own 40-gene sequencing panel.', 'It will be used only in this laboratory. Patient results will be reported.', 'All specimens come from its own hospital.'] },
    { title: 'Case 3', name: 'Bayfield Genomics (fictional)', facts: { lab: 'other', ny: true, test: 'ldt', patient: true, cap: true },
      brief: ['A CAP-accredited reference laboratory in a state with no CLIA exemption.', 'It offers an in-house exome test and accepts specimens sent by clinics, some of them in New York State.', 'The test has no FDA clearance or approval.'] },
    { title: 'Case 4', name: 'Cascade Diagnostics (fictional)', facts: { lab: 'WA', ny: false, test: 'ldt', patient: true, cap: false },
      brief: ['A small laboratory located in Washington. It is not accredited by CAP.', 'It reports patient results from an in-house PCR test it built.', 'All specimens come from Washington clinics.'] },
    { title: 'Case 5', name: 'Northfield University research core (fictional)', facts: { lab: 'other', ny: false, test: 'ldt', patient: false, cap: false },
      brief: ['A research laboratory that sequences de-identified samples with a method it developed.', 'It reports no patient-specific results to any clinician or patient.', 'It is not CAP-accredited.'] },
    { title: 'Case 6', name: 'Quillstone Biosystems (fictional)', facts: { lab: 'other', ny: false, test: 'kit', patient: false, cap: false },
      brief: ['A company manufacturing facility that packages a PCR kit and ships it to many clinical laboratories.', 'It does not itself report patient results.', 'It is not CAP-accredited.'] },
    { title: 'Case 7', name: 'Ridgeway Pathology (fictional)', facts: { lab: 'other', ny: true, test: 'cleared', patient: true, cap: true },
      brief: ['A CAP-accredited laboratory in a state with no CLIA exemption.', 'It runs an unmodified FDA-cleared assay and accepts specimens from a New York State clinic.'] },
    { title: 'Case 8', name: 'Ridgeway Pathology, modified use', facts: { lab: 'other', ny: true, test: 'modified', patient: true, cap: true },
      brief: ['The same laboratory changes the cleared assay: it validates a specimen type the manufacturer did not claim.', 'It still accepts specimens from a New York State clinic.', 'One requirement here is genuinely unclear from the sources read, and the key says so.'] }
  ];

  /* ---------- styles ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.l3-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.l3-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.l3-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.l3-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.l3-tabs button.done::after{content:" ✓"}' +
    '.l3-name{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.l3-brief{margin:8px 0 12px;padding-left:20px;font-size:15px}.l3-brief li{margin:3px 0}' +
    '.l3-req{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:8px 0;background:var(--bg)}' +
    '.l3-req p{margin:0 0 6px;font-size:15px}.l3-req small{color:var(--muted);font-size:12px;display:block;margin-bottom:6px}' +
    '.l3-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.l3-seg button{min-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer}' +
    '.l3-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.l3-seg button:focus-visible,.l3-tabs button:focus-visible,.l3-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.l3-act{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}' +
    '.l3-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.l3-act button.l3-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.l3-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.l3-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.l3-key ul{margin:6px 0;padding-left:20px}.l3-key li{margin:4px 0}' +
    '.l3-ok{color:var(--good);font-weight:600}.l3-bad{color:var(--warn);font-weight:600}' +
    '.l3-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  var WORD = { yes: 'applies', no: 'does not apply', varies: 'unclear from the sources read', '': 'no answer' };

  /* ---------- widget ---------- */
  function lab(host) {
    var cur = 0, ans = SCENARIOS.map(function () { return {}; }), checked = SCENARIOS.map(function () { return false; });
    host.innerHTML = '<div class="l3-lab" id="l3-root"></div>';
    var root = host.querySelector('#l3-root');

    function render() {
      var s = SCENARIOS[cur], a = ans[cur];
      var h = '<div class="l3-tabs" role="group" aria-label="Scenarios">' + SCENARIOS.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="l3-name">' + esc(s.title) + ' of ' + SCENARIOS.length + ' · ' + esc(s.name) + '</p>';
      h += '<ul class="l3-brief">' + s.brief.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
      h += '<p class="l3-note">For each requirement, say whether it applies to this laboratory and test.</p>';
      REQS.forEach(function (r) {
        var cur2 = a[r.id] || '';
        h += '<div class="l3-req"><p>' + esc(r.label) + '</p><small>Basis: ' + esc(r.src) + '</small><div class="l3-seg" role="group" aria-label="' + esc(r.label) + '">' +
          [['yes', 'Applies'], ['no', 'Does not apply']].map(function (o) {
            return '<button type="button" data-req="' + r.id + '" data-v="' + o[0] + '" aria-pressed="' + (cur2 === o[0]) + '"' + (checked[cur] ? ' disabled' : '') + '>' + o[1] + '</button>';
          }).join('') + '</div></div>';
      });
      h += '<div class="l3-act"><button type="button" class="l3-go" data-act="check"' + (checked[cur] ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this case</button>' +
        (cur < SCENARIOS.length - 1 ? '<button type="button" data-act="next">Next case →</button>' : '') + '</div><div id="l3-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (checked[cur]) feedback();
    }

    function feedback() {
      var s = SCENARIOS[cur], sc = score(ans[cur], s.facts);
      var h = '<div class="l3-key"><h4>Key</h4><p><b class="' + (sc.correct === sc.total ? 'l3-ok' : 'l3-bad') + '">' + sc.correct + ' of ' + sc.total + ' scored items match.</b></p><ul>';
      sc.rows.forEach(function (row) {
        var r = REQS.filter(function (x) { return x.id === row.id; })[0];
        var mark = row.ok === null ? '<span class="l3-note">not scored</span>' : (row.ok ? '<span class="l3-ok">matches</span>' : '<span class="l3-bad">you said: ' + esc(WORD[row.mine]) + '</span>');
        h += '<li><b>' + esc(r.label) + '</b>: key says ' + esc(WORD[row.key]) + ' · ' + mark + '<br>' + esc(reasonFor(row.id, s.facts)) + '</li>';
      });
      h += '</ul><p class="l3-note">The key is the lesson\'s own teaching convention, built from the sources listed in the last step. It is not legal advice, and real laboratories should confirm with their director, accreditor and the state program.</p></div>';
      root.querySelector('#l3-fb').innerHTML = h;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-req')) {
        var id = b.getAttribute('data-req'), v = b.getAttribute('data-v');
        if (ans[cur][id] === v) delete ans[cur][id]; else ans[cur][id] = v;
        render(); var again = root.querySelector('[data-req="' + id + '"][data-v="' + v + '"]'); if (again) again.focus(); return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); var fb = root.querySelector('#l3-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { ans[cur] = {}; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(SCENARIOS.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { l3lab: function (host) { lab(host); } };
  window.L3_TEST = { REQS: REQS, SCENARIOS: SCENARIOS, applicable: applicable, reasonFor: reasonFor, score: score };
})();
