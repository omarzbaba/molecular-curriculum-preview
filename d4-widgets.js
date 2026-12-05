/* D4 widgets: "Annotate a variant" bench. Five synthetic cases, each with database panels and one decision.
   Everything here is invented for teaching: fictional genes (SYN1 to SYN6), fictional accession numbers, invented counts.
   No patient data. Plugs into the lesson engine through window.LESSON_WIDGETS. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.d4-bench{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.d4-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}' +
    '.d4-case{margin:0 0 4px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.d4-id{font:600 15px var(--font-mono,monospace);margin:4px 0 2px;word-break:break-word}' +
    '.d4-brief{margin:4px 0 12px;font-size:15px}' +
    '.d4-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}' +
    '.d4-tabs .btn{min-height:40px;padding:0 14px;font-size:14px}' +
    '.d4-tabs .btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.d4-panel{border:1px solid var(--line);border-radius:var(--radius-sm);padding:12px 14px;background:var(--bg);font-size:15px}' +
    '.d4-panel h4{margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.d4-t{width:100%;border-collapse:collapse;font-size:14px}' +
    '.d4-t th,.d4-t td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.d4-t th{width:38%;font-weight:600;color:var(--muted);font-size:13px}' +
    '.d4-t td{font-variant-numeric:tabular-nums;word-break:break-word}' +
    '.d4-mono{font-family:var(--font-mono,monospace);font-size:13px}' +
    '.d4-bar{height:12px;border-radius:6px;background:var(--surface-2);border:1px solid var(--line-strong);overflow:hidden;min-width:120px}' +
    '.d4-bar i{display:block;height:100%;background:var(--accent)}' +
    '.d4-barrow{display:grid;grid-template-columns:minmax(120px,32%) 1fr 52px;gap:10px;align-items:center;margin:6px 0;font-size:14px}' +
    '.d4-view{border-left:3px solid var(--line-strong);padding:6px 12px;margin:12px 0 0;font-size:15px;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0}' +
    '.d4-view b{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}' +
    '.d4-q{margin-top:16px}' +
    '.d4-q p{margin:0 0 8px;font-weight:600}' +
    '.d4-opts{display:grid;gap:8px}' +
    '.d4-opt{display:block;width:100%;text-align:left;min-height:44px;padding:10px 14px;border-radius:12px;border:1px solid var(--line-strong);background:transparent;cursor:pointer;font:inherit;color:var(--text);line-height:1.4}' +
    '.d4-opt[disabled]{cursor:default}' +
    '.d4-opt.is-pick{border-width:2px;border-color:var(--text)}' +
    '.d4-opt.is-right{border-width:2px;border-color:var(--good)}' +
    '.d4-nav{display:flex;justify-content:space-between;gap:10px;margin-top:14px}' +
    '.d4-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  function rows(list) {
    return '<table class="d4-t"><tbody>' + list.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function bars(list) {
    return list.map(function (b) {
      return '<div class="d4-barrow"><span>' + esc(b[0]) + '</span><span class="d4-bar" role="img" aria-label="' + esc(b[0] + ': ' + b[1] + ' percent') + '"><i style="width:' + b[1] + '%"></i></span><b>' + b[1] + '%</b></div>';
    }).join('');
  }
  function panel(title, inner) { return '<div class="d4-panel"><h4>' + esc(title) + '</h4>' + inner + '</div>'; }

  var CASES = [
    {
      title: 'Case 1 of 5 · Same change, two transcripts',
      gene: 'SYN1 (fictional gene)',
      id: 'chrS:g.150G>A (synthetic coordinates)',
      brief: 'A tumor-free germline test. The caller reports one single-base change. The gene has two annotated transcripts. Switch between them and watch what changes, then decide what goes in the report.',
      toggle: true,
      tabs: [
        { k: 'tx', label: 'Transcript', html: function (t) {
          return t === 'mane'
            ? panel('NM_SYN001.3 · MANE Select', rows([['Name', '<span class="d4-mono">NM_SYN001.3:c.412G&gt;A p.(Glu138Lys)</span>'], ['Location', 'Exon 4 of 9'], ['Consequence', '<strong>missense_variant</strong>'], ['Note', 'Selected as the single representative transcript for the gene.']]))
            : panel('NM_SYN002.1 · alternative, shorter isoform', rows([['Name', '<span class="d4-mono">NC_SYN.1(NM_SYN002.1):c.289+210G&gt;A</span>'], ['Location', 'Intron 3 of 5, 210 bases from the nearest exon'], ['Consequence', '<strong>intron_variant</strong>'], ['Note', 'This isoform lacks exon 4, so the same position is intronic here.']]));
        } },
        { k: 'pop', label: 'Population', html: function () {
          return panel('Population database (synthetic)', rows([['Allele count', '0 (not observed)'], ['Coverage at this site', '97% of exome individuals at 20x or more'], ['Reading', 'Absent, and the site is well covered. Same on either transcript: the database stores the genomic change.']]));
        } },
        { k: 'cv', label: 'Clinical', html: function (t) {
          return panel('Clinical database (synthetic)', rows([['Record', 'Variant SYN-0001'], ['Submitted name', '<span class="d4-mono">NM_SYN001.3:c.412G&gt;A p.(Glu138Lys)</span>'], ['Classification', 'Likely pathogenic, germline'], ['Review status', 'Criteria provided, multiple submitters, no conflicts'], ['Last evaluated', '2025 (synthetic)']]) +
            (t === 'alt' ? '<p class="d4-note">Submitters used the MANE Select name. A tool or pipeline that matches on the name text alone could miss this record, even though it is the same variant. ClinVar itself can hold names on more than one transcript.</p>' : ''));
        } },
        { k: 'pr', label: 'Predictors', html: function (t) {
          return t === 'mane'
            ? panel('Missense predictor (synthetic)', rows([['Score', '0.88'], ['Developer label', 'damaging'], ['Reading', 'Applies: there is an amino-acid change on this transcript.']]))
            : panel('Missense predictor (synthetic)', rows([['Score', 'not applicable'], ['Reading', 'No amino-acid change on this transcript, so a missense predictor has nothing to score.']]));
        } }
      ],
      view: function (t) {
        return t === 'mane'
          ? 'Missense change in a coding exon, not seen in a well-covered population, already submitted as likely pathogenic. This deserves a full classification (D5).'
          : 'Deep intronic change with no predicted effect. A name-based match to the clinical record could fail. A reviewer who stopped here might drop it.';
      },
      q: 'Which description goes in the report, and why?',
      opts: [
        { t: 'The MANE Select name with its version: NM_SYN001.3:c.412G>A, p.(Glu138Lys). Name the other transcript only if it matters.', ok: true, why: 'MANE Select is the single transcript chosen jointly by RefSeq and Ensembl as a standard for reporting [[MORALES22]], and HGVS recommends the MANE transcript for human genes [[HGVSREF]]. Check first whether the gene also has a MANE Plus Clinical transcript, which exists where Select alone cannot report all known clinical variants [[MORALES22]]. Your laboratory\'s own policy still applies.' },
        { t: 'The alternative transcript, because the milder consequence is the safer call.', ok: false, why: 'Choosing the transcript by the answer you prefer is the trap. The same change was missense on one transcript and intronic on the other, so the choice decides the conclusion. Pick by a stated rule, not by outcome. [[MCCARTHY14]]' },
        { t: 'The gene and protein change only (SYN1 E138K). The transcript is not needed.', ok: false, why: 'HGVS says gene symbols should not be used to specify a transcript, and a RefSeq or Ensembl transcript description without a version is not valid. [[HGVSREF]]' },
        { t: 'Whichever transcript the annotation tool listed first.', ok: false, why: 'Tools differ in which transcripts they report and which they keep. Options such as pick-one or most-severe change what you see. [[VEPDOC]] In one large comparison, annotation tools and transcript sets disagreed on a sizeable share of variants. [[MCCARTHY14]]' }
      ]
    },
    {
      title: 'Case 2 of 5 · Absent from the population database',
      gene: 'SYN2 (fictional gene)',
      id: 'NM_SYN003.2:c.1033C>T p.(Arg345Trp)',
      brief: 'A missense change in a patient with a suspected dominant condition. The population database does not list it. Look at the Population tab before you decide what that means.',
      toggle: false,
      tabs: [
        { k: 'pop', label: 'Population', html: function () {
          return panel('Population database (synthetic)', rows([['Allele count', '0 (not observed)'], ['Allele number (chromosomes genotyped)', '43,800'], ['Allele number at a variant 30 bases away', '1,416,000 (in the next exon)']]) +
            '<p style="margin:10px 0 4px"><strong>Share of exome individuals sequenced at 20x or more</strong></p>' + bars([['This site', 3], ['Next exon', 97]]));
        } },
        { k: 'cv', label: 'Clinical', html: function () { return panel('Clinical database (synthetic)', '<p style="margin:0">No record for this variant.</p>'); } },
        { k: 'pr', label: 'Predictors', html: function () { return panel('Missense predictor (synthetic)', rows([['Score', '0.74'], ['Developer label', 'damaging']])); } }
      ],
      q: 'What does "absent from the population database" tell you here?',
      opts: [
        { t: 'Strong evidence that the variant is rare, which supports pathogenicity.', ok: false, why: 'Two problems. Absence is only consistent with pathogenicity: ClinGen\'s working group advised downgrading rarity or absence to supporting evidence, because most unrepresented variation is benign and databases are far from saturated. [[GUDMUNDSSON22]] And here the site was barely sequenced, so the absence says almost nothing.' },
        { t: 'Very little. Few individuals were adequately sequenced at this site, and even with good coverage, absence is only supporting evidence.', ok: true, why: 'Allele frequency is allele count divided by allele number, and allele number can differ a lot between positions because coverage varies. The guidance is to check the allele numbers of nearby variants and the coverage plots. [[GUDMUNDSSON22]] Each person also carries tens of variants that are absent from the database, so absence is common. [[GUDMUNDSSON22]]' },
        { t: 'A sign that the call is an artifact in the patient.', ok: false, why: 'The population database reflects other people\'s sequencing, not your patient\'s read data. Coverage at the site in the database may or may not match your assay. Judge the call itself in the viewer (lesson D3).' },
        { t: 'Evidence that the variant is benign, because it was not found in healthy people.', ok: false, why: 'Absence is not evidence of benignity either. With a well-covered site, absence would still be at most supporting evidence for pathogenicity. [[GUDMUNDSSON22]]' }
      ]
    },
    {
      title: 'Case 3 of 5 · An old one-star clinical entry',
      gene: 'SYN3 (fictional gene)',
      id: 'NM_SYN004.4:c.905T>C p.(Leu302Pro)',
      brief: 'The gene is linked to a severe, early-onset dominant condition (synthetic). The clinical database says Pathogenic. Read the whole record, not just the label.',
      toggle: false,
      tabs: [
        { k: 'cv', label: 'Clinical', html: function () {
          return panel('Clinical database (synthetic)', rows([['Classification', '<strong>Pathogenic</strong>, germline'], ['Review status', 'Criteria provided, single submitter (one star)'], ['Submitter', 'One clinical laboratory'], ['Last evaluated', 'June 2014'], ['Evidence described', 'None in the record'], ['Cited publications', 'None'], ['Other submissions', 'None']]));
        } },
        { k: 'pop', label: 'Population', html: function () {
          return panel('Population database (synthetic)', rows([['Allele count', '41 in 1,460,000 chromosomes'], ['Homozygous individuals', '3'], ['Ancestry groups with the variant', 'Five of five continental groups'], ['Coverage at this site', '98% of individuals at 20x or more']]));
        } },
        { k: 'pr', label: 'Predictors', html: function () { return panel('Missense predictor (synthetic)', rows([['Score', '0.91'], ['Developer label', 'damaging']])); } }
      ],
      q: 'How much weight does the clinical database entry carry on its own?',
      opts: [
        { t: 'Enough to accept it: a laboratory gave criteria, so it was reviewed.', ok: false, why: 'One star covers a single submitter with criteria (and also criteria with conflicting classifications). Here it is a single submitter. It is not consensus or expert review. The record is one laboratory\'s interpretation from 2014 with no evidence described. [[LANDRUM18]] [[CLINVARDOC]]' },
        { t: 'A lead, not proof. Check the evidence and date, and weigh it against the other data. Three homozygotes and a spread across ancestry groups do not fit a fully penetrant, severe dominant condition.', ok: true, why: 'ClinVar holds submitted interpretations, and review status shows what level of review supports them. [[LANDRUM18]] Laboratories often disagree and then resolve it by sharing data and reassessing with current criteria: 87.2% of reassessed discordant variants were resolved that way in one ClinGen study. [[HARRISON17]] The population data also sit badly with a fully penetrant dominant condition: three homozygotes, and carriers in all five ancestry groups. That is reasoning, not a sourced rule, and the old label could still be right. The weighting rules are the subject of D5.' },
        { t: 'Ignore it, because ClinVar is unreliable.', ok: false, why: 'It is a source of leads and shared evidence. Sharing interpretations through ClinVar is how laboratories find and resolve their differences. [[HARRISON17]]' },
        { t: 'Average the label with the population data and report likely pathogenic.', ok: false, why: 'Evidence is not averaged. Each line of evidence is weighed under a framework such as ACMG/AMP. [[RICHARDS15]]' }
      ]
    },
    {
      title: 'Case 4 of 5 · Predictors that disagree',
      gene: 'SYN4 (fictional gene)',
      id: 'NM_SYN005.1:c.620A>G p.(Tyr207Cys)',
      brief: 'A missense change with no clinical record and no population observations. Four predictors were run. The scores and labels are invented.',
      toggle: false,
      tabs: [
        { k: 'pr', label: 'Predictors', html: function () {
          return panel('Missense predictors (synthetic, four unnamed tools)', '<table class="d4-t"><thead><tr><th>Tool</th><th>Score</th><th>Developer label</th></tr></thead><tbody>' +
            [['Tool A', '0.92', 'damaging'], ['Tool B', '0.31', 'tolerated'], ['Tool C', '0.88', 'damaging'], ['Tool D', '0.55', 'possibly damaging']].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') +
            '</tbody></table><p class="d4-note">No calibration table is shown because these tools are fictional. For real tools, published tables give the score ranges that match each evidence strength.</p>');
        } },
        { k: 'pop', label: 'Population', html: function () { return panel('Population database (synthetic)', rows([['Allele count', '0 (not observed)'], ['Coverage at this site', '95% of individuals at 20x or more']])); } },
        { k: 'cv', label: 'Clinical', html: function () { return panel('Clinical database (synthetic)', '<p style="margin:0">No record for this variant.</p>'); } }
      ],
      q: 'What can these four predictors contribute?',
      opts: [
        { t: 'Three of four say damaging, so the variant is likely pathogenic.', ok: false, why: 'Counting votes is what the ACMG/AMP wording invited ("consensus of multiple predictors"), but that approach lacked quantitative support. ClinGen later calibrated individual tools to score ranges instead. [[PEJAVER22]]' },
        { t: 'Supporting-level evidence at most by default. More only if a calibrated score range for a named tool allows it. The disagreement lowers confidence.', ok: true, why: 'ACMG/AMP specifies predictors as supporting evidence. ClinGen calibrated thirteen missense tools: most reached supporting level, multiple reached moderate and several strong, depending on the score. [[PEJAVER22]] Evaluations of these tools can also be over-optimistic when training and test data overlap. [[GRIMM15]]' },
        { t: 'Nothing. Predictors should be ignored.', ok: false, why: 'Calibrated predictors can provide supporting or stronger evidence for pathogenicity or benignity. [[PEJAVER22]]' },
        { t: 'Use the highest score, because it is the most sensitive.', ok: false, why: 'Picking the most favorable tool after the fact is selection, not calibration. A tool\'s own label (damaging or tolerated) is not an evidence strength. [[PEJAVER22]]' }
      ]
    },
    {
      title: 'Case 5 of 5 · A high count in a cancer database',
      gene: 'SYN5 (fictional gene)',
      id: 'NM_SYN006.2:c.254T>G p.(Leu85Arg)',
      brief: 'A tumor sequencing result. The patient\'s tumor is "type Z" (synthetic). The variant allele fraction is 31%. Look at the cancer and knowledge-base panels.',
      toggle: false,
      tabs: [
        { k: 'ca', label: 'Cancer database', html: function () {
          return panel('Somatic catalogue (COSMIC-style, synthetic)', rows([['Samples with this change', '382'], ['By tumor type', 'Type Y: 351 · Type Z (this patient\'s): 9 · other: 22'], ['Rank within the gene', 'Most frequent change in SYN5']]) +
            '<p class="d4-note">Real COSMIC use for patient reporting needs a commercial licence. See the Sources step.</p>');
        } },
        { k: 'kb', label: 'Knowledge base', html: function () {
          return panel('Curated knowledge base (OncoKB-style, synthetic)', rows([['Biological effect', 'Likely oncogenic'], ['Therapy evidence', 'Drug X: evidence level shown for type Y only'], ['Type Z entry', 'No therapy evidence listed']]));
        } },
        { k: 'pop', label: 'Population', html: function () { return panel('Population database (synthetic)', rows([['Allele count', '0 (not observed)']])); } }
      ],
      q: 'What does the count of 382 tumor samples tell you?',
      opts: [
        { t: 'That a drug evidence level from type Y applies to this patient\'s type Z tumor.', ok: false, why: 'A sample count is not treatment evidence. OncoKB-type resources stratify treatment implications by level of evidence from approvals, guidelines and the literature. [[CHAKRAVARTY17]] Whether evidence carries over to another tumor type is a tiering question (D6) and is not sourced in this lesson.' },
        { t: 'That the change recurs in tumors. That is one line of evidence about whether it is oncogenic, separate from treatment evidence.', ok: true, why: 'COSMIC is a curated catalogue of somatic mutations from published tumor samples. [[TATE19]] The ClinGen, CGC and VICC oncogenicity standard lists somatic frequency among the data types used to judge oncogenicity, and treats oncogenicity as its own question beside diagnostic, prognostic and therapeutic implications. [[HORAK22]] The standard\'s hotspot criterion uses cancerhotspots.org, and COSMIC counts are not adjusted for nucleotide mutability. [[HORAK22]]' },
        { t: 'That about one person in 380 carries it in the germline.', ok: false, why: 'COSMIC counts somatic changes in tumor samples. It does not report population frequency. [[TATE19]] A population database such as gnomAD is the place to look for germline frequency. [[GUDMUNDSSON22]]' },
        { t: 'Nothing, because counts from published studies are only research data.', ok: false, why: 'Recurrence is used as evidence in oncogenicity classification. [[HORAK22]] It is one input and needs the other lines of evidence beside it.' }
      ]
    }
  ];

  function bench(host, ctx) {
    var idx = 0, answers = {}, tabOf = {}, trOf = {};
    host.innerHTML = '<div class="d4-bench"><div class="d4-top"><span class="meta">Synthetic cases only. Fictional genes, accessions and counts.</span></div>' +
      '<div data-r="head"></div><div data-r="toggle"></div><div class="d4-tabs" role="group" aria-label="Database panels" data-r="tabs"></div>' +
      '<div data-r="panel" aria-live="polite"></div><div data-r="view"></div><div class="d4-q" data-r="q"></div><div data-r="res" aria-live="polite"></div>' +
      '<div class="d4-nav"><button type="button" class="btn ghost" data-nav="-1">← Previous case</button><button type="button" class="btn" data-nav="1">Next case →</button></div></div>';
    var $ = function (s) { return host.querySelector(s); };
    /* Feedback text uses short author-year tags; every source is also cited by number in the lesson text. */
    function resolveRefs(s) {
      var refs = (window.LESSON && window.LESSON.refs) || {};
      return String(s).replace(/\[\[(\w+)\]\]/g, function (_, id) { return refs[id] ? '(' + esc(refs[id].short || id) + ')' : ''; });
    }

    function render() {
      var c = CASES[idx], tab = tabOf[idx] || c.tabs[0].k, tr = trOf[idx] || 'mane', a = answers[idx];
      $('[data-r=head]').innerHTML = '<p class="d4-case">' + esc(c.title) + '</p><p class="d4-id">' + esc(c.gene) + ' · ' + esc(c.id) + '</p><p class="d4-brief">' + esc(c.brief) + '</p>';
      $('[data-r=toggle]').innerHTML = c.toggle ? '<div class="seg" role="group" aria-label="Choose transcript" style="margin-bottom:6px">' +
        [['mane', 'Transcript 1: MANE Select'], ['alt', 'Transcript 2: alternative']].map(function (o) { return '<button type="button" data-tr="' + o[0] + '" aria-pressed="' + (tr === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' : '';
      $('[data-r=tabs]').innerHTML = c.tabs.map(function (t) { return '<button type="button" class="btn ghost" data-tab="' + t.k + '" aria-pressed="' + (tab === t.k) + '">' + esc(t.label) + '</button>'; }).join('');
      var cur = c.tabs.filter(function (t) { return t.k === tab; })[0] || c.tabs[0];
      $('[data-r=panel]').innerHTML = cur.html(tr);
      $('[data-r=view]').innerHTML = c.view ? '<div class="d4-view"><b>What you would conclude from this view alone</b>' + esc(c.view(tr)) + '</div>' : '';
      $('[data-r=q]').innerHTML = '<p>' + esc(c.q) + '</p><div class="d4-opts">' + c.opts.map(function (o, i) {
        var cls = 'd4-opt' + (a === i ? ' is-pick' : '') + (a !== undefined && o.ok ? ' is-right' : '');
        return '<button type="button" class="' + cls + '" data-o="' + i + '"' + (a !== undefined ? ' disabled' : '') + '>' + (a === i ? (o.ok ? '✓ ' : '▲ ') : (a !== undefined && o.ok ? '✓ ' : '')) + esc(o.t) + '</button>';
      }).join('') + '</div>';
      var res = $('[data-r=res]');
      if (a !== undefined) {
        var pick = c.opts[a], right = c.opts.filter(function (o) { return o.ok; })[0];
        res.innerHTML = '<div class="callout" style="margin-top:12px"><strong>' + (pick.ok ? 'Matches the intended answer' : 'Not the intended answer') + '</strong>' +
          (pick.ok ? '' : '<p style="margin:0 0 8px">Why that choice falls short: ' + resolveRefs(esc(pick.why)) + '</p><p style="margin:0"><b>Intended answer:</b> ' + resolveRefs(esc(right.t)) + ' ') + resolveRefs(esc(pick.ok ? pick.why : right.why)) + (pick.ok ? '' : '</p>') + '</div>';
        var done = Object.keys(answers).length;
        if (done === CASES.length) {
          var good = CASES.filter(function (cc, i) { return cc.opts[answers[i]].ok; }).length;
          res.insertAdjacentHTML('beforeend', '<p class="meta" style="margin-top:10px">All cases answered: ' + good + ' of ' + CASES.length + ' matched the intended answer.</p>');
        }
      } else res.innerHTML = '';
      $('[data-nav="-1"]').disabled = idx === 0;
      $('[data-nav="1"]').disabled = idx === CASES.length - 1;
    }

    host.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tab]'), g = e.target.closest('[data-tr]'), o = e.target.closest('[data-o]'), n = e.target.closest('[data-nav]');
      if (t) { tabOf[idx] = t.getAttribute('data-tab'); render(); }
      else if (g) { trOf[idx] = g.getAttribute('data-tr'); render(); }
      else if (o && !o.disabled) { answers[idx] = +o.getAttribute('data-o'); render(); }
      else if (n && !n.disabled) { idx = Math.max(0, Math.min(CASES.length - 1, idx + (+n.getAttribute('data-nav')))); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { annotateBench: function (host, st, P) { bench(host, P); } };
})();
