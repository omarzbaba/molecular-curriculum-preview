/* S8 widgets: prostate HRR / PARP-inhibitor eligibility workbench. Six synthetic reports; the learner picks a readout and the next steps,
   then checks against a key computed by the pure functions below (exposed as window.S8_TEST).
   Everything here is invented: no patient data. Real gene names are used because the gene identity is the teaching point;
   the variants, fractions and ages are fictional. The rule card is the lesson's own teaching convention built from the cited papers.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix s8-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.s8-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.s8-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.s8-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s8-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.s8-tabs button.done::after{content:" \\2713"}' +
    '.s8-kick{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.s8-report{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 14px;margin:8px 0 14px;background:var(--bg)}' +
    '.s8-report dl{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:4px 14px;margin:0;font-size:15px}' +
    '.s8-report dt{color:var(--muted);font-size:13px;letter-spacing:.04em;text-transform:uppercase;padding-top:2px}' +
    '.s8-report dd{margin:0;word-break:break-word}' +
    '.s8-q{border:0;margin:12px 0;padding:0}' +
    '.s8-q legend{font-weight:600;font-size:15px;margin-bottom:6px;padding:0}' +
    '.s8-opt{display:flex;gap:10px;align-items:flex-start;min-height:44px;padding:8px 10px;border:1px solid var(--line);border-radius:var(--radius-sm);margin:6px 0;cursor:pointer;font-size:15px}' +
    '.s8-opt input{margin-top:3px;width:18px;height:18px;flex:none}' +
    '.s8-opt:focus-within{outline:2px solid var(--accent);outline-offset:2px}' +
    '.s8-act{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}' +
    '.s8-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.s8-act button.s8-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.s8-act button:focus-visible,.s8-tabs button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.s8-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.s8-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.s8-key ul{margin:6px 0;padding-left:20px}.s8-key li{margin:3px 0}' +
    '.s8-ok{color:var(--good);font-weight:600}.s8-bad{color:var(--warn);font-weight:600}' +
    '.s8-note{font-size:13px;color:var(--muted);margin:8px 0 0}' +
    '.s8-score{font-size:14px;color:var(--muted);margin:8px 0 0}' +
    '@media (max-width:560px){.s8-report dl{grid-template-columns:1fr}.s8-report dt{padding-top:6px}}';
  document.head.appendChild(style);

  /* ---------- rule card (the lesson's own teaching convention; sources are in the lesson text) ---------- */
  var STRONG_GENES = ['BRCA1', 'BRCA2'];
  var MIXED_GENES = ['ATM', 'CDK12', 'CHEK2', 'PALB2'];
  var GERMLINE_GENES = ['BRCA1', 'BRCA2', 'ATM', 'CHEK2', 'PALB2', 'RAD51D', 'MLH1', 'MSH2', 'MSH6', 'PMS2']; /* deliberately incomplete teaching subset: cohort germline carriers plus mismatch repair genes named in the consensus abstract */
  var CHIP_GENES = ['ATM', 'BRCA2', 'CHEK2']; /* genes with clonal hematopoiesis variants in the plasma case series read */
  var COUNTS_CLASSES = ['Pathogenic', 'Likely pathogenic'];

  var READOUTS = [
    { key: 'strong', label: 'Counts: BRCA1 or BRCA2, the strongest evidence' },
    { key: 'mixed', label: 'Counts as an HRR gene, but the evidence is mixed or limited' },
    { key: 'none', label: 'Does not count (not pathogenic, or not detected on an adequate specimen)' },
    { key: 'uninformative', label: 'Not informative: absence cannot be trusted, test another specimen' },
    { key: 'unresolved', label: 'Unresolved: the origin of the variant must be established first' },
    { key: 'outside', label: 'The alteration counts, but this disease setting is outside the trials read here' }
  ];
  var STEPS = [
    { key: 'germline', label: 'Offer or confirm germline testing' },
    { key: 'blood', label: 'Run a paired whole-blood control on the same plasma result' },
    { key: 'tissue', label: 'Reflex to tumor tissue testing' },
    { key: 'classify', label: 'Re-review the variant classification (D5 rules)' },
    { key: 'report', label: 'Report as is, with the evidence caveat' }
  ];

  function evidenceTier(gene) {
    if (STRONG_GENES.indexOf(gene) >= 0) return 'strong';
    if (MIXED_GENES.indexOf(gene) >= 0) return 'mixed';
    return 'unlisted';
  }
  function countsAsAlteration(c) {
    return c.result === 'detected' && COUNTS_CLASSES.indexOf(c.classification) >= 0;
  }
  function chipRisk(c) {
    return c.specimen === 'ctDNA' && countsAsAlteration(c) && CHIP_GENES.indexOf(c.gene) >= 0 && !c.wholeBloodControl;
  }
  function germlineFlag(c) {
    if (!countsAsAlteration(c)) return false;
    if (chipRisk(c)) return false; /* origin must be settled first */
    return GERMLINE_GENES.indexOf(c.gene) >= 0;
  }
  function readout(c) {
    if (c.result === 'not detected') {
      if (c.specimen === 'ctDNA' && c.lowFraction) return 'uninformative';
      return 'none';
    }
    if (!countsAsAlteration(c)) return 'none';
    if (chipRisk(c)) return 'unresolved';
    if (c.setting !== 'mCRPC') return 'outside';
    return evidenceTier(c.gene) === 'strong' ? 'strong' : 'mixed';
  }
  function nextSteps(c) {
    var out = [];
    var r = readout(c);
    if (r === 'uninformative') out.push('tissue');
    if (r === 'unresolved') out.push('blood');
    if (germlineFlag(c)) out.push('germline');
    if (c.result === 'detected' && COUNTS_CLASSES.indexOf(c.classification) < 0) out.push('classify');
    if (out.length === 0 || r === 'mixed') { if (out.indexOf('report') < 0) out.push('report'); }
    if (r === 'strong' && out.indexOf('report') < 0) out.push('report');
    return out.sort();
  }
  function sameSet(a, b) {
    var x = a.slice().sort(), y = b.slice().sort();
    return x.length === y.length && x.every(function (v, i) { return v === y[i]; });
  }
  function scoreCase(c, answer) {
    var keyR = readout(c), keyS = nextSteps(c);
    var gotR = answer.readout || '', gotS = answer.steps || [];
    return {
      readoutOk: gotR === keyR,
      stepsOk: sameSet(gotS.filter(function (s) { return !(s === 'tissue' && keyR === 'unresolved'); }), keyS),
      keyReadout: keyR,
      keySteps: keyS,
      missed: keyS.filter(function (s) { return gotS.indexOf(s) < 0; }),
      extra: gotS.filter(function (s) { return keyS.indexOf(s) < 0 && !(s === 'tissue' && keyR === 'unresolved'); })
    };
  }

  /* ---------- cases (all synthetic) ---------- */
  var CASES = [
    {
      title: 'Report 1', specimen: 'tissue', setting: 'mCRPC', gene: 'BRCA2', classification: 'Pathogenic', result: 'detected', vaf: '52% of reads', tumorContent: 'adequate for the assay',
      brief: 'Metastatic castration-resistant prostate cancer that progressed after a new hormonal agent. Tissue NGS from a bone biopsy, tumor-only assay with no matched normal: a frameshift in BRCA2 (synthetic variant), classified pathogenic. No germline result on file.',
      why: 'A pathogenic BRCA2 alteration in mCRPC is the strongest-evidence case on the rule card. It was detected without a matched normal, so a germline origin cannot be excluded from this report, and BRCA2 is a gene with germline carriers in metastatic prostate cancer: germline testing is the next step. Also report the finding.'
    },
    {
      title: 'Report 2', specimen: 'ctDNA', setting: 'mCRPC', gene: 'none', classification: 'n/a', result: 'not detected', lowFraction: true, vaf: 'n/a', tumorContent: 'ctDNA fraction reported as low by the assay',
      brief: 'mCRPC. A plasma assay finds no alteration in any HRR gene on the panel. The assay report states the ctDNA fraction was low.',
      why: 'With a low ctDNA fraction a negative plasma result cannot exclude an alteration, which is the limiting factor that the PROfound plasma study identified. The fix is another specimen: reflex to tissue.'
    },
    {
      title: 'Report 3', specimen: 'ctDNA', setting: 'mCRPC', gene: 'ATM', classification: 'Likely pathogenic', result: 'detected', vaf: '4% of reads', age: 79, wholeBloodControl: false, tumorContent: 'ctDNA fraction not stated',
      brief: 'mCRPC in a 79-year-old man. Plasma-only assay (no whole-blood control run): an ATM truncating variant (synthetic), likely pathogenic, at a low variant fraction.',
      why: 'ATM is the gene most often affected by clonal hematopoiesis in the plasma series read, the rate rises with age, and a paired whole-blood control separates blood-derived from tumor-derived variants. Until that is run, the origin is unresolved. Germline and PARP-inhibitor questions come after.'
    },
    {
      title: 'Report 4', specimen: 'tissue', setting: 'mCRPC', gene: 'CDK12', classification: 'Pathogenic', result: 'detected', vaf: 'biallelic loss reported', tumorContent: 'adequate for the assay',
      brief: 'mCRPC. Tissue NGS: biallelic loss of CDK12 (synthetic), classified pathogenic. No BRCA1, BRCA2 or ATM alteration.',
      why: 'CDK12 is on the HRR gene lists, but the rucaparib study in non-BRCA genes saw responses in none of ten evaluable CDK12 patients. It counts as a finding, with limited evidence for PARP inhibition. CDK12 is not among the genes with germline carriers named in the metastatic cohort abstract read, so the lesson does not flag it. Report with the caveat.'
    },
    {
      title: 'Report 5', specimen: 'tissue', setting: 'mCRPC', gene: 'BRCA2', classification: 'Uncertain significance', result: 'detected', vaf: '48% of reads', tumorContent: 'adequate for the assay',
      brief: 'mCRPC. Tissue NGS: a missense change in BRCA2 (synthetic), classified as a variant of uncertain significance.',
      why: 'The gene is the strongest-evidence gene, but the variant is not pathogenic or likely pathogenic, so it does not count as a qualifying alteration. It is worth a classification re-review (D5) and should not be reported as a PARP-inhibitor biomarker.'
    },
    {
      title: 'Report 6', specimen: 'tissue', setting: 'localized', gene: 'PALB2', classification: 'Pathogenic', result: 'detected', vaf: '49% of reads', tumorContent: 'adequate for the assay',
      brief: 'Localized prostate cancer at radical prostatectomy. Tissue NGS: a pathogenic PALB2 nonsense variant (synthetic).',
      why: 'The trials read here enrolled metastatic castration-resistant disease, so the PARP-inhibitor evidence does not cover this setting. The variant could still be germline: PALB2 carriers were found in the metastatic cohort, and the flag is about family risk, not drug eligibility.'
    }
  ];

  function label(list, key) { return (list.filter(function (x) { return x.key === key; })[0] || { label: key }).label; }
  function fieldRow(k, v) { return '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>'; }

  function lab(host) {
    var cur = 0;
    var answers = CASES.map(function () { return { readout: '', steps: [] }; });
    var checked = CASES.map(function () { return false; });
    host.innerHTML = '<div class="s8-lab" id="s8-root"></div>';
    var root = host.querySelector('#s8-root');

    function render() {
      var c = CASES[cur], a = answers[cur], lock = checked[cur];
      var h = '<div class="s8-tabs" role="group" aria-label="Reports">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="s8-kick">' + esc(c.title) + ' of ' + CASES.length + ' · synthetic report</p><div class="s8-report"><dl>' +
        fieldRow('Specimen', c.specimen === 'ctDNA' ? 'Plasma (ctDNA)' : 'Tumor tissue') + fieldRow('Setting', c.setting === 'mCRPC' ? 'Metastatic castration-resistant' : 'Localized') +
        fieldRow('Gene', c.gene === 'none' ? 'No HRR gene alteration reported' : c.gene) + fieldRow('Classification', c.classification) + fieldRow('Variant fraction', c.vaf) + fieldRow('Specimen quality', c.tumorContent) + '</dl></div>';
      h += '<p>' + esc(c.brief) + '</p>';
      h += '<fieldset class="s8-q"><legend>1. What is the readout?</legend>' + READOUTS.map(function (o) {
        return '<label class="s8-opt"><input type="radio" name="s8-readout-' + cur + '" value="' + o.key + '"' + (a.readout === o.key ? ' checked' : '') + (lock ? ' disabled' : '') + '><span>' + esc(o.label) + '</span></label>';
      }).join('') + '</fieldset>';
      h += '<fieldset class="s8-q"><legend>2. Which next steps apply? (choose all that apply)</legend>' + STEPS.map(function (o) {
        return '<label class="s8-opt"><input type="checkbox" name="s8-step-' + cur + '" value="' + o.key + '"' + (a.steps.indexOf(o.key) >= 0 ? ' checked' : '') + (lock ? ' disabled' : '') + '><span>' + esc(o.label) + '</span></label>';
      }).join('') + '</fieldset>';
      h += '<div class="s8-act"><button type="button" class="s8-go" data-act="check"' + (lock ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this report</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next report</button>' : '') + '</div><div id="s8-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (lock) feedback();
    }

    function feedback() {
      var c = CASES[cur], s = scoreCase(c, answers[cur]);
      var done = checked.filter(Boolean).length;
      var right = CASES.filter(function (x, i) { if (!checked[i]) return false; var r = scoreCase(x, answers[i]); return r.readoutOk && r.stepsOk; }).length;
      var h = '<div class="s8-key"><h4>Key</h4>' +
        '<p>Readout: <b class="' + (s.readoutOk ? 's8-ok' : 's8-bad') + '">' + (s.readoutOk ? 'matches the key' : 'differs from the key') + '</b>. Key: ' + esc(label(READOUTS, s.keyReadout)) + '.</p>' +
        '<p>Next steps: <b class="' + (s.stepsOk ? 's8-ok' : 's8-bad') + '">' + (s.stepsOk ? 'match the key' : 'differ from the key') + '</b>. Key: ' + s.keySteps.map(function (k) { return esc(label(STEPS, k)); }).join('; ') + '.</p>' +
        (s.missed.length ? '<p>You left out: ' + s.missed.map(function (k) { return esc(label(STEPS, k)); }).join('; ') + '.</p>' : '') +
        (s.extra.length ? '<p>You added: ' + s.extra.map(function (k) { return esc(label(STEPS, k)); }).join('; ') + '.</p>' : '') +
        '<p>' + esc(c.why) + '</p><p class="s8-note">The key applies the rule card in the lesson text. It is the lesson\'s teaching convention, not a laboratory policy or a label.</p></div>' +
        '<p class="s8-score">Reports checked: ' + done + ' of ' + CASES.length + '. Fully matching: ' + right + '.</p>';
      root.querySelector('#s8-fb').innerHTML = h;
    }

    root.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || checked[cur]) return;
      if (t.type === 'radio') answers[cur] = { readout: t.value, steps: answers[cur].steps };
      else if (t.type === 'checkbox') {
        var on = Array.prototype.slice.call(root.querySelectorAll('input[type=checkbox]:checked')).map(function (x) { return x.value; });
        answers[cur] = { readout: answers[cur].readout, steps: on };
      }
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      var act = b.getAttribute('data-act');
      if (act === 'check') {
        if (!answers[cur].readout) { root.querySelector('#s8-fb').innerHTML = '<p class="s8-note">Choose a readout first.</p>'; return; }
        checked[cur] = true; render();
        var fb = root.querySelector('#s8-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' });
      } else if (act === 'reset') { answers[cur] = { readout: '', steps: [] }; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { s8lab: function (host) { lab(host); } };
  window.S8_TEST = { readout: readout, nextSteps: nextSteps, germlineFlag: germlineFlag, chipRisk: chipRisk, evidenceTier: evidenceTier, countsAsAlteration: countsAsAlteration, scoreCase: scoreCase, CASES: CASES, READOUTS: READOUTS, STEPS: STEPS };
})();
