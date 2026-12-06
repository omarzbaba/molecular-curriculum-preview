/* G8 widgets: "Tumor to germline" triage lab. Four invented cases, each with a short chain of decisions.
   Everything here is synthetic: invented patients, invented results, invented variant descriptions. No patient data.
   The answer key follows the rule card printed in the lab step of the lesson (a teaching convention, not a guideline).
   Plugs into the lesson engine through window.LESSON_WIDGETS. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.g8-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.g8-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}' +
    '.g8-kick{margin:0 0 4px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.g8-brief{margin:4px 0 12px;font-size:15px}' +
    '.g8-t{width:100%;border-collapse:collapse;font-size:14px;margin:0 0 6px}' +
    '.g8-t th,.g8-t td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.g8-t th{width:36%;font-weight:600;color:var(--muted);font-size:13px}' +
    '.g8-t tr.g8-new td,.g8-t tr.g8-new th{background:var(--surface-2)}' +
    '.g8-q{margin-top:16px}' +
    '.g8-q p{margin:0 0 8px;font-weight:600}' +
    '.g8-opts{display:grid;gap:8px}' +
    '.g8-opt{display:block;width:100%;text-align:left;min-height:44px;padding:10px 14px;border-radius:12px;border:1px solid var(--line-strong);background:transparent;cursor:pointer;font:inherit;color:var(--text);line-height:1.4}' +
    '.g8-opt[disabled]{cursor:default}' +
    '.g8-opt.is-pick{border-width:2px;border-color:var(--text)}' +
    '.g8-opt.is-right{border-width:2px;border-color:var(--good)}' +
    '.g8-why{border-left:3px solid var(--line-strong);padding:8px 12px;margin:12px 0 0;font-size:15px;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0}' +
    '.g8-why b{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}' +
    '.g8-why.is-good b{color:var(--good)}.g8-why.is-bad b{color:var(--warn)}' +
    '.g8-nav{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;flex-wrap:wrap}' +
    '.g8-score{font-size:14px;color:var(--muted)}' +
    '.g8-done{margin-top:14px;font-weight:600}' +
    '.g8-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  /* Each stage: q, opts, correct (index), why (shown after the answer), reveal (rows added to the data table after the answer). */
  var CASES = [
    {
      title: 'Case 1 of 4 · A cancer on the right side of the colon',
      brief: 'A 67-year-old woman has a colon cancer. Nobody in her family has had cancer at a young age. The laboratory ran universal tumor screening. Decide the next test.',
      rows: [['Tumor', 'Colon adenocarcinoma, right side'], ['MMR proteins (IHC)', 'MLH1 lost · PMS2 lost · MSH2 present · MSH6 present'], ['Microsatellite instability', 'MSI-high'], ['Family history', 'No cancer under age 60']],
      stages: [
        {
          q: 'Which test comes next?',
          opts: ['A germline mismatch repair gene panel with deletion and duplication analysis', 'A germline test of her siblings, before testing her', 'A tumor triage test: BRAF V600E, or MLH1 promoter methylation', 'Sequencing of the mismatch repair genes in the tumor'],
          correct: 2,
          why: 'Rule 1. Loss of MLH1 and PMS2 together has a common sporadic cause, silencing of the MLH1 promoter in the tumor, so a tumor test is used to sort the cases before any germline test. Either BRAF V600E or MLH1 promoter methylation can be used. Testing relatives before the patient cannot work, because a relative has no way to know which variant to look for.',
          reveal: [['BRAF V600E', 'Detected']]
        },
        {
          q: 'How should this result be read?',
          opts: ['Lynch syndrome is confirmed. Offer testing to all first-degree relatives.', 'The result is uninterpretable. Sequence the mismatch repair genes in the tumor next.', 'A germline MLH1 variant is excluded with certainty. No one in the family can ever have Lynch syndrome.', 'Probably sporadic silencing of MLH1. Germline testing is not usually needed without a suggestive history.'],
          correct: 3,
          why: 'Rules 1 and 3. BRAF V600E points strongly to a sporadic tumor but is a probability, not a proof: a small share of germline carriers also have it. With no history to suggest Lynch syndrome, germline testing is not triggered. If her age or family history had been suggestive, rule 3 would apply instead (see Case 2).',
          reveal: null
        }
      ]
    },
    {
      title: 'Case 2 of 4 · The logic points the wrong way (1)',
      brief: 'A 38-year-old woman has an endometrial cancer. Her mother had colon cancer at 44. The laboratory has already run the tumor triage test.',
      rows: [['Tumor', 'Endometrial carcinoma'], ['MMR proteins (IHC)', 'MLH1 lost · PMS2 lost · MSH2 present · MSH6 present'], ['Microsatellite instability', 'MSI-high'], ['MLH1 promoter methylation (tumor)', 'Present'], ['Family history', 'Mother: colon cancer at 44']],
      stages: [
        {
          q: 'Tumor methylation is present. What is the next step?',
          opts: ['Offer germline testing anyway, given her age and family history, with a check for constitutional MLH1 methylation in blood.', 'Stop. Methylation means the cancer is sporadic.', 'Sequence the mismatch repair genes in the tumor only.', 'Repeat the IHC on a different block, then decide.'],
          correct: 0,
          why: 'Rule 3. Tumor methylation argues for a sporadic cancer in an older patient with no history. A 38-year-old with an affected parent is a different pre-test situation, and tumor methylation does not exclude a germline cause. Stopping here is the error the lab is built to show.',
          reveal: [['Germline sequencing and deletion/duplication', 'No MLH1, MSH2, MSH6, PMS2 or EPCAM variant'], ['MLH1 promoter methylation (blood DNA)', 'Present']]
        },
        {
          q: 'How should the blood result be read?',
          opts: ['Sporadic cancer, because no sequence variant was found.', 'A laboratory artifact. Discard the result.', 'A constitutional MLH1 epimutation (methylation in normal cells), a reported cause of Lynch syndrome. Refer to clinical genetics.', 'A variant of uncertain significance in MLH1.'],
          correct: 2,
          why: 'Constitutional methylation of MLH1 is a reported cause of Lynch syndrome and was counted as such in the program the lesson draws on. It is an epigenetic change, not a sequence variant, so it is not a variant of uncertain significance and it is not sporadic. The tumor methylation in this case was therefore not a reason to stop. Primary MLH1 epimutations are often de novo and not inherited in a Mendelian way, whereas secondary ones, caused by a genetic defect in cis, can be inherited, so what it means for her relatives is a question for clinical genetics.',
          reveal: null
        }
      ]
    },
    {
      title: 'Case 3 of 4 · MSH2 and MSH6 are lost',
      brief: 'A 41-year-old man has a colon cancer. His mother had an endometrial cancer at 52. Decide how to test.',
      rows: [['Tumor', 'Colon adenocarcinoma'], ['MMR proteins (IHC)', 'MSH2 lost · MSH6 lost · MLH1 present · PMS2 present'], ['Microsatellite instability', 'MSI-high'], ['Family history', 'Mother: endometrial cancer at 52']],
      stages: [
        {
          q: 'Which test comes next?',
          opts: ['BRAF V600E on the tumor', 'MLH1 promoter methylation on the tumor', 'Germline testing: sequencing of the four genes plus deletion and duplication analysis, including the 3′ end of EPCAM', 'Sequencing of the mismatch repair genes in the tumor, before any germline test'],
          correct: 2,
          why: 'Rule 2. BRAF V600E and MLH1 methylation answer a question about MLH1 silencing. MLH1 is present here, so they do not apply. With MSH2 and MSH6 lost, the first question is whether a germline variant explains it. The germline test must look for large deletions as well as small variants, and must include the 3′ end of EPCAM. In this exercise\'s framework, tumor sequencing comes after an uninformative germline result (Case 4); Dixon describes upfront tumor sequencing as a comparable alternative.',
          reveal: [['Sequencing: MLH1, MSH2, MSH6, PMS2', 'No pathogenic variant'], ['Deletion/duplication analysis', 'Heterozygous deletion of the 3′ exons of EPCAM. MSH2 itself is not deleted.']]
        },
        {
          q: 'How should this result be read?',
          opts: ['Normal MSH2 sequencing excludes Lynch syndrome. The result is a false alarm.', 'A variant of uncertain significance. Re-sequence MSH2.', 'A tumor-only finding that relatives do not need to know about.', 'Lynch syndrome. The 3′ EPCAM deletion silences MSH2 by methylation, and relatives can be offered testing for this deletion.'],
          correct: 3,
          why: 'Rules 2 and 5. A deletion at the 3′ end of EPCAM can switch off the MSH2 copy beside it, so the cause sits outside MSH2. It is a germline finding that counts as Lynch syndrome, and the specific deletion can be tested in relatives. This is why the germline test must include deletion analysis.',
          reveal: null
        }
      ]
    },
    {
      title: 'Case 4 of 4 · The logic points the wrong way (2)',
      brief: 'A 44-year-old man has a colon cancer. His father had colon cancer at 61. The germline test is already back and is negative. The tumor is still mismatch repair deficient. Decide what to do with that mismatch.',
      rows: [['Tumor', 'Colon adenocarcinoma'], ['MMR proteins (IHC)', 'MSH2 lost · MSH6 lost · MLH1 present · PMS2 present'], ['Microsatellite instability', 'MSI-high'], ['Germline: sequencing and deletion/duplication of MLH1, MSH2, MSH6, PMS2, EPCAM', 'No pathogenic or likely pathogenic variant. No variant of uncertain significance.'], ['Family history', 'Father: colon cancer at 61']],
      stages: [
        {
          q: 'The tumor is deficient but the germline test is negative. What now?',
          opts: ['Call it sporadic and stop. Nothing more can be learned.', 'Offer cascade testing to relatives anyway.', 'Repeat the germline test on a saliva sample.', 'Sequence the mismatch repair genes in the tumor, to look for two acquired hits.'],
          correct: 3,
          why: 'Rule 4. A deficient tumor with a negative germline test is called Lynch-like. The tumor itself can explain the deficiency if both copies of a mismatch repair gene were lost by acquired events. Calling it sporadic without looking leaves the question open. Cascade testing needs a variant to test for, and there is none.',
          reveal: [['Tumor purity', '80% tumor cells'], ['Tumor sequencing: MSH2 variant A', 'Frameshift, variant allele fraction 41%. Not seen in blood.'], ['Tumor sequencing: MSH2 variant B', 'Nonsense, variant allele fraction 38%. Not seen in blood.']]
        },
        {
          q: 'How should this tumor result be read?',
          opts: ['Lynch syndrome is unlikely: two acquired hits in MSH2 explain the loss. Relatives follow their own family history and are not tested for the tumor variants.', 'Lynch syndrome is confirmed. Test relatives for the two MSH2 variants.', 'The germline test must have been wrong. Repeat it.', 'The tumor result cannot be used, because the variants are absent from blood.'],
          correct: 0,
          why: 'Rules 4 and 5. Two different pathogenic variants in the tumor, each near the 40% expected for one altered copy in an 80% tumor, and neither in blood, fit two acquired hits, provided the two variants are in trans (on different copies) or loss of heterozygosity is shown, so phasing or LOH must be demonstrated for biallelic loss. Being absent from blood is the expected finding for acquired variants, so it is not a reason to discard the result. The variants are not inherited, so there is nothing to test for in relatives. If the tumor sequencing had found no explanation, the case would stay unexplained and the family would still need a cautious, history-based plan.',
          reveal: null
        }
      ]
    }
  ];

  function triage(host) {
    var cur = 0;
    var S = CASES.map(function () { return { stage: 0, picks: [], done: false }; });
    var firstTry = {}; /* "case-stage" -> true/false, counted once */
    var total = CASES.reduce(function (n, c) { return n + c.stages.length; }, 0);

    host.innerHTML = '<div class="g8-lab"><div class="g8-top"><span class="seg" role="group" aria-label="Cases"></span></div><div id="g8-body"></div></div>';
    var seg = host.querySelector('.seg'), body = host.querySelector('#g8-body');
    seg.innerHTML = CASES.map(function (c, i) { return '<button type="button" data-c="' + i + '" aria-pressed="' + (i === 0) + '">Case ' + (i + 1) + '</button>'; }).join('');

    function scoreText() {
      var right = 0, tried = 0;
      Object.keys(firstTry).forEach(function (k) { tried++; if (firstTry[k]) right++; });
      return right + ' of ' + total + ' decisions right on the first try (' + tried + ' answered)';
    }

    function rowsUpTo(c, st, withReveal) {
      /* base rows, then reveals from every answered stage */
      var rows = c.rows.map(function (r) { return { r: r, isNew: false }; });
      c.stages.forEach(function (s, i) {
        if (s.reveal && (i < st.stage || (i === st.stage && withReveal))) {
          s.reveal.forEach(function (r) { rows.push({ r: r, isNew: i === st.stage && withReveal }); });
        }
      });
      return rows;
    }

    function render() {
      var c = CASES[cur], st = S[cur];
      Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b, i) { b.setAttribute('aria-pressed', String(i === cur)); });
      var stage = c.stages[Math.min(st.stage, c.stages.length - 1)];
      var answered = st.picks[st.stage] !== undefined;
      var rows = rowsUpTo(c, st, answered);
      var html = '<p class="g8-kick">' + esc(c.title) + '</p><p class="g8-brief">' + esc(c.brief) + '</p>' +
        '<table class="g8-t"><tbody>' + rows.map(function (x) { return '<tr' + (x.isNew ? ' class="g8-new"' : '') + '><th scope="row">' + esc(x.r[0]) + '</th><td>' + esc(x.r[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
      if (!st.done) {
        html += '<div class="g8-q"><p id="g8-qt">Decision ' + (st.stage + 1) + ' of ' + c.stages.length + '. ' + esc(stage.q) + '</p><div class="g8-opts" role="group" aria-labelledby="g8-qt">' +
          stage.opts.map(function (o, i) {
            var cls = 'g8-opt';
            if (answered) { if (i === stage.correct) cls += ' is-right'; else if (i === st.picks[st.stage]) cls += ' is-pick'; }
            return '<button type="button" class="' + cls + '" data-o="' + i + '"' + (answered ? ' disabled' : '') + '>' + esc(o) + '</button>';
          }).join('') + '</div></div>';
        if (answered) {
          var ok = st.picks[st.stage] === stage.correct;
          html += '<div class="g8-why ' + (ok ? 'is-good' : 'is-bad') + '" role="status"><b>' + (ok ? 'Correct' : 'Not the best choice. The best choice is outlined') + '</b>' + esc(stage.why) + '</div>' +
            '<div class="g8-nav"><span class="g8-score">' + esc(scoreText()) + '</span><button type="button" class="btn primary" id="g8-next">' + (st.stage + 1 < c.stages.length ? 'Next decision' : 'Finish this case') + '</button></div>';
        } else {
          html += '<p class="g8-note">' + esc(scoreText()) + '</p>';
        }
      } else {
        html += '<p class="g8-done">Case complete.</p><div class="g8-nav"><span class="g8-score">' + esc(scoreText()) + '</span><span>' +
          (cur + 1 < CASES.length ? '<button type="button" class="btn primary" id="g8-case">Next case</button> ' : '') + '<button type="button" class="btn ghost" id="g8-reset">Redo this case</button></span></div>';
      }
      body.innerHTML = html;
    }

    host.addEventListener('click', function (e) {
      var t = e.target;
      var cb = t.closest('[data-c]');
      if (cb) { cur = +cb.getAttribute('data-c'); render(); return; }
      var ob = t.closest('.g8-opt');
      if (ob && !ob.disabled) {
        var st = S[cur], c = CASES[cur], key = cur + '-' + st.stage, i = +ob.getAttribute('data-o');
        if (st.picks[st.stage] === undefined) {
          st.picks[st.stage] = i;
          if (!(key in firstTry)) firstTry[key] = (i === c.stages[st.stage].correct);
        }
        render(); return;
      }
      if (t.closest('#g8-next')) {
        var s2 = S[cur];
        if (s2.stage + 1 < CASES[cur].stages.length) { s2.stage += 1; } else { s2.done = true; }
        render(); return;
      }
      if (t.closest('#g8-case')) { cur = Math.min(CASES.length - 1, cur + 1); render(); return; }
      if (t.closest('#g8-reset')) { S[cur] = { stage: 0, picks: [], done: false }; render(); return; }
    });
    render();
  }

  window.LESSON_WIDGETS = { triage: function (host) { triage(host); } };
})();
