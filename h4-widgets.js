/* H4 widgets: clonal hematopoiesis vs MDS vs germline-flag classifier. Eight synthetic cases; the learner picks one category and
   decides whether a germline flag is warranted, then checks against the rules. The rules are a teaching exercise: the definitions
   come from the sources cited in the lesson, and every rule that is the lesson's own convention is labelled as such.
   Everything here is invented: ages, counts, allele fractions and phenotypes. No patient data. Gene symbols are real because the
   lesson is about those genes; no variant coordinates are given and no case describes a real person.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix h4-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- rules ---------- */
  /* From the WHO 5th edition text: CHIP needs VAF of 2% or more (4% or more for X-linked genes in males). */
  var CH_VAF = 0.02;
  var CH_VAF_XLINKED_MALE = 0.04;
  /* Lesson's own short gene lists for the exercise. Real panels define their own lists. */
  var CH_GENES = ['DNMT3A', 'TET2', 'ASXL1', 'SF3B1', 'SRSF2', 'U2AF1', 'ZRSR2', 'TP53', 'RUNX1', 'DDX41', 'GATA2', 'CEBPA', 'IDH1', 'IDH2'];
  var X_LINKED = ['ZRSR2', 'STAG2', 'BCOR', 'PHF6'];
  var SPLICEOSOME = ['SF3B1', 'SRSF2', 'U2AF1', 'ZRSR2'];
  /* Genes named in the lesson scope for inherited predisposition. */
  var GERMLINE_GENES = ['DDX41', 'RUNX1', 'GATA2', 'CEBPA', 'TP53'];
  /* Lesson's own teaching convention: a heterozygous germline variant is present in every cell, so about half the reads carry it. */
  var GERM_VAF_LOW = 0.40;
  var GERM_VAF_HIGH = 0.60;
  /* WHO 5th edition MDS table keeps the upper blast limit below 20%; this lab sends 20% or more elsewhere. */
  var BLAST_OUT_OF_SCOPE = 20;
  var BLAST_INCREASED = 5;
  var BLAST_SF3B1_MAX = 5;
  /* Malcovati 2017 cohort: a variant allele fraction of 0.10 or more, or two or more mutations, had high positive predictive value. */
  var MALCOVATI_VAF = 0.10;
  var MALCOVATI_NMUT = 2;

  var CATS = [
    { id: 'below', label: 'No CHIP-level variant', hint: 'No variant at or above the threshold' },
    { id: 'chip', label: 'CHIP', hint: 'Variant at or above threshold, no cytopenia, no MDS' },
    { id: 'ccus', label: 'CCUS', hint: 'CHIP plus persistent unexplained cytopenia, not MDS' },
    { id: 'mds-lb', label: 'MDS, low blasts', hint: 'Cytopenia and dysplasia, blasts under 5%' },
    { id: 'mds-sf3b1', label: 'MDS-SF3B1', hint: 'Low blasts and an SF3B1 mutation' },
    { id: 'mds-ib', label: 'MDS, increased blasts', hint: 'Blasts 5% to 19%' },
    { id: 'mds-bitp53', label: 'MDS-biTP53', hint: 'Two TP53 mutations, or one with copy loss or cnLOH' },
    { id: 'hold', label: 'Hold: germline first', hint: 'Probable germline variant; do not give a clonal label yet' },
    { id: 'out-aml', label: 'Blasts 20% or more', hint: 'Outside this lab (see H3)' }
  ];
  var catLabel = function (id) { var m = CATS.filter(function (c) { return c.id === id; })[0]; return m ? m.label : id; };

  function chThreshold(gene, sex) {
    return (sex === 'M' && X_LINKED.indexOf(gene) >= 0) ? CH_VAF_XLINKED_MALE : CH_VAF;
  }
  function qualifying(c) {
    return c.variants.filter(function (v) { return CH_GENES.indexOf(v.gene) >= 0 && v.vaf >= chThreshold(v.gene, c.sex); });
  }
  function germlineFlag(c) {
    return c.variants.filter(function (v) { return GERMLINE_GENES.indexOf(v.gene) >= 0 && v.vaf >= GERM_VAF_LOW && v.vaf <= GERM_VAF_HIGH; });
  }
  function isMds(c) { return !!(c.cytopenia && c.dysplasia && c.blasts < BLAST_OUT_OF_SCOPE); }
  function biTp53(c) {
    var t = qualifying(c).filter(function (v) { return v.gene === 'TP53'; });
    return t.length >= 2 || (t.length === 1 && !!c.tp53Loss);
  }
  function malcovatiPattern(c) {
    var q = qualifying(c);
    var maxVaf = q.reduce(function (m, v) { return Math.max(m, v.vaf); }, 0);
    return maxVaf >= MALCOVATI_VAF || q.length >= MALCOVATI_NMUT || q.some(function (v) { return SPLICEOSOME.indexOf(v.gene) >= 0; });
  }
  function pct(x) { return (Math.round(x * 1000) / 10) + '%'; }

  /* classify returns the category, the germline flag and a step-by-step trace of the rules that fired. */
  function classify(c) {
    var q = qualifying(c), gf = germlineFlag(c), trace = [], cat;
    trace.push(q.length
      ? 'Variants at or above threshold: ' + q.map(function (v) { return v.gene + ' ' + pct(v.vaf) + ' (needs ' + pct(chThreshold(v.gene, c.sex)) + ')'; }).join('; ') + '.'
      : 'No variant reaches its threshold (2%, or 4% for X-linked genes in males).');
    if (gf.length) trace.push('Germline flag: ' + gf.map(function (v) { return v.gene + ' at ' + pct(v.vaf); }).join('; ') + ' falls in the 40% to 60% band for a predisposition gene.');
    if (c.blasts >= BLAST_OUT_OF_SCOPE) {
      trace.push('Blasts ' + c.blasts + '% are at or above 20%: outside this lab.');
      cat = 'out-aml';
    } else if (isMds(c)) {
      trace.push('Cytopenia with dysplasia and blasts under 20%: treated as MDS by this lab (the dysplasia criteria themselves are not scored here).');
      if (biTp53(c)) { trace.push('Two TP53 mutations, or one with copy loss or cnLOH: biallelic TP53.'); cat = 'mds-bitp53'; }
      else if (q.some(function (v) { return v.gene === 'SF3B1'; }) && c.blasts < BLAST_SF3B1_MAX && !c.del5q && !c.mono7 && !c.complex) {
        trace.push('SF3B1 mutation, blasts under 5%, no 5q deletion, monosomy 7 or complex karyotype.'); cat = 'mds-sf3b1';
      } else if (c.blasts >= BLAST_INCREASED) { trace.push('Marrow blasts 5% to 19%.'); cat = 'mds-ib'; }
      else { trace.push('Marrow blasts under 5%, no defining genetic abnormality in this lab.'); cat = 'mds-lb'; }
    } else if (gf.length) {
      trace.push('Not MDS by the lab rule, and a probable germline variant is present: hold the clonal label until the variant is tested in non-hematopoietic tissue.');
      cat = 'hold';
    } else if (!q.length) { cat = 'below'; }
    else if (c.cytopenia) { trace.push('Persistent unexplained cytopenia without MDS: CCUS.'); cat = 'ccus'; }
    else { trace.push('No cytopenia and no MDS: CHIP.'); cat = 'chip'; }
    var note = '';
    if (cat === 'ccus' && malcovatiPattern(c)) {
      note = 'A pattern that predicted myeloid neoplasm in the Malcovati cohort is present (variant allele fraction 0.10 or more, two or more mutations, or a spliceosome gene). Close follow-up is reasonable; the study counts do not make this a diagnosis.';
    }
    return { category: cat, flag: gf.length > 0, flagged: gf, trace: trace, note: note };
  }

  /* ---------- cases (all synthetic) ---------- */
  var CASES = [
    { id: 1, title: 'Case 1', age: 78, sex: 'M', cytopenia: false, dysplasia: false, blasts: 1, del5q: false, mono7: false, complex: false, tp53Loss: false, family: false,
      story: 'Routine blood count normal. Sequencing was run for another reason and found two changes.',
      variants: [{ gene: 'DNMT3A', vaf: 0.06 }, { gene: 'TET2', vaf: 0.03 }],
      explain: 'Both variants clear 2% and there is no cytopenia and no dysplasia, so this is CHIP. It is a risk marker, not a diagnosis. [[STEENSMA15]] [[KHOURY22]]' },
    { id: 2, title: 'Case 2', age: 72, sex: 'F', cytopenia: true, dysplasia: false, blasts: 1, del5q: false, mono7: false, complex: false, tp53Loss: false, family: false,
      story: 'Anemia present on repeat counts, with no other cause found. The marrow does not show diagnostic dysplasia.',
      variants: [{ gene: 'TET2', vaf: 0.12 }, { gene: 'SRSF2', vaf: 0.09 }],
      explain: 'CHIP plus a persistent unexplained cytopenia that does not meet criteria for a neoplasm is CCUS. Two mutations, a variant allele fraction of 0.10 or more and a spliceosome gene each marked higher risk in the Malcovati cohort. [[KHOURY22]] [[MALCOVATI17]]' },
    { id: 3, title: 'Case 3', age: 70, sex: 'M', cytopenia: true, dysplasia: true, blasts: 3, del5q: false, mono7: false, complex: false, tp53Loss: false, family: false,
      story: 'Macrocytic anemia, dysplasia in the marrow, normal karyotype.',
      variants: [{ gene: 'SF3B1', vaf: 0.35 }, { gene: 'DNMT3A', vaf: 0.2 }],
      explain: 'Cytopenia and dysplasia make this MDS. With an SF3B1 mutation, blasts under 5% and no 5q deletion, monosomy 7 or complex karyotype, it fits MDS with low blasts and SF3B1 mutation. [[KHOURY22]]' },
    { id: 4, title: 'Case 4', age: 67, sex: 'M', cytopenia: true, dysplasia: true, blasts: 12, del5q: false, mono7: false, complex: true, tp53Loss: false, family: false,
      story: 'Pancytopenia, dysplasia, complex karyotype. Sequencing found two TP53 variants.',
      variants: [{ gene: 'TP53', vaf: 0.48 }, { gene: 'TP53', vaf: 0.31 }],
      explain: 'Two TP53 mutations make biallelic inactivation, which in the WHO 5th edition is listed among the genetically defined types and supersedes MDS-5q and MDS-SF3B1; this lab also places it ahead of the blast-based types when blasts are under 20%. One TP53 variant sits near 50%, which is also where a germline variant would sit, so a germline flag is reasonable until a constitutional variant is excluded. [[KHOURY22]] The 40% to 60% band is this lesson\'s own convention.' },
    { id: 5, title: 'Case 5', age: 44, sex: 'F', cytopenia: true, dysplasia: false, blasts: 0, del5q: false, mono7: false, complex: false, tp53Loss: false, family: true,
      story: 'Lifelong mild thrombocytopenia. A relative had leukemia. One variant in the panel; no other variants.',
      variants: [{ gene: 'RUNX1', vaf: 0.49 }],
      explain: 'A single RUNX1 variant at about half the reads in a young person with a family history and low platelets is more likely constitutional than a clone. Hold the CCUS label and test non-hematopoietic tissue. RUNX1 predisposition carries a platelet disorder. [[TROTTIER24]]' },
    { id: 6, title: 'Case 6', age: 69, sex: 'M', cytopenia: true, dysplasia: true, blasts: 2, del5q: false, mono7: false, complex: false, tp53Loss: false, family: false,
      story: 'Anemia, marrow cellularity not low enough to call hypoplastic, with dysplasia, normal karyotype. No family history of blood disease.',
      variants: [{ gene: 'DDX41', vaf: 0.51 }, { gene: 'DDX41', vaf: 0.18 }],
      explain: 'Cytopenia and dysplasia with low blasts: MDS. The two DDX41 variants fit the pattern of a germline first hit with a somatic second hit. Germline DDX41 often comes with no family history and with onset at the age of sporadic MDS, so an absent family history does not rule it out. [[SEBERT19]] [[TROTTIER24]]' },
    { id: 7, title: 'Case 7', age: 81, sex: 'M', cytopenia: false, dysplasia: false, blasts: 1, del5q: false, mono7: false, complex: false, tp53Loss: false, family: false,
      story: 'No cytopenia. One low-level variant on a sensitive assay.',
      variants: [{ gene: 'TET2', vaf: 0.012 }],
      explain: 'Below 2%, so not CHIP by the definition. The WHO 5th edition says the significance of variants at lower levels is unclear. [[KHOURY22]]' },
    { id: 8, title: 'Case 8', age: 74, sex: 'M', cytopenia: false, dysplasia: false, blasts: 1, del5q: false, mono7: false, complex: false, tp53Loss: false, family: false,
      story: 'No cytopenia. One variant in an X-linked gene, in a male patient.',
      variants: [{ gene: 'ZRSR2', vaf: 0.03 }],
      explain: 'The WHO 5th edition raises the threshold to 4% for X-linked genes in males, so 3% in ZRSR2 does not qualify. The same fraction in a female patient would. [[KHOURY22]]' }
  ];

  /* ---------- widget ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.h4-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.h4-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.h4-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h4-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h4-tabs button.done::after{content:" \\2713"}' +
    '.h4-head{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.h4-story{margin:6px 0 10px;font-size:15px}' +
    '.h4-facts{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin:8px 0 12px}' +
    '.h4-facts div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:8px 10px;background:var(--bg)}' +
    '.h4-facts span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.h4-facts b{display:block;font-size:15px;margin-top:2px}' +
    '.h4-var{display:grid;grid-template-columns:90px 1fr 56px;gap:10px;align-items:center;margin:6px 0;font-size:14px}' +
    '.h4-var b{font:600 14px var(--font-mono,monospace)}' +
    '.h4-bar{position:relative;height:14px;border-radius:7px;background:var(--surface-2);border:1px solid var(--line)}' +
    '.h4-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:7px;background:var(--accent)}' +
    '.h4-bar u{position:absolute;top:-3px;bottom:-3px;border-left:2px solid var(--text);text-decoration:none}' +
    '.h4-bar s{position:absolute;top:0;bottom:0;background:var(--line-strong);opacity:.45;text-decoration:none}' +
    '.h4-legend{font-size:13px;color:var(--muted);margin:2px 0 12px}' +
    '.h4-q{font-weight:600;margin:14px 0 6px}' +
    '.h4-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.h4-seg button{min-height:44px;padding:6px 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer;text-align:left}' +
    '.h4-seg button small{display:block;color:var(--muted);font-size:12px}' +
    '.h4-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.h4-seg button:focus-visible,.h4-tabs button:focus-visible,.h4-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.h4-act{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 10px}' +
    '.h4-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h4-act button.h4-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h4-act button:disabled{opacity:.5;cursor:default}' +
    '.h4-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.h4-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.h4-key ul{margin:6px 0;padding-left:20px}.h4-key li{margin:3px 0}' +
    '.h4-ok{color:var(--good);font-weight:600}.h4-bad{color:var(--warn);font-weight:600}' +
    '.h4-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  function varBar(c, v) {
    var thr = chThreshold(v.gene, c.sex), isG = GERMLINE_GENES.indexOf(v.gene) >= 0;
    var w = Math.min(100, v.vaf / 0.6 * 100), tx = thr / 0.6 * 100, gl = GERM_VAF_LOW / 0.6 * 100;
    var ar = v.gene + ' variant allele fraction ' + pct(v.vaf) + '; threshold ' + pct(thr) + (isG ? '; germline band 40% to 60%' : '');
    return '<div class="h4-var"><b>' + esc(v.gene) + '</b><div class="h4-bar" role="img" aria-label="' + esc(ar) + '">' +
      (isG ? '<s style="left:' + gl + '%;right:0"></s>' : '') + '<i style="width:' + w + '%"></i><u style="left:' + tx + '%"></u></div><span>' + esc(pct(v.vaf)) + '</span></div>';
  }
  function fact(label, val) { return '<div><span>' + esc(label) + '</span><b>' + esc(val) + '</b></div>'; }
  function yn(b) { return b ? 'Yes' : 'No'; }
  /* Widget text names its sources in words (the engine numbers only citations in step text). */
  var SHORT = { KHOURY22: 'Khoury 2022', STEENSMA15: 'Steensma 2015', MALCOVATI17: 'Malcovati 2017', TROTTIER24: 'Trottier 2024', SEBERT19: 'Sébert 2019' };
  function named(t) { return t.replace(/\s*\[\[(\w+)\]\]/g, function (_, id) { return ' (' + (SHORT[id] || id) + ')'; }); }

  function lab(host, st, P) {
    var cur = 0, ans = CASES.map(function () { return { cat: null, flag: null }; }), checked = CASES.map(function () { return false; });
    host.innerHTML = '<div class="h4-lab" id="h4-root"></div>';
    var root = host.querySelector('#h4-root');

    function render() {
      var c = CASES[cur], a = ans[cur], done = checked[cur];
      var h = '<div class="h4-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="h4-head">' + esc(c.title) + ' of ' + CASES.length + ' · synthetic case</p><p class="h4-story">' + esc(c.story) + '</p>';
      h += '<div class="h4-facts">' + fact('Age, sex', c.age + ', ' + c.sex) + fact('Persistent cytopenia', yn(c.cytopenia)) + fact('Marrow dysplasia', yn(c.dysplasia)) +
        fact('Marrow blasts', c.blasts + '%') + fact('Complex karyotype', yn(c.complex)) + fact('TP53 copy loss', yn(c.tp53Loss)) + fact('Family history', yn(c.family)) + '</div>';
      h += c.variants.map(function (v) { return varBar(c, v); }).join('');
      h += '<p class="h4-legend">Bar runs from 0 to 60%. The dark tick is the CHIP threshold for that gene and patient. A shaded band marks 40% to 60% for the five predisposition genes (the lesson\'s own convention).</p>';
      h += '<p class="h4-q" id="h4-q1">1. Which category fits?</p><div class="h4-seg" role="group" aria-labelledby="h4-q1">' + CATS.map(function (k) {
        return '<button type="button" data-cat="' + k.id + '" aria-pressed="' + (a.cat === k.id) + '"' + (done ? ' disabled' : '') + '>' + esc(k.label) + '<small>' + esc(k.hint) + '</small></button>';
      }).join('') + '</div>';
      h += '<p class="h4-q" id="h4-q2">2. Is a germline flag warranted?</p><div class="h4-seg" role="group" aria-labelledby="h4-q2">' +
        [[true, 'Flag: confirm in non-hematopoietic tissue'], [false, 'No flag']].map(function (o) {
          return '<button type="button" data-flag="' + o[0] + '" aria-pressed="' + (a.flag === o[0]) + '"' + (done ? ' disabled' : '') + '>' + esc(o[1]) + '</button>';
        }).join('') + '</div>';
      h += '<div class="h4-act"><button type="button" class="h4-go" data-act="check"' + ((done || a.cat === null || a.flag === null) ? ' disabled' : '') + '>Check against the rules</button><button type="button" data-act="reset">Reset this case</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case</button>' : '') + '</div><div id="h4-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (done) feedback();
    }

    function feedback() {
      var c = CASES[cur], a = ans[cur], r = classify(c);
      var okCat = a.cat === r.category, okFlag = a.flag === r.flag;
      var out = '<div class="h4-key"><h4>Result</h4>' +
        '<p>Category: <b class="' + (okCat ? 'h4-ok' : 'h4-bad') + '">' + esc(catLabel(a.cat)) + '</b> ' + (okCat ? '(matches the rules)' : '(the rules give <b>' + esc(catLabel(r.category)) + '</b>)') + '.</p>' +
        '<p>Germline flag: <b class="' + (okFlag ? 'h4-ok' : 'h4-bad') + '">' + (a.flag ? 'flagged' : 'not flagged') + '</b> ' + (okFlag ? '(matches)' : '(the rules ' + (r.flag ? 'flag it' : 'do not flag it') + ')') + '.</p>' +
        '<p>How the rules got there:</p><ul>' + r.trace.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        (r.note ? '<p>' + esc(r.note) + '</p>' : '') +
        '<p>' + esc(named(c.explain)) + '</p>' +
        '<p class="h4-note">A flag means confirm, not conclude: a variant near 50% can also be a large somatic clone. The rules above simplify the real classifications; the key is one defensible answer, not a laboratory rule.</p></div>';
      root.querySelector('#h4-fb').innerHTML = out;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-cat')) {
        ans = ans.map(function (x, i) { return i === cur ? { cat: b.getAttribute('data-cat'), flag: x.flag } : x; });
        render(); var again = root.querySelector('[data-cat][aria-pressed="true"]'); if (again) again.focus(); return;
      }
      if (b.hasAttribute('data-flag')) {
        ans = ans.map(function (x, i) { return i === cur ? { cat: x.cat, flag: b.getAttribute('data-flag') === 'true' } : x; });
        render(); var again2 = root.querySelector('[data-flag][aria-pressed="true"]'); if (again2) again2.focus(); return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked = checked.map(function (x, i) { return i === cur ? true : x; }); render(); var fb = root.querySelector('#h4-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { ans = ans.map(function (x, i) { return i === cur ? { cat: null, flag: null } : x; }); checked = checked.map(function (x, i) { return i === cur ? false : x; }); render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { h4lab: function (host, st, P) { lab(host, st, P); } };
  window.H4_TEST = { classify: classify, qualifying: qualifying, germlineFlag: germlineFlag, chThreshold: chThreshold, isMds: isMds, biTp53: biTp53, malcovatiPattern: malcovatiPattern, CASES: CASES, CATS: CATS };
})();
