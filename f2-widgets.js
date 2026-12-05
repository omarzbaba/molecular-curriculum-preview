/* F2 widgets: "name the type, pick the test" lab.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Every sequence, count and gene is synthetic; no patient data.
   Citations in the explanations reuse the numbered buttons already on the lab step (the step body cites every ID used here). */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.f2-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.f2-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}' +
    '.f2-tabs button{min-width:44px;min-height:44px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.f2-tabs button[aria-current="true"]{border-color:var(--text);border-width:2px}' +
    '.f2-tabs button.f2-done{color:var(--good)}' +
    '.f2-find{margin:0 0 10px;font-size:15px}' +
    '.f2-snip{margin:0 0 14px;padding:12px 14px;border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--surface-2);font:13px/1.55 var(--font-mono);overflow-x:auto;white-space:pre}' +
    '.f2-snip mark{background:transparent;color:var(--text);font-weight:700;border-bottom:2px solid var(--text)}' +
    '.f2-q{margin:14px 0 6px;font-weight:600;font-size:15px}' +
    '.f2-opts{display:grid;gap:6px}' +
    '.f2-opts button{text-align:left;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:15px var(--font-body);cursor:pointer}' +
    '.f2-opts button[aria-checked="true"]{border-color:var(--text);border-width:2px;font-weight:600}' +
    '.f2-opts button:disabled{cursor:default;opacity:.85}' +
    '.f2-go{margin-top:14px}' +
    '.f2-res{margin-top:14px;display:grid;gap:8px}' +
    '.f2-res .f2-row{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;font-size:15px}' +
    '.f2-tag{display:inline-block;font-weight:600;font-size:13px;padding:2px 10px;border-radius:999px;border:1px solid var(--line-strong);margin-right:8px}' +
    '.f2-tag.good{color:var(--good)}.f2-tag.warn{color:var(--warn)}.f2-tag.bad{color:var(--text);border-color:var(--text);border-width:2px}' +
    '.f2-sum{margin-top:12px;font-size:14px;color:var(--muted)}';
  document.head.appendChild(style);

  var TYPES = [
    'Single-nucleotide variant (SNV)',
    'Small insertion or deletion (indel)',
    'Segmental copy-number change (loss or gain)',
    'Whole-chromosome gain or loss (aneuploidy)',
    'Rearrangement (translocation, inversion or fusion)',
    'Repeat expansion',
    'Epigenetic change (no sequence change)'
  ];
  var ASSAYS = [
    { id: 'seq', label: 'Short-read gene panel or exome sequencing' },
    { id: 'gws', label: 'Short-read genome sequencing' },
    { id: 'cma', label: 'Chromosomal microarray' },
    { id: 'kary', label: 'G-banded karyotype' },
    { id: 'rna', label: 'RNA sequencing' },
    { id: 'rep', label: 'Repeat-focused or long-read testing' },
    { id: 'meth', label: 'DNA methylation analysis' }
  ];
  var ASSAY_NAME = {}; ASSAYS.forEach(function (a) { ASSAY_NAME[a.id] = a.label; });

  /* good = a sound first choice; partial = can work, with the caveat given in notes; anything else = likely to miss it. */
  var CASES = [
    {
      title: 'Finding 1', type: 0, good: ['seq', 'gws'], partial: [],
      find: 'In a synthetic gene, one base differs from the reference. About half of the reads carry the change. The dosage of the region is normal.',
      snip: 'ref   CTGACG<mark>T</mark>TGCATCC\nread  CTGACG<mark>T</mark>TGCATCC   (104 reads)\nread  CTGACG<mark>C</mark>TGCATCC   (96 reads, 48%)',
      explain: 'One base replaced by another is an SNV, and about half the reads fits a heterozygous change. Sequencing reads individual bases, and small variants (SNVs and small indels) are easier to identify than structural variants. [[MAHMOUD19]] The dosage is normal, so a test that measures gain and loss has nothing to see. [[MILLER10]]',
      notes: {}
    },
    {
      title: 'Finding 2', type: 1, good: ['seq', 'gws'], partial: [],
      find: 'In a coding exon of a synthetic gene, four bases are missing in about half the reads. The rest of the read is normal.',
      snip: 'ref   CTGACGTTGCATCCAGG\nread  CTGACGTTGCATCCAGG   (109 reads)\nread  CTGACGT<mark>----</mark>TCCAGG   (101 reads, 48%)',
      explain: 'A deletion of four bases is far below the usual 50 bp structural-variant cut-off, so it is a small deletion (an indel). [[MAHMOUD19]] Four is not a multiple of three, so the reading frame shifts. This is a basic rule and is not sourced to a paper here. Frameshifts can often be assumed to remove function, with caveats about the disease mechanism. [[RICHARDS15]] Short-read sequencing reads the bases directly.',
      notes: {}
    },
    {
      title: 'Finding 3', type: 2, good: ['seq', 'gws'], partial: ['cma'],
      find: 'Three adjacent exons (about 1.2 kb) of a synthetic gene have half the usual read depth. No single read shows a changed base. The control median depth is 100.',
      snip: 'exon 1  98   exon 5  51\nexon 2  101  exon 6  100\n<mark>exon 3  52</mark>   exon 7  97\n<mark>exon 4  49</mark>',
      explain: 'Half the depth over a stretch means one of two copies is missing: a heterozygous deletion, which is a copy-number loss. In sequencing data a heterozygous deletion halves read depth. [[MAHMOUD19]] The same copy-number standards apply to array and sequencing data. [[RIGGS20]] Exon-level deletions are among the changes that can often be assumed to disrupt function. [[RICHARDS15]]',
      notes: { cma: 'An array measures dosage, so it can in principle see a loss. Whether it resolves three exons depends on how densely its probes cover that gene. This lesson has no source for that, so check your platform. The first choice here is read depth from the sequencing you already have.' }
    },
    {
      title: 'Finding 4', type: 3, good: ['cma', 'kary'], partial: ['gws'],
      find: 'Dosage by chromosome in a synthetic sample, where 1.0 means two copies: chromosome 20 is 1.0, chromosome 21 is 1.5, chromosome 22 is 1.0. Every cell examined has the same pattern.',
      snip: 'chr 20   1.0\nchr 21   <mark>1.5</mark>   (three copies)\nchr 22   1.0',
      explain: 'A whole chromosome present three times is aneuploidy, here a trisomy. Arrays are far more sensitive than karyotype for small deletions and duplications, but karyotype keeps a role for recognizable syndromes such as Down syndrome. [[MILLER10]] Autosomal trisomies most often result from maternal meiotic nondisjunction. [[WITTERS11]]',
      notes: { seq: 'A gene panel or exome looks at selected regions, so it is a poor tool for a whole-chromosome change. That design point is not sourced here.', gws: 'Read depth over the whole chromosome rises with copy number, so genome sequencing can show a gain. [[MAHMOUD19]] Whether your laboratory has validated it for aneuploidy is a local question.' }
    },
    {
      title: 'Finding 5', type: 4, good: ['kary'], partial: ['gws'],
      find: 'A synthetic parent has had several miscarriages. Segments of chromosome 4 and chromosome 11 have swapped places. Every base is still present in two copies, so nothing is gained or lost.',
      snip: 'dosage along chr 4    flat (2 copies)\ndosage along chr 11   flat (2 copies)\nlocation of segments  <mark>swapped between 4 and 11</mark>',
      explain: 'A swap with no net gain or loss is a balanced translocation. Truly balanced rearrangements are generally not detectable by arrays, and karyotype is kept for family rearrangements and a history of multiple miscarriages. [[MILLER10]] That statement is from 2010 and concerns postnatal developmental delay or anomalies, so it is used here only for what arrays and karyotype can see. It is not a miscarriage work-up guideline, and first-tier exome or genome testing now exists. This lesson does not source whether parental karyotyping is routine after recurrent miscarriage, so check current guidance.',
      notes: { seq: 'Breakpoints of a balanced translocation usually lie in introns or between genes, which a gene panel or exome mostly does not cover, so it will almost always miss them. This is a general point and is not sourced here (see M10 and M11).', gws: 'Short reads that span the junctions can find rearrangements. [[MAHMOUD19]] False-positive rates of up to 89% are reported across studies, so a finding needs confirmation. Genome sequencing covers the breakpoints that a panel or exome would not (a general point, not sourced here).' }
    },
    {
      title: 'Finding 6', type: 4, good: ['rna'], partial: ['gws', 'kary'],
      find: 'In a synthetic tumor, the front part of gene AAA is joined to the back part of gene BBB. In the RNA, reads span the junction.',
      snip: 'RNA read  ...AAA exon 5 | BBB exon 2...\nRNA read  ...AAA exon 5 | BBB exon 2...\nmost reads: <mark>half AAA, half BBB</mark>',
      explain: 'Two genes joined into one is a fusion made by a rearrangement. Fusions are written with a double colon, here AAA::BBB. [[HGNC21]] RNA sequencing finds fusions directly and shows whether they are expressed, but it cannot see changes in promoters or introns and is biased by expression level. [[MAHMOUD19]]',
      notes: { seq: 'Fusion breakpoints often lie in long introns, which a gene panel or exome mostly does not cover, so it will often miss them. This point is not sourced here (see M11).', gws: 'Genome sequencing covers introns, and short reads can find rearrangements. [[MAHMOUD19]] False-positive rates of up to 89% are reported across studies, and the data do not show whether the fusion is expressed.', kary: 'A karyotype may show that a chromosome is rearranged but does not name the genes involved. This statement is not sourced in this lesson; see M12 and M13.' }
    },
    {
      title: 'Finding 7', type: 5, good: ['rep'], partial: [],
      find: 'A synthetic CAG repeat in gene CCC has 9 copies in the reference. One allele in this person is about 70 copies long. In short reads, reads inside the repeat are too short to cross it and the flanking reads map normally.',
      snip: 'ref      ...GCT (CAG)9 CCT...\nflanks   map normally on both sides\nin repeat <mark>reads end inside the repeat</mark>',
      explain: 'A tandem repeat that has grown beyond the reference length is a repeat expansion. Repeats are unstable in proportion to their length. Exome and gene-panel methods have methodological limits for repeats and can miss expansions, and long-read technology offers a way to study them. [[DEPIENNE21]] Long repeats are also hard for short reads in general. [[MAHMOUD19]]',
      notes: {}
    },
    {
      title: 'Finding 8', type: 6, good: ['meth'], partial: [],
      find: 'A synthetic imprinted region has the reference sequence on both parental copies, but the copy that should be methylated is not.',
      snip: 'sequence      identical to reference\ncopy number   2\nmethylation   <mark>lost on one parental copy</mark>',
      explain: 'The bases and the dosage are normal, yet imprinted expression is disturbed. That is an epimutation, one of the routes to an imprinting disorder. [[EGGERMANN15]] The change shows only in a methylation readout, so methylation analysis is the test that can see it; that point is not sourced to a paper here. Loss of methylation at an imprinted locus cannot by itself separate an epimutation from UPD, a deletion or a nearby sequence variant, so a positive result needs follow-up. That is also not sourced here.',
      notes: {}
    }
  ];

  function citeHtml(text) {
    return String(text).replace(/\[\[(\w+)\]\]/g, function (_, id) {
      var b = document.querySelector('.cite button[data-ref="' + id + '"]');
      if (!b) return '';
      return '<span class="cite"><button type="button" data-ref="' + id + '" aria-expanded="false" aria-label="Reference ' + esc(b.textContent) + '">' + esc(b.textContent) + '</button></span>';
    });
  }

  function lab(host) {
    var state = CASES.map(function () { return { type: null, assay: null, checked: false }; });
    var cur = 0;
    host.innerHTML = '<div class="f2-lab"><div class="f2-tabs" role="group" aria-label="Findings"></div><div id="f2-body"></div><p class="f2-sum" id="f2-sum" aria-live="polite"></p></div>';
    var tabs = host.querySelector('.f2-tabs'), body = host.querySelector('#f2-body'), sum = host.querySelector('#f2-sum');

    function rate(c, a) { return c.good.indexOf(a) >= 0 ? 'good' : c.partial.indexOf(a) >= 0 ? 'warn' : 'bad'; }

    function drawTabs() {
      tabs.innerHTML = CASES.map(function (c, i) {
        return '<button type="button" data-i="' + i + '" aria-label="Finding ' + (i + 1) + (state[i].checked ? ', checked' : '') + '" aria-current="' + (i === cur) + '"' + (state[i].checked ? ' class="f2-done"' : '') + '>' + (i + 1) + (state[i].checked ? ' ✓' : '') + '</button>';
      }).join('');
      var n = state.filter(function (s) { return s.checked; }).length;
      var typeRight = state.filter(function (s, i) { return s.checked && s.type === CASES[i].type; }).length;
      sum.textContent = n + ' of ' + CASES.length + ' checked' + (n ? '; type right on ' + typeRight + '.' : '.');
    }

    function drawCase() {
      var c = CASES[cur], s = state[cur];
      var html = '<h3>' + esc(c.title) + '</h3><p class="f2-find">' + esc(c.find) + '</p><pre class="f2-snip" aria-label="Data for this finding">' + c.snip + '</pre>';
      html += '<p class="f2-q" id="f2-qt">1. What type of variant is this?</p><div class="f2-opts" role="radiogroup" aria-labelledby="f2-qt">' +
        TYPES.map(function (t, i) { return '<button type="button" role="radio" data-t="' + i + '" aria-checked="' + (s.type === i) + '"' + (s.checked ? ' disabled' : '') + '>' + esc(t) + '</button>'; }).join('') + '</div>';
      html += '<p class="f2-q" id="f2-qa">2. Which test would you order first?</p><div class="f2-opts" role="radiogroup" aria-labelledby="f2-qa">' +
        ASSAYS.map(function (a) { return '<button type="button" role="radio" data-a="' + a.id + '" aria-checked="' + (s.assay === a.id) + '"' + (s.checked ? ' disabled' : '') + '>' + esc(a.label) + '</button>'; }).join('') + '</div>';
      if (!s.checked) {
        html += '<button type="button" class="btn f2-go" id="f2-check"' + (s.type === null || s.assay === null ? ' disabled' : '') + '>Check</button>';
      } else {
        var typeOk = s.type === c.type, r = rate(c, s.assay);
        var rtext = { good: 'Good choice', warn: 'Works with a caveat', bad: 'Likely to miss it' }[r];
        html += '<div class="f2-res" aria-live="polite">' +
          '<div class="f2-row"><span class="f2-tag ' + (typeOk ? 'good' : 'bad') + '">' + (typeOk ? 'Type: right' : 'Type: not quite') + '</span>' + (typeOk ? esc(TYPES[c.type]) : 'The type is: ' + esc(TYPES[c.type]) + '.') + '</div>' +
          '<div class="f2-row"><span class="f2-tag ' + r + '">' + rtext + '</span>' + esc(ASSAY_NAME[s.assay]) + '</div>' +
          '<div class="f2-row">' + citeHtml(c.explain) + '</div>' +
          (c.notes[s.assay] ? '<div class="f2-row"><strong>About your choice.</strong> ' + citeHtml(c.notes[s.assay]) + '</div>' : '') +
          (r !== 'good' ? '<div class="f2-row"><strong>Better first choice:</strong> ' + c.good.map(function (g) { return esc(ASSAY_NAME[g]); }).join(' or ') + '.</div>' : '') +
          (c.partial.length && r === 'good' ? '<div class="f2-row"><strong>Also possible, with caveats:</strong> ' + c.partial.map(function (g) { return esc(ASSAY_NAME[g]); }).join('; ') + '. See the note in the key.</div>' : '') +
          '</div>';
        if (cur < CASES.length - 1) html += '<button type="button" class="btn ghost f2-go" id="f2-next">Next finding</button>';
      }
      body.innerHTML = html;
    }

    function refresh() { drawTabs(); drawCase(); }

    host.addEventListener('click', function (e) {
      var t = e.target.closest('[data-i]'), ty = e.target.closest('[data-t]'), as = e.target.closest('[data-a]');
      if (t && tabs.contains(t)) { cur = +t.getAttribute('data-i'); refresh(); return; }
      if (ty && !ty.disabled) { state[cur].type = +ty.getAttribute('data-t'); drawCase(); return; }
      if (as && !as.disabled) { state[cur].assay = as.getAttribute('data-a'); drawCase(); return; }
      if (e.target.closest('#f2-check')) { state[cur].checked = true; refresh(); return; }
      if (e.target.closest('#f2-next')) { cur = Math.min(CASES.length - 1, cur + 1); refresh(); }
    });
    refresh();
  }

  window.LESSON_WIDGETS = { vtype: function (host) { lab(host); } };
})();
