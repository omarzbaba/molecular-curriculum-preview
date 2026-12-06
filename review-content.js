/* Reviewer walkthrough: a guided tour of the whole portal for a faculty reviewer, in the same step-pager format as the lessons.
   It describes only what exists in this build. Counts and the lesson list are computed from the portal's own data (see review-widgets.js).
   No refs: nothing here cites the literature; the lessons carry the citations. */
window.LESSON = {
  meta: {
    id: 'R0', learner: 'Reviewer', learnerKey: 'reviewer', group: 'Walkthrough', kicker: 'Reviewer walkthrough · about 25 minutes',
    title: 'A guided tour for faculty review',
    lede: 'What this portal is, everything that exists in it today, how the lessons were made and checked, and exactly what we are asking you to review.',
    minutes: 25,
    objectives: ['Know what exists, what does not, and what to look at first.'],
    lastReviewed: '6 December 2026',
    reviewedBy: 'not applicable: this is a guide, not a lesson',
    verifiedOn: '6 December 2026',
    versions: []
  },
  refs: {},
  steps: [
    {
      key: 'welcome', label: 'Welcome', title: 'Welcome: what you are looking at',
      body: `<p>This is a working prototype of a molecular pathology curriculum and learning platform for the program. It is built for five groups: molecular genetic pathology (MGP) fellows, laboratory genetics and genomics (LGG) fellows, AP/CP residents on rotation, technologists, and hematology/oncology rotators.</p>
<p>It is a <strong>draft for your review, not a finished product.</strong> Nothing in it has been reviewed by faculty yet. Every lesson says so on its Sources page, and this walkthrough tells you where to look.</p>
<div class="callout"><strong>What we are asking</strong>You do not need to read everything. The most useful thing is to read four lessons closely (the "Start here" step) and tell us whether the content is accurate, whether the depth is right for each learner group, and whether the format would work for your trainees. The last step explains how to send that back.</div>
<p>This walkthrough has seven short steps. Use the arrow keys or the buttons below to move between them. You can leave and return; your place is saved in this browser.</p>`,
      tutor: { say: 'This guide uses the same step-by-step format as the lessons, so reading it also shows you how a lesson feels.', next: 'Next: what each screen of the portal does.' }
    },
    {
      key: 'screens', label: 'The screens', title: 'The three screens: home, curriculum, console',
      body: `<h3>Home</h3>
<p>The learner's front door: a "continue where you left off" card, the steps of the current rotation, and progress bars across six competencies and nine curriculum groups.</p>
<h3>Curriculum</h3>
<p>The map of all <strong>76 modules</strong>. You can filter by learner track (MGP, LGG, AP/CP, technologist, Hem/Onc), see each module's depth for that track, and open any module that is built. Modules not built yet are shown but cannot be opened. The depth letters are O (orientation), C (core), A (advanced resident) and F (fellow), with author time limits of 15, 40, 80 and 150 minutes.</p>
<h3>Console</h3>
<p>A supervisor view: cohort progress, a competency-coverage heat map, and a review queue.</p>
<div class="callout"><strong>Read this before judging those screens</strong>The home page's learner ("Alex"), its progress bars, and the whole Console are <em>placeholder demonstration data</em>. They show the design, not real trainees. No real learner records exist in this prototype and no patient information is in it. What is real is the curriculum map, the lessons, and the lesson engine's saved progress (stored only in your own browser).</div>
<p>There is also a command palette (press <span class="kbd">⌘K</span> or Ctrl+K on the home page) that searches the 76 modules, and a light/dark theme switch in the top corner.</p>`,
      tutor: { say: 'If you only open one screen first, open Curriculum. It shows the whole scope in one view.', do: ['Open the Curriculum screen in another tab and try the track filter.'], next: 'Next: what is inside a single lesson.' }
    },
    {
      key: 'lesson', label: 'Inside a lesson', title: 'Inside a lesson: the parts you will see',
      body: `<p>Every lesson has the same shape, so you can review one and know the rest.</p>
<table class="mstab"><thead><tr><th>Part</th><th>What it does</th></tr></thead><tbody>
<tr><td><strong>Step pager</strong></td><td>Seven or so short steps with a progress rail; the arrow keys move between them. Most lessons run 40 to 60 minutes.</td></tr>
<tr><td><strong>Tutor</strong></td><td>A scripted (not live AI) coach on each step: what to notice, an optional "think first" question with a model answer, and a pointer to the next step. It can be hidden. Everything it says is written text you can review.</td></tr>
<tr><td><strong>Lab</strong></td><td>One hands-on exercise per lesson (a variant-naming proofreader, a PCR bench, a classification workbench, a chimerism calculator, and so on). All cases are <strong>synthetic</strong>: invented genes, counts and patients.</td></tr>
<tr><td><strong>Check yourself</strong></td><td>A short quiz. Wrong answers can be retried, then the explanation and the source are shown.</td></tr>
<tr><td><strong>Numbered citations</strong></td><td>Small numbers in the text open the exact reference, with a note on how much of it was read (abstract, full text, or not read).</td></tr>
<tr><td><strong>Sources and review status</strong></td><td>The last step of every lesson: all references, the guideline versions used, when it was last verified, and the review status.</td></tr>
</tbody></table>
<p>The "?" button in the top corner of a lesson replays a short tour of these parts.</p>`,
      tutor: { say: 'The Sources page is the one place to see exactly how a lesson was checked. Open it first when you review a lesson.', ask: { q: 'What would make you trust or distrust a lesson at a glance?', a: 'Look at the Sources step: how many references were read in full versus abstract only, whether a guideline version is named, and whether the lesson says openly what it could not verify. A lesson that hides its limits is the one to distrust.' }, next: 'Next: how the content was made and checked.' }
    },
    {
      key: 'checked', label: 'How it was made', title: 'How the content was made and checked',
      body: `<p>You should know exactly what produced the text, because it affects how to review it.</p>
<ol>
<li><strong>Drafted with AI assistance.</strong> Each lesson was drafted by an AI agent from primary sources it looked up (PubMed and PubMed Central records, published guidelines, public agency pages).</li>
<li><strong>Independent AI fact-check.</strong> A separate AI agent, told not to trust the first, re-checked every claim, number, reference and quiz answer against the sources and graded each problem critical, major or minor. A third pass applied the fixes. This step found real errors (misattributed figures, wrong thresholds, a wrong DOI) in most lessons, which is why it is not skipped.</li>
<li><strong>A rendering and logic test.</strong> Each lesson was opened and stepped through for errors, and the lab logic was run on every case.</li>
<li><strong>Faculty review: not done.</strong> This is the step we need from you. No lesson has been reviewed by a pathologist or geneticist yet.</li>
</ol>
<div class="callout"><strong>What the checks cannot do</strong>An AI fact-check can catch inconsistencies and misquoted sources. It cannot tell you whether a lesson reflects <em>how your laboratory practices</em>, whether the emphasis is right for a trainee, or whether a nuance a specialist would add is missing. Several guideline documents were not available in full text; each lesson says which ones, in its Sources step.</div>
<p>Three rules were applied throughout: all lab data is synthetic; no patient information is used; and where a claim could not be sourced, the lesson says so or labels it as the lesson's own teaching convention rather than asserting it.</p>`,
      tutor: { say: 'When a lesson says "not read" beside a reference, that is the lesson being honest. Those are the best places to apply your own knowledge.', next: 'Next: the full list of what is built.' }
    },
    {
      key: 'built', label: 'What exists', title: 'What exists today',
      widget: 'built',
      body: `<p>Every built lesson is listed above by group. Open any of them; the lessons are independent. Modules not built yet appear on the Curriculum screen but have no content: <strong>nothing is hidden behind them.</strong></p>
<div class="callout"><strong>Not built yet</strong>The capstone cases (group K), several foundations and methods modules, the remaining laboratory-practice modules, and about half of the disease-specific modules. There is also no live tutor, no real accounts or learner records, and no connection to any laboratory system. The Console is a mock-up.</div>`,
      tutor: { say: 'The counts above are computed from the portal itself, so they stay correct as lessons are added.', next: 'Next: where we most need your eyes.' }
    },
    {
      key: 'review', label: 'Start here', title: 'What needs your review, in priority order',
      body: `<p>If you have time for four lessons, please read these. They are the foundation lessons that the later ones build on, so an error here would spread.</p>
<table class="mstab"><thead><tr><th>Lesson</th><th>What to check</th></tr></thead><tbody>
<tr><td><a href="f2.html"><strong>F2</strong> Variant types</a><br><span class="meta small">about 40 minutes</span></td><td>Are the variant classes, definitions and size boundaries right and in the terms your program uses? In the lab, does each variant class point to a sensible test? Most of its references are reviews and consensus statements from 2010 to 2022 read at abstract level, and its assay comparisons are general and dated: please say where they need updating.</td></tr>
<tr><td><a href="f3.html"><strong>F3</strong> Naming genes, variants and karyotypes</a><br><span class="meta small">about 50 minutes</span></td><td>HGVS and ISCN strings in the lab and quiz. ISCN 2024 itself is not open access and was <em>not read</em>; the ISCN examples come from its open erratum, so please check them against your copy of ISCN 2024. Also the transcript conventions (MANE) and the gene-fusion notation.</td></tr>
<tr><td><a href="m3.html"><strong>M3</strong> PCR design and contamination control</a><br><span class="meta small">about 45 minutes</span></td><td>No society guideline anchors this lesson (its sources are method papers and reviews), so your laboratory's practice is the real standard. Do the primer-design rules, contamination-control steps and the troubleshooting bench match what you teach? CLSI MM-series documents were not used.</td></tr>
<tr><td><a href="d1.html"><strong>D1</strong> From reads to a filtered variant list</a><br><span class="meta small">about 50 minutes</span></td><td>The filter thresholds in the lab are teaching values: do they match what you would tell a fellow to start from? It covers small variants only (copy-number and structural variants are a separate module). The GATK framework reference is from 2011, and current pipelines differ.</td></tr>
</tbody></table>
<h3>Then, if you can</h3>
<p>These lessons state specific limits and are where subject-matter knowledge helps most:</p>
<ul>
<li><a href="h3.html"><strong>H3</strong></a> myeloid classification: the ELN 2022 primary risk table was not read, so some co-occurrence rules are hedged.</li>
<li><a href="h1.html"><strong>H1</strong></a> heme specimens and MRD: the ELN 2021 full text was not read.</li>
<li><a href="s4.html"><strong>S4</strong></a> breast and gynecologic biomarkers: the primary ASCO-CAP HER2 algorithm table was not opened; the IHC 2+ rule came from a secondary source the lesson names.</li>
<li><a href="s5.html"><strong>S5</strong></a> CNS tumors: the WHO CNS5 text itself was not read.</li>
<li><a href="h5.html"><strong>H5</strong></a> lymphoid leukemia: the hyperdiploid chromosome range (51 to 65) needs checking against the current WHO and ICC criteria.</li>
<li><a href="l3.html"><strong>L3</strong></a> regulation: depends on fast-moving law; only the first page of the October 2026 CLIA proposed rule was read.</li>
<li><a href="s6.html"><strong>S6</strong></a> and <a href="s10.html"><strong>S10</strong></a>: every source was read at abstract level only.</li>
</ul>`,
      tutor: { say: 'Use the review tracker in the next step to note a verdict on each lesson as you go; it saves in your browser and can be copied into an email.', next: 'Next: send us your notes.' }
    },
    {
      key: 'notes', label: 'Your notes', title: 'Your review notes',
      widget: 'tracker',
      body: `<p>For each lesson you read, pick a verdict and add anything we should change: a wrong number, a missing nuance, a term your program words differently, a topic that is too deep or too shallow for a given trainee group. Notes save automatically in this browser only; nothing is sent anywhere.</p>
<p><strong>To send them:</strong> press "Copy my notes" and paste them into a reply to the email that brought you here. A list of short bullets is plenty.</p>
<h3>Three questions beyond the content</h3>
<ol>
<li><strong>Who should review each track</strong> (molecular oncology, hematopathology, cytogenomics, clinical genetics, laboratory practice)? A lesson is realistically a couple of hours of faculty time.</li>
<li><strong>What should a first pilot look like:</strong> which learners, which rotation, and when?</li>
<li><strong>Your laboratory's test menu.</strong> The lessons are general. The only local description used so far is a short summary with nothing on cytogenetics; a current menu would let the lessons match what your trainees actually see.</li>
</ol>
<p>Thank you. Your corrections go into the lessons directly; nothing is published as reviewed until you or your designee says so.</p>`,
      tutor: { say: 'Short, specific notes are the most useful: "Step 3: threshold should be X" is enough.', next: 'That is the end of the walkthrough. Use the button below to return to the curriculum.' }
    }
  ],
  quiz: []
};
