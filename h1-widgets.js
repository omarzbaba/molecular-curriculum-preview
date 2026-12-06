/* H1 widgets: test-selection and specimen-choice workbench. Five synthetic cases; the learner picks one specimen and switches on tests,
   then checks against a key that says why each test is needed, acceptable or better avoided, and whether the reason is a source or a teaching convention.
   Everything here is invented: counts, timings and clinical scenes. No patient data.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix h1-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.h1-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.h1-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.h1-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h1-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h1-tabs button.done::after{content:" \\2713"}' +
    '.h1-kick{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.h1-ttl{font:600 17px var(--font-display);margin:4px 0 8px}' +
    '.h1-brief{margin:0 0 12px;padding-left:20px;font-size:15px}.h1-brief li{margin:3px 0}' +
    '.h1-sec{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:10px 0;background:var(--bg)}' +
    '.h1-sec h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.h1-sec p{margin:2px 0 8px;font-size:15px}' +
    '.h1-opts{display:flex;flex-wrap:wrap;gap:6px}' +
    '.h1-opts button{min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer;text-align:left}' +
    '.h1-opts button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.h1-opts button:disabled{cursor:default;opacity:.85}' +
    '.h1-opts button:focus-visible,.h1-tabs button:focus-visible,.h1-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.h1-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.h1-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h1-act button.h1-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h1-act button:disabled{opacity:.6;cursor:default}' +
    '.h1-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.h1-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.h1-key ul{margin:6px 0;padding-left:20px}.h1-key li{margin:4px 0}' +
    '.h1-ok{color:var(--good);font-weight:600}.h1-bad{color:var(--warn);font-weight:600}' +
    '.h1-basis{display:inline-block;font-size:12px;color:var(--muted);margin-left:4px}' +
    '.h1-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  /* verdicts: need = should be sent; ok = acceptable, no penalty; avoid = better not sent for this question.
     Specimen verdicts: best, ok, poor. basis names a source in the lesson or marks a teaching convention (own rule, no source). */
  var CONV = 'Teaching convention (this lesson\'s own rule; no source read for it)';

  var CASES = [
    {
      title: 'Case 1', subject: 'New acute leukemia: what the diagnostic sample is for',
      brief: [
        'Synthetic adult with new cytopenias and circulating blasts (invented count: 38 percent of the white cells on the smear). Acute leukemia is suspected; no treatment given yet.',
        'The clinician wants the diagnosis, genetic risk information, and a way to follow the disease after treatment.'
      ],
      specimen: {
        prompt: 'Which specimen do you ask for?',
        opts: [
          { id: 'a', label: 'Fresh bone marrow aspirate, with separate tubes assigned to each test', v: 'best', why: 'A fresh unfixed aspirate can supply living cells for karyotype, intact cells for flow and nucleic acid for molecular tests.', basis: CONV },
          { id: 'b', label: 'Peripheral blood only, because blasts circulate', v: 'ok', why: 'Blood can be acceptable when marrow cannot be obtained, but the lab\'s own policy decides which tests it supports, and the sources read here do not set a rule.', basis: CONV },
          { id: 'c', label: 'A decalcified, formalin-fixed core biopsy only', v: 'poor', why: 'Decalcification and fixation are poor starting points for karyotype and for RNA. Low-quality FFPE DNA is also short-fragmented and can miss long amplicons.', basis: 'Fixed-DNA point: Scheijen 2019. The rest: teaching convention' }
        ]
      },
      tests: [
        { id: 'flow', label: 'Flow cytometry immunophenotyping', v: 'need', why: 'Immunophenotyping is part of a complete acute leukemia diagnosis.', basis: 'Arber 2017 (CAP/ASH abstract)' },
        { id: 'karyo', label: 'Karyotype', v: 'need', why: 'Karyotype is part of a complete acute leukemia diagnosis, and is routine in about 96 percent of respondents in one survey.', basis: 'Arber 2017; George 2017' },
        { id: 'mol', label: 'Targeted molecular testing chosen for the lineage', v: 'ok', why: 'The CAP/ASH abstract says a complete diagnosis often needs molecular testing, but "often" is not "always", so it is not scored as required here. Whether and which genes depends on the lineage and classification, which this lesson did not read.', basis: 'Arber 2017 (abstract only)' },
        { id: 'fish', label: 'FISH panel', v: 'ok', why: 'Routine for 81 to 85 percent of respondents in one survey. Whether it is needed depends on the karyotype and the question, and a survey is not a standard.', basis: 'George 2017' },
        { id: 'mark', label: 'Record a trackable marker (phenotype and any specific mutation or fusion) in the report', v: 'need', why: 'The diagnostic result is the only chance to identify what a later MRD test should follow. The ELN-DAVID roadmap recommends a LAIP or molecular marker be evaluated at diagnosis.', basis: 'Ravandi 2023' },
        { id: 'igtr', label: 'IG/TR clonality PCR', v: 'ok', why: 'It does not answer lineage or genetic risk. The lineage is not stated in this brief, though. If the blasts are lymphoid, IG/TR clonal products found at diagnosis can supply targets for later MRD, so this is a lineage-dependent option, not an error.', basis: 'van Dongen 2003 (abstract); lineage dependence: teaching convention' },
        { id: 'mrdq', label: 'Quantitative MRD assay now', v: 'avoid', why: 'There is no remission to measure against yet, and the marker has not been defined. The diagnostic result defines it.', basis: CONV }
      ],
      explain: 'The diagnostic specimen has two jobs: classify the disease and set up the follow-up. The lab key treats flow, karyotype and recording a marker as needed. Molecular testing is scored as acceptable, not required, because the CAP/ASH abstract says only "often"; which genes depends on the current classification, which was not read.'
    },
    {
      title: 'Case 2', subject: 'AML in remission: which specimen and which marker',
      brief: [
        'Synthetic AML patient after two cycles of intensive treatment, in morphologic remission (invented marrow blast count: 2 percent).',
        'At diagnosis the sample showed an NPM1 mutation, a DNMT3A variant (invented allele fraction 46 percent) and a TET2 variant (invented allele fraction 41 percent), and a leukemia-associated phenotype was recorded.',
        'The question is MRD. Two aspirate pulls are available: a small first-pull syringe and a later large-volume pull that looks blood-rich.'
      ],
      specimen: {
        prompt: 'Which specimen do you test for MRD?',
        opts: [
          { id: 'a', label: 'Small-volume first-pull marrow aspirate', v: 'best', why: 'The roadmap names a small volume of first-pull marrow to avoid hemodilution as a specimen for MRD.', basis: 'Ravandi 2023' },
          { id: 'b', label: 'The later large-volume pull, because it has more cells', v: 'poor', why: 'A later pull is mixed with blood. The roadmap\'s preference for first pull is to avoid hemodilution, so a diluted sample can understate residual disease (the mechanism is the lesson\'s own explanation).', basis: 'Ravandi 2023 (first pull); mechanism: teaching convention' },
          { id: 'c', label: 'Peripheral blood', v: 'ok', why: 'Blood can be used. The roadmap says molecular MRD can be in marrow or blood with up to tenfold lower sensitivity in blood (attributed to experience in intensively treated patients, low-level evidence). Its caveat that flow MRD in blood is not validated applies to lower-intensity treatment; this patient had intensive treatment, whose specifics are in the ELN 2021 text, which was not read.', basis: 'Ravandi 2023 (lower-intensity roadmap; applied here by analogy)' }
        ]
      },
      tests: [
        { id: 'npm1', label: 'NPM1 mutation RT-qPCR', v: 'need', why: 'A leukemia-defining NPM1 mutation was recorded at diagnosis. The roadmap lists qPCR for mutant NPM1 as an MRD modality and reports it prognostic in marrow in lower-intensity treatment. ELN 2021 guidance for intensive treatment was not read.', basis: 'Ravandi 2023' },
        { id: 'flow', label: 'Flow MRD using the diagnostic phenotype', v: 'ok', why: 'Flow is applicable to more than 90 percent of AML and a phenotype was recorded at diagnosis. Reasonable alongside the molecular test. Numeric cutoffs are not taught here.', basis: 'Ravandi 2023' },
        { id: 'dnmt3a', label: 'Track the DNMT3A variant as the MRD marker', v: 'avoid', why: 'DNMT3A, TET2 and ASXL1 variants are typical clonal hematopoiesis genes and may not carry the relapse risk of persisting AML-defining lesions. A persistent DNMT3A variant alone is not residual leukemia.', basis: 'Ravandi 2023' },
        { id: 'tet2', label: 'Track the TET2 variant as the MRD marker', v: 'avoid', why: 'Same reason as DNMT3A: a clonal hematopoiesis-type variant may persist without leukemic relapse risk.', basis: 'Ravandi 2023' },
        { id: 'karyo', label: 'Repeat karyotype as the MRD test', v: 'avoid', why: 'Karyotype looks at dividing cells in a limited number of metaphases and is far less sensitive than flow or molecular methods for small residual burdens.', basis: CONV },
        { id: 'blast', label: 'Marrow morphology blast count alone as the MRD test', v: 'avoid', why: 'Morphology confirms remission (under 5 percent blasts with count recovery) but is the level MRD tests look below, so it cannot answer the MRD question. It is fine as an adjunct, not as the test.', basis: 'Ravandi 2023 (remission definition)' }
      ],
      explain: 'The specimen decision protects against a falsely reassuring dilute sample. The marker decision protects against false alarm: the DNMT3A and TET2 variants were real, but they cannot stand in for the leukemia-specific marker. In practice the full ELN 2021 text sets thresholds and time points; this lesson did not read them.'
    },
    {
      title: 'Case 3', subject: 'Small fixed biopsy: is there a B-cell clone?',
      brief: [
        'Synthetic small lymph node needle core, formalin-fixed and paraffin-embedded. Atypical B cells are sparse among many reactive cells (invented estimate: 5 percent of the cells on the section).',
        'The question: is there a clonal B-cell population? A fresh sample was not collected. Two blocks exist: block 1 has the densest atypical area; block 2 is mostly reactive tissue.'
      ],
      specimen: {
        prompt: 'Which material do you use for DNA?',
        opts: [
          { id: 'a', label: 'Block 1, with the densest atypical area marked for macrodissection', v: 'best', why: 'Enriching lesional cells counters the low-input and pseudoclonality problem (the sources show pseudoclonality with few target cells; the macrodissection step is a teaching convention).', basis: 'Scheijen 2019 (pseudoclonality); enrichment: teaching convention' },
          { id: 'b', label: 'Block 2, mostly reactive tissue', v: 'poor', why: 'Few target cells risks pseudoclonality, and the lesion would be under-represented.', basis: 'Scheijen 2019' },
          { id: 'c', label: 'Peripheral blood DNA instead', v: 'poor', why: 'Blood does not sample the node lesion, and a circulating clone may be unrelated to it.', basis: CONV }
        ]
      },
      tests: [
        { id: 'ighk', label: 'IGH plus IGK clonality (BIOMED-2 style, or validated NGS version)', v: 'need', why: 'IGH (both tube sets) with IGK detect virtually all clonal B-cell proliferations. NGS versions with short amplicons suit FFPE; in one small study (14 specimens from 10 patients) NGS found clones BIOMED-2 missed in 11 of 50 targets (22 percent) but also missed one target BIOMED-2 detected.', basis: 'van Dongen 2003; Scheijen 2019' },
        { id: 'igl', label: 'IGL clonality in addition', v: 'ok', why: 'IGL adds little to IGH plus IGK, so it is optional.', basis: 'van Dongen 2003' },
        { id: 'tcr', label: 'TCRB plus TCRG clonality', v: 'ok', why: 'The question is about B cells. A T-cell result is not wrong but does not answer it, and each extra clonality test can add a small-clone artifact to interpret.', basis: CONV },
        { id: 'karyo', label: 'Karyotype', v: 'avoid', why: 'Fixed tissue has no living dividing cells, so karyotype cannot be done on this block.', basis: CONV },
        { id: 'cont', label: 'Read the result against the histology and clinical context before reporting', v: 'need', why: 'The NGS recommendations integrate results across targets and interpret them in the clinical and histopathologic context. A clonal pattern alone does not prove malignancy (teaching point).', basis: 'van den Brand 2023; last clause: teaching convention' }
      ],
      explain: 'Three things limit this test on a small fixed sample: few lesional cells (pseudoclonality), short fixed DNA (long amplicons missed) and the meaning of the result (context). The key uses the lowest-DNA-input risk as the reason to choose the denser block. The DNA minimum for your assay comes from your own validation, not from this lesson.'
    },
    {
      title: 'Case 4', subject: 'Ph-positive ALL after induction: following the fusion transcript',
      brief: [
        'Synthetic adult B-lymphoblastic leukemia. The diagnostic sample showed a BCR::ABL1 fusion of the e1a2 transcript type. Now after induction therapy (invented day 29).',
        'The question is how much BCR::ABL1 transcript remains. Your lab offers a validated RT-qPCR for e1a2 transcript, and a separate RT-qPCR for e13a2/e14a2 transcripts.'
      ],
      specimen: {
        prompt: 'Which sample handling do you ask for?',
        opts: [
          { id: 'a', label: 'Fresh marrow or blood sent promptly in the tube the lab specifies for RNA', v: 'best', why: 'The sources read do not specify the specimen for ALL MRD. The lesson\'s own rule: RNA is fragile, so follow the lab\'s RNA handling.', basis: CONV },
          { id: 'b', label: 'A decalcified core biopsy, since it is already in the block', v: 'poor', why: 'Fixed and decalcified tissue is a poor source of intact RNA for quantitative RT-PCR.', basis: CONV },
          { id: 'c', label: 'A marrow left at room temperature for several days', v: 'poor', why: 'RNA degrades with delay; a transcript quantity from an old sample may be falsely low.', basis: CONV }
        ]
      },
      tests: [
        { id: 'e1a2', label: 'RT-qPCR for the e1a2 BCR::ABL1 transcript with the lab\'s standardised primers, probes and plasmid standards', v: 'need', why: 'It follows the transcript found at diagnosis. A EURO-MRD study found standardised primer and probe sets and central plasmid standards had the greatest effect on reducing interlaboratory variability, and stringent assay-quality criteria were essential.', basis: 'Pfeifer 2019' },
        { id: 'p210', label: 'RT-qPCR for e13a2/e14a2 transcripts only', v: 'avoid', why: 'The assay must match the transcript found at diagnosis. A mismatched assay would read negative even with disease present (the logic is the lesson\'s own).', basis: CONV },
        { id: 'karyo', label: 'Karyotype as the follow-up test', v: 'avoid', why: 'Karyotype is much less sensitive than RT-qPCR for small residual burdens.', basis: CONV },
        { id: 'fish', label: 'BCR::ABL1 FISH as the follow-up test', v: 'avoid', why: 'Interphase FISH has a higher background and lower sensitivity than RT-qPCR for low-level residual disease (teaching convention; not read in the sources).', basis: CONV },
        { id: 'flowb', label: 'Flow MRD for B-lymphoblastic leukemia', v: 'ok', why: 'Flow MRD is a widely used option in ALL, but the sources read for this lesson do not cover it, so the lab does not score it either way.', basis: 'Not covered by the sources read' },
        { id: 'igt', label: 'IG/TR rearrangement PCR for MRD (if a target was identified at diagnosis)', v: 'ok', why: 'IG/TR clonal products can supply PCR targets for MRD detection in lymphoid disease, but only if they were identified at diagnosis.', basis: 'van Dongen 2003' }
      ],
      explain: 'The key idea is matching: the follow-up assay must follow the exact transcript recorded at diagnosis, and quantitative RT-PCR needs standardisation to be comparable. The sources read for this lesson did not give an ALL MRD schedule or cutoff, so none is taught.'
    },
    {
      title: 'Case 5', subject: 'Myeloma after therapy: is serum silence enough?',
      brief: [
        'Synthetic multiple myeloma patient after therapy. Serum and urine paraprotein are no longer detectable (invented: serum electrophoresis shows no band).',
        'The clinician asks whether the response is deeper than a conventional complete response, and whether disease might sit outside the marrow.'
      ],
      specimen: {
        prompt: 'Which specimen do you use for the MRD question?',
        opts: [
          { id: 'a', label: 'Bone marrow aspirate', v: 'best', why: 'The IMWG definitions use marrow tested by flow cytometry or sequencing to look for residual tumour cells.', basis: 'Kumar 2016 (abstract)' },
          { id: 'b', label: 'Serum and urine only', v: 'poor', why: 'Serum and urine paraprotein assessment are the conventional response measures that were too insensitive for the deeper responses of modern therapy.', basis: 'Kumar 2016 (abstract)' },
          { id: 'c', label: 'Peripheral blood cells for flow', v: 'ok', why: 'Not scored. The IMWG abstract speaks of marrow, and blood-based MRD for myeloma is not covered by the sources read here. Preferring marrow is the lesson\'s inference from that abstract, not a statement in it.', basis: 'Kumar 2016 (abstract); inference, gap acknowledged' }
        ]
      },
      tests: [
        { id: 'mrdm', label: 'Marrow MRD by flow cytometry or sequencing', v: 'need', why: 'The IMWG categories of MRD negativity use marrow flow or gene sequencing.', basis: 'Kumar 2016' },
        { id: 'img', label: 'Imaging for disease outside the marrow', v: 'ok', why: 'Imaging can detect residual disease outside the marrow. The IMWG category of imaging-negative MRD needs it. Whether it is ordered here is a clinical decision.', basis: 'Kumar 2016' },
        { id: 'spep', label: 'Repeat serum protein electrophoresis as the MRD test', v: 'avoid', why: 'A serum paraprotein is the conventional response measure. The question asks about deeper response, which it cannot answer.', basis: 'Kumar 2016 (abstract)' },
        { id: 'karyo', label: 'Karyotype as the MRD test', v: 'avoid', why: 'Karyotype is used for genetic risk at diagnosis, not as a sensitive residual-disease measure (teaching convention; not read in the sources).', basis: CONV },
        { id: 'igtr', label: 'IG/TR clonality PCR on marrow DNA', v: 'ok', why: 'IMWG sequencing MRD is, as I understand it (the abstract says only "gene sequencing"), NGS of IG rearrangements in marrow DNA, so an IG NGS assay is acceptable if validated. Conventional clonality PCR is not presented as a sensitive MRD method in the sources read. Not scored; any assay needs validation and a stated sensitivity.', basis: 'Kumar 2016 (abstract, "gene sequencing"); remainder not covered by the sources read' }
      ],
      explain: 'The point is that a negative serum test answers a shallower question than MRD. The marrow assay is what reports residual tumour cells. The abstract read does not give sensitivity thresholds or sequencing details, so the lab does not teach them.'
    }
  ];

  function sel(c, st) {
    var s = (c.specimen.opts.filter(function (o) { return o.id === st.spec; })[0]) || null;
    var t = c.tests.filter(function (x) { return st.tests[x.id]; });
    return { spec: s, tests: t };
  }
  function pct(a, b) { return b ? a + ' of ' + b : 'none'; }

  function lab(host) {
    var cur = 0;
    var state = CASES.map(function () { return { spec: '', tests: {} }; });
    var checked = CASES.map(function () { return false; });
    host.innerHTML = '<div class="h1-lab" id="h1-root"></div>';
    var root = host.querySelector('#h1-root');

    function render() {
      var c = CASES[cur], st = state[cur], lock = checked[cur];
      var h = '<div class="h1-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="h1-kick">' + esc(c.title) + ' of ' + CASES.length + '</p><p class="h1-ttl">' + esc(c.subject) + '</p>';
      h += '<ul class="h1-brief">' + c.brief.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
      h += '<div class="h1-sec"><h4>1. Specimen</h4><p>' + esc(c.specimen.prompt) + '</p><div class="h1-opts" role="group" aria-label="Specimen">' +
        c.specimen.opts.map(function (o) {
          return '<button type="button" data-spec="' + o.id + '" aria-pressed="' + (st.spec === o.id) + '"' + (lock ? ' disabled' : '') + '>' + esc(o.label) + '</button>';
        }).join('') + '</div></div>';
      h += '<div class="h1-sec"><h4>2. Tests to send</h4><p>Switch on every test you would send.</p><div class="h1-opts" role="group" aria-label="Tests">' +
        c.tests.map(function (t) {
          return '<button type="button" data-test="' + t.id + '" aria-pressed="' + (!!st.tests[t.id]) + '"' + (lock ? ' disabled' : '') + '>' + esc(t.label) + '</button>';
        }).join('') + '</div></div>';
      h += '<div class="h1-act"><button type="button" class="h1-go" data-act="check"' + (lock || !st.spec ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this case</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case →</button>' : '') + '</div>' +
        (!st.spec && !lock ? '<p class="h1-note">Choose a specimen to enable the check.</p>' : '') +
        '<div id="h1-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (lock) feedback();
    }

    function feedback() {
      var c = CASES[cur], st = state[cur], s = sel(c, st);
      var need = c.tests.filter(function (t) { return t.v === 'need'; });
      var gotNeed = need.filter(function (t) { return st.tests[t.id]; });
      var missed = need.filter(function (t) { return !st.tests[t.id]; });
      var avoided = c.tests.filter(function (t) { return t.v === 'avoid' && st.tests[t.id]; });
      var oks = c.tests.filter(function (t) { return t.v === 'ok' && st.tests[t.id]; });
      var best = c.specimen.opts.filter(function (o) { return o.v === 'best'; })[0];
      var specClass = s.spec ? (s.spec.v === 'best' ? 'h1-ok' : (s.spec.v === 'ok' ? '' : 'h1-bad')) : 'h1-bad';
      var li = function (t, tag) { return '<li><b>' + esc(t.label) + '</b> (' + tag + '). ' + esc(t.why) + '<span class="h1-basis">Basis: ' + esc(t.basis) + '</span></li>'; };
      var h = '<div class="h1-key"><h4>Key</h4>';
      h += '<p>Specimen: you chose <b class="' + specClass + '">' + esc(s.spec ? s.spec.label : 'nothing') + '</b>. ' + (s.spec && s.spec.v === 'best' ? 'This is the key\'s choice. ' : 'The key\'s choice is: ' + esc(best.label) + '. ') +
        esc(s.spec ? s.spec.why : best.why) + '<span class="h1-basis">Basis: ' + esc(s.spec ? s.spec.basis : best.basis) + '</span></p>';
      h += '<p>Needed tests sent: <b class="' + (missed.length ? 'h1-bad' : 'h1-ok') + '">' + pct(gotNeed.length, need.length) + '</b>. Tests better avoided that you sent: <b class="' + (avoided.length ? 'h1-bad' : 'h1-ok') + '">' + avoided.length + '</b>.</p>';
      if (missed.length) h += '<p class="h1-bad">Needed but not sent:</p><ul>' + missed.map(function (t) { return li(t, 'needed'); }).join('') + '</ul>';
      if (avoided.length) h += '<p class="h1-bad">Sent, but better avoided for this question:</p><ul>' + avoided.map(function (t) { return li(t, 'avoid'); }).join('') + '</ul>';
      if (gotNeed.length) h += '<p class="h1-ok">Needed and sent:</p><ul>' + gotNeed.map(function (t) { return li(t, 'needed'); }).join('') + '</ul>';
      if (oks.length) h += '<p>Acceptable extras you sent (not scored):</p><ul>' + oks.map(function (t) { return li(t, 'acceptable'); }).join('') + '</ul>';
      h += '<p>' + esc(c.explain) + '</p><p class="h1-note">The key is one defensible answer under the rule card in the lesson text, not a laboratory rule. Items with basis "Teaching convention" have no source in this lesson.</p></div>';
      root.querySelector('#h1-fb').innerHTML = h;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-spec')) {
        state[cur].spec = b.getAttribute('data-spec');
        render(); var a1 = root.querySelector('[data-spec="' + state[cur].spec + '"]'); if (a1) a1.focus(); return;
      }
      if (b.hasAttribute('data-test')) {
        var id = b.getAttribute('data-test');
        if (state[cur].tests[id]) delete state[cur].tests[id]; else state[cur].tests[id] = true;
        render(); var a2 = root.querySelector('[data-test="' + id + '"]'); if (a2) a2.focus(); return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); var fb = root.querySelector('#h1-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { state[cur] = { spec: '', tests: {} }; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { h1lab: function (host) { lab(host); } };
  window.H1_TEST = { CASES: CASES, sel: sel };
})();
