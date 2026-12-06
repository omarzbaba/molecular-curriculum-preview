/* D5 widgets: classification workbench. Five synthetic variants; the learner assigns a strength to each evidence card,
   sees the class by the points total and by the 2015 table, then checks against a key that also flags double counting.
   Everything here is invented: fictional genes (SYN1 to SYN5), counts and phenotypes. No patient data.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix d5-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.d5-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.d5-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.d5-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.d5-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.d5-tabs button.done::after{content:" ✓"}' +
    '.d5-gene{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.d5-var{font:600 15px var(--font-mono,monospace);margin:4px 0 8px;word-break:break-word}' +
    '.d5-brief{margin:0 0 12px;padding-left:20px;font-size:15px}.d5-brief li{margin:3px 0}' +
    '.d5-card{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:8px 0;background:var(--bg)}' +
    '.d5-card b.d5-code{font:600 14px var(--font-mono,monospace)}' +
    '.d5-card p{margin:4px 0 8px;font-size:15px}' +
    '.d5-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.d5-seg button{min-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer}' +
    '.d5-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.d5-seg button:focus-visible,.d5-tabs button:focus-visible,.d5-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.d5-res{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin:14px 0}' +
    '.d5-res div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px}' +
    '.d5-res span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.d5-res b{display:block;font:600 20px var(--font-display);margin-top:2px}' +
    '.d5-res small{display:block;color:var(--muted);font-size:13px;margin-top:2px}' +
    '.d5-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.d5-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.d5-act button.d5-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.d5-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.d5-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.d5-key ul{margin:6px 0;padding-left:20px}.d5-key li{margin:3px 0}' +
    '.d5-ok{color:var(--good);font-weight:600}.d5-bad{color:var(--warn);font-weight:600}' +
    '.d5-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  /* ---------- rules (exercise implementation of the rule card in the lesson text) ---------- */
  var PTS = { 'Supporting': 1, 'Moderate': 2, 'Strong': 4, 'Very strong': 8 };
  var BPTS = { 'Supporting': -1, 'Strong': -4, 'Stand-alone': -8 };

  function points(sel) {
    return sel.reduce(function (t, e) { return t + (e.dir === 'P' ? PTS[e.strength] : BPTS[e.strength]); }, 0);
  }
  function classByPoints(n) {
    if (n >= 10) return 'Pathogenic';
    if (n >= 6) return 'Likely pathogenic';
    if (n >= 0) return 'Uncertain significance';
    if (n >= -6) return 'Likely benign';
    return 'Benign';
  }
  function classByTable(sel) {
    var c = { vs: 0, st: 0, mo: 0, su: 0, ba: 0, bs: 0, bp: 0 };
    sel.forEach(function (e) {
      if (e.dir === 'P') c[{ 'Very strong': 'vs', 'Strong': 'st', 'Moderate': 'mo', 'Supporting': 'su' }[e.strength]]++;
      else c[{ 'Stand-alone': 'ba', 'Strong': 'bs', 'Supporting': 'bp' }[e.strength]]++;
    });
    var anyP = c.vs + c.st + c.mo + c.su > 0, anyB = c.ba + c.bs + c.bp > 0;
    if (anyP && anyB) return { cls: 'Uncertain significance', why: 'pathogenic and benign evidence are both present. The 2015 table treats contradictory evidence as uncertain significance but does not define "contradictory", so this lab returns uncertain significance and leaves the weighing to the points total and your judgment' };
    if (anyP) {
      var P = (c.vs >= 1 && (c.st >= 1 || c.mo >= 2 || (c.mo >= 1 && c.su >= 1) || c.su >= 2)) || c.st >= 2 ||
        (c.st === 1 && (c.mo >= 3 || (c.mo >= 2 && c.su >= 2) || (c.mo >= 1 && c.su >= 4)));
      if (P) return { cls: 'Pathogenic' };
      var LP = (c.vs >= 1 && c.mo >= 1) || (c.vs >= 1 && c.su >= 1) || (c.st >= 1 && c.mo >= 1 && c.mo <= 2) || (c.st >= 1 && c.su >= 2) ||
        c.mo >= 3 || (c.mo >= 2 && c.su >= 2) || (c.mo >= 1 && c.su >= 4);
      if (LP) return { cls: 'Likely pathogenic', via: (c.vs >= 1 && c.su >= 1 && c.mo === 0 && c.st === 0 && c.su === 1) ? 'ClinGen addition: 1 very strong + 1 supporting' : '' };
      return { cls: 'Uncertain significance' };
    }
    if (anyB) {
      if (c.ba >= 1 || c.bs >= 2) return { cls: 'Benign' };
      if ((c.bs >= 1 && c.bp >= 1) || c.bp >= 2) return { cls: 'Likely benign' };
    }
    return { cls: 'Uncertain significance' };
  }

  /* ---------- cases ---------- */
  var CASES = [
    {
      title: 'Case 1', gene: 'SYN1 (fictional gene)', variant: 'c.628C>T, p.(Arg210*), exon 5 of 12', validity: 'Definitive', splice: false,
      brief: [
        'Autosomal dominant syndrome. Gene-disease rating: Definitive. Loss of function is the established mechanism: well over three pathogenic loss-of-function variants are on file in other exons, and they are far more than 10% of reported pathogenic variants.',
        'The change makes a stop codon at residue 210 of 520. Nonsense-mediated decay is predicted. The exon is in all biologically relevant transcripts and is not enriched for loss-of-function variants in the population.',
        'Population database: absent, 0 of about 1.4 million alleles, with adequate coverage.',
        'Patient: a classic set of features highly specific for this syndrome, for which SYN1 is the only known gene.'
      ],
      items: [
        { id: 'a', code: 'PVS1', dir: 'P', label: 'Null variant in a loss-of-function gene', text: 'Stop codon with NMD predicted, in a Definitive gene with an established loss-of-function mechanism.', opts: ['Very strong', 'Strong', 'Moderate', 'Supporting'], why: 'Every condition on the rule card is met (Definitive gene, established mechanism, NMD predicted, relevant exon), so PVS1 applies at full strength.' },
        { id: 'b', code: 'PM2', dir: 'P', label: 'Absent from population controls', text: 'Absent from the population database with adequate coverage.', opts: ['Supporting', 'Moderate'], why: 'Absence counts, but at Supporting strength under the ClinGen PM2 recommendation. Moderate is the 2015 default that ClinGen lowered.' },
        { id: 'c', code: 'PM4', dir: 'P', label: 'Protein length change', text: 'The protein is shortened by 310 residues, so its length changes. (Check what PM4 actually covers.)', opts: ['Moderate'], why: 'PM4 does not apply to a nonsense variant at any strength: it covers in-frame insertions or deletions in non-repeat regions and stop-loss variants, and a premature stop is neither. The truncation is already scored by PVS1; PM4 is also not stacked with PVS1 for the same effect.' },
        { id: 'd', code: 'PP4', dir: 'P', label: 'Specific phenotype', text: 'Phenotype highly specific for a disease with a single genetic cause.', opts: ['Supporting'], why: 'The phenotype is specific and SYN1 is the only known gene, so PP4 applies at Supporting.' }
      ],
      keyMap: { PVS1: ['Very strong'], PM2: ['Supporting'], PP4: ['Supporting'] },
      explain: 'Points: 8 + 1 + 1 = 10, Pathogenic. The 2015 table agrees (1 very strong and 2 supporting). If you moved PM2 to Moderate you would get 8 + 2 + 1 = 11, still Pathogenic, but PM2 would carry a weight that ClinGen has lowered.'
    },
    {
      title: 'Case 2', gene: 'SYN2 (fictional gene)', variant: 'c.1203+2T>C, canonical donor site after exon 7 of 15', validity: 'Definitive', splice: true,
      brief: [
        'Autosomal dominant disease. Gene-disease rating: Definitive. Loss of function is the established mechanism, with the same supporting counts as Case 1.',
        'The change alters the +2 position of the donor site. Exon 7 is 143 nucleotides long, which is not divisible by three, so skipping it shifts the reading frame and NMD is predicted. There is no strong cryptic splice site within 20 nucleotides, and the exon is in all relevant transcripts.',
        'A splice predictor (fictional "SpliceTool-X") reports loss of the donor site.',
        'Population database: absent, 0 of about 1.25 million alleles, with adequate coverage.',
        'Patient: a phenotype that is shared by many different diseases.'
      ],
      items: [
        { id: 'a', code: 'PVS1', dir: 'P', label: 'Null variant (canonical splice site)', text: 'Canonical +2 donor change; skipping the exon is predicted to cause a frameshift and NMD in a relevant exon.', opts: ['Very strong', 'Strong', 'Moderate', 'Supporting'], why: 'Under the simplified exercise rule, frameshift with NMD in a relevant exon of a Definitive gene supports full-strength PVS1.' },
        { id: 'b', code: 'PM2', dir: 'P', label: 'Absent from population controls', text: 'Absent from the population database with adequate coverage.', opts: ['Supporting', 'Moderate'], why: 'Supporting under the ClinGen PM2 recommendation.' },
        { id: 'c', code: 'PP3', dir: 'P', label: 'Computational evidence', text: 'The splice predictor reports loss of the donor site.', opts: ['Supporting'], why: 'The PVS1 recommendation says not to add the in silico splicing criterion for a canonical splice variant that already has PVS1, because the same prediction is counted twice.' },
        { id: 'd', code: 'PP4', dir: 'P', label: 'Specific phenotype', text: 'The phenotype is shared by many different diseases.', opts: ['Supporting'], why: 'PP4 needs a phenotype highly specific for a disease with a single genetic cause. A shared phenotype does not meet it.' }
      ],
      keyMap: { PVS1: ['Very strong'], PM2: ['Supporting'] },
      explain: 'Points: 8 + 1 = 9, Likely pathogenic. The 2015 table has no row for one very strong plus one supporting; the ClinGen PM2 recommendation adds it as Likely pathogenic. One extra supporting item (PP3) would make 10 and flip the report to Pathogenic. If you gave PM2 Moderate, the 2015 table says Likely pathogenic (very strong + moderate) but the points total is 10, the pathogenic range: the two methods disagree on that pair.'
    },
    {
      title: 'Case 3', gene: 'SYN3 (fictional gene)', variant: 'c.1457G>A, p.(Gly486Asp), missense', validity: 'Definitive', splice: false,
      brief: [
        'Autosomal recessive disease. Gene-disease rating: Definitive.',
        'One patient is a compound heterozygote: this variant is in trans with a known pathogenic nonsense variant. Testing of both parents confirmed the phase. This is the only family.',
        'Population database: not seen in about 1.2 million alleles, with no homozygotes.',
        'Three missense predictors (A, B and C) each report damaging. No calibrated score thresholds are given.',
        'Another laboratory\'s recent database record calls the variant pathogenic, with no evidence shown.',
        'Patient phenotype: nonspecific.'
      ],
      items: [
        { id: 'a', code: 'PM2', dir: 'P', label: 'Rare or absent in controls', text: 'Not seen in the population database; no homozygotes.', opts: ['Supporting', 'Moderate'], why: 'Supporting under the ClinGen PM2 recommendation.' },
        { id: 'b', code: 'PM3', dir: 'P', label: 'In trans with a pathogenic variant', text: 'In trans with a known pathogenic variant, phase confirmed by parental testing. One family.', opts: ['Moderate', 'Strong'], why: 'The 2015 default is Moderate. Raising it to Strong needs multiple observations, and this is one family.' },
        { id: 'c', code: 'PP3', dir: 'P', label: 'Computational evidence: tool A', text: 'Predictor A reports damaging.', opts: ['Supporting'], why: 'PP3 is used once in total, however many tools agree, so any one of the three cards counts and the other two do not.' },
        { id: 'd', code: 'PP3', dir: 'P', label: 'Computational evidence: tool B', text: 'Predictor B reports damaging.', opts: ['Supporting'], why: 'PP3 is used once in total, however many tools agree, so any one of the three cards counts and the other two do not.' },
        { id: 'e', code: 'PP3', dir: 'P', label: 'Computational evidence: tool C', text: 'Predictor C reports damaging.', opts: ['Supporting'], why: 'PP3 is used once in total, however many tools agree, so any one of the three cards counts and the other two do not.' },
        { id: 'f', code: 'PP5', dir: 'P', label: 'Reputable source', text: 'A recent database record from another laboratory calls it pathogenic; the evidence is not shown.', opts: ['Supporting'], why: 'ClinGen recommends discontinuing PP5: primary data are preferred over an opinion without data.' }
      ],
      keyMap: { PM2: ['Supporting'], PM3: ['Moderate'], PP3: ['Supporting'] },
      explain: 'Points: 1 + 2 + 1 = 4, Uncertain significance. The 2015 table agrees: 1 moderate and 2 supporting needs 4 or more supporting to reach Likely pathogenic. Counting PP3 three times gives 6 and a wrong Likely pathogenic.'
    },
    {
      title: 'Case 4', gene: 'SYN4 (fictional gene)', variant: 'c.2290C>T, p.(Arg764Cys), missense', validity: 'Definitive', splice: false,
      brief: [
        'Autosomal dominant disease with a prevalence of about 1 in 50,000 (0.002%). In this gene, mainly truncating variants are known to cause disease; missense variants are rarely reported.',
        'Population database: minor allele frequency 0.42% in the group with the highest frequency, with good coverage. That is above the disease frequency and below 5%.',
        'One healthy 62-year-old carrier is reported. The disease has age-dependent penetrance and usually starts after age 50.',
        'Two missense predictors (A and B) both report tolerated. No calibrated score thresholds are given.'
      ],
      items: [
        { id: 'a', code: 'BA1', dir: 'B', label: 'Stand-alone: frequency above 5%', text: 'Minor allele frequency 0.42% in the highest-frequency group.', opts: ['Stand-alone'], why: 'BA1 needs a minor allele frequency above 0.05 (5%). 0.42% is well below that.' },
        { id: 'b', code: 'BS1', dir: 'B', label: 'Frequency greater than expected', text: '0.42% against an expected disease frequency of 0.002%.', opts: ['Strong'], why: 'The variant is far more common than a dominant disease of this prevalence allows, so BS1 applies.' },
        { id: 'c', code: 'BS2', dir: 'B', label: 'Healthy adult carrier', text: 'One healthy 62-year-old carrier.', opts: ['Strong'], why: 'BS2 needs a healthy adult carrier where full penetrance at an early age is expected. Here penetrance is age-dependent and onset is usually after 50, so a 62-year-old does not qualify.' },
        { id: 'd', code: 'BP1', dir: 'B', label: 'Missense in a truncating-variant gene', text: 'Mainly truncating variants cause disease in this gene.', opts: ['Supporting'], why: 'BP1 fits a missense variant in a gene where primarily truncating variants cause disease.' },
        { id: 'e', code: 'BP4', dir: 'B', label: 'Computational evidence: tool A', text: 'Predictor A reports tolerated.', opts: ['Supporting'], why: 'BP4 is used once in total, however many tools agree.' },
        { id: 'f', code: 'BP4', dir: 'B', label: 'Computational evidence: tool B', text: 'Predictor B reports tolerated.', opts: ['Supporting'], why: 'BP4 is used once in total, however many tools agree.' }
      ],
      keyMap: { BS1: ['Strong'], BP1: ['Supporting'], BP4: ['Supporting'] },
      explain: 'Points: -4 - 1 - 1 = -6, Likely benign. The 2015 table agrees (1 strong and 1 or more supporting benign). Counting BP4 twice makes -7, the Benign range by points, while the 2015 table still says Likely benign: a double count that also splits the two methods.'
    },
    {
      title: 'Case 5', gene: 'SYN5 (fictional gene)', variant: 'c.310C>T, p.(Gln104*), exon 3 of 8', validity: 'Limited', splice: false,
      brief: [
        'Gene-disease rating: Limited (two case reports; no functional or animal-model support).',
        'The change makes a stop codon in exon 3 of 8. NMD is predicted.',
        'Population database: absent, 0 of about 1.3 million alleles, with adequate coverage.',
        'The variant is carried by two affected relatives in one family. The phenotype is nonspecific.'
      ],
      items: [
        { id: 'a', code: 'PVS1', dir: 'P', label: 'Null variant', text: 'Stop codon in exon 3 of 8 with NMD predicted.', opts: ['Very strong', 'Strong', 'Moderate', 'Supporting'], why: 'The PVS1 recommendation has no route for a gene rated below Moderate. Strength is reduced only for genes rated at least Moderate, and full strength needs Strong or Definitive. With a Limited rating, PVS1 is not applied.' },
        { id: 'b', code: 'PM2', dir: 'P', label: 'Absent from population controls', text: 'Absent from the population database with adequate coverage.', opts: ['Supporting', 'Moderate'], why: 'Supporting under the ClinGen PM2 recommendation.' },
        { id: 'c', code: 'PP1', dir: 'P', label: 'Co-segregation', text: 'Carried by two affected relatives in one family.', opts: ['Supporting'], why: 'PP1 needs a gene definitively known to cause the disease. A Limited gene does not qualify.' }
      ],
      keyMap: { PM2: ['Supporting'] },
      explain: 'Points: 1, Uncertain significance. Applying PVS1 would give 9 and a Likely pathogenic call in a gene whose link to the disease is not established. The first question is the gene, not the variant.'
    }
  ];
  CASES.forEach(function (c) { c.keyClassPts = null; });

  function selection(c, st) {
    var out = [];
    c.items.forEach(function (it) { var s = st[it.id]; if (s) out.push({ code: it.code, dir: it.dir, strength: s }); });
    return out;
  }
  function keySel(c) {
    var out = [];
    Object.keys(c.keyMap).forEach(function (code) {
      var dir = c.items.filter(function (i) { return i.code === code; })[0].dir;
      c.keyMap[code].forEach(function (s) { out.push({ code: code, dir: dir, strength: s }); });
    });
    return out;
  }
  function byCode(sel) {
    var m = {};
    sel.forEach(function (e) { (m[e.code] = m[e.code] || []).push(e.strength); });
    Object.keys(m).forEach(function (k) { m[k].sort(); });
    return m;
  }
  function signed(n) { return (n > 0 ? '+' : '') + n; }
  function flags(c, sel) {
    var m = byCode(sel), f = [];
    if (m.PVS1 && m.PM4) f.push('PM4 is not met by a nonsense variant at any strength (it covers in-frame indels in non-repeat regions and stop-loss), and it is not stacked with PVS1: the same truncation would be counted twice.');
    if (c.splice && m.PVS1 && m.PP3) f.push('PP3 splicing prediction with a canonical splice PVS1: the same prediction is counted twice.');
    if (m.PP3 && m.PP3.length > 1) f.push('PP3 used ' + m.PP3.length + ' times: in silico tools are one piece of evidence together.');
    if (m.BP4 && m.BP4.length > 1) f.push('BP4 used ' + m.BP4.length + ' times: in silico tools are one piece of evidence together.');
    if (m.PP5 || m.BP6) f.push('PP5 or BP6 used: ClinGen recommends these are discontinued.');
    if (m.PM2 && m.PM2.indexOf('Moderate') >= 0) f.push('PM2 at Moderate: the ClinGen recommendation scores it Supporting.');
    if (m.PVS1 && c.validity !== 'Definitive' && c.validity !== 'Strong') f.push('PVS1 in a gene rated ' + c.validity + ': the recommendation gives no route to apply it.');
    return f;
  }

  /* ---------- widget ---------- */
  function lab(host) {
    var cur = 0, state = CASES.map(function () { return {}; }), checked = CASES.map(function () { return false; });
    host.innerHTML = '<div class="d5-lab" id="d5-root"></div>';
    var root = host.querySelector('#d5-root');

    function render() {
      var c = CASES[cur], st = state[cur], sel = selection(c, st);
      var pts = points(sel), cp = classByPoints(pts), ct = classByTable(sel);
      var differ = cp !== ct.cls;
      var h = '<div class="d5-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="d5-gene">' + esc(c.title) + ' of ' + CASES.length + ' · ' + esc(c.gene) + ' · gene-disease rating: ' + esc(c.validity) + '</p><p class="d5-var">' + esc(c.variant) + '</p>';
      h += '<ul class="d5-brief">' + c.brief.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
      c.items.forEach(function (it) {
        var cur2 = st[it.id] || '';
        h += '<div class="d5-card"><b class="d5-code">' + esc(it.code) + '</b> · ' + esc(it.label) + '<p>' + esc(it.text) + '</p><div class="d5-seg" role="group" aria-label="' + esc(it.code + ': ' + it.label) + '">' +
          ['Not used'].concat(it.opts).map(function (o) { var on = (o === 'Not used' && !cur2) || o === cur2; return '<button type="button" data-item="' + it.id + '" data-s="' + esc(o) + '" aria-pressed="' + on + '"' + (checked[cur] ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div></div>';
      });
      h += '<div class="d5-res" aria-live="polite"><div><span>Points</span><b>' + signed(pts) + '</b><small>' + esc(cp) + '</small></div>' +
        '<div><span>2015 table (with ClinGen VS + supporting)</span><b>' + esc(ct.cls) + '</b><small>' + esc(ct.why || ct.via || '') + '</small></div></div>';
      if (differ && sel.length) h += '<p class="d5-note">The two methods give different classes for this set. Points: ' + esc(cp) + '. 2015 table: ' + esc(ct.cls) + '. Both are shown; the key below always uses a set where they agree.</p>';
      h += '<div class="d5-act"><button type="button" class="d5-go" data-act="check"' + (checked[cur] ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this case</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case →</button>' : '') + '</div><div id="d5-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (checked[cur]) feedback();
    }

    function feedback() {
      var c = CASES[cur], sel = selection(c, state[cur]), ks = keySel(c);
      var mine = byCode(sel), key = byCode(ks), pts = points(sel), kpts = points(ks);
      var diffs = [];
      Object.keys(key).concat(Object.keys(mine).filter(function (k) { return !(k in key); })).forEach(function (code) {
        var a = (mine[code] || []).join(', ') || 'not used', b = (key[code] || []).join(', ') || 'not used';
        if (a !== b) {
          var why = c.items.filter(function (i) { return i.code === code; })[0].why;
          diffs.push('<li><b>' + esc(code) + '</b>: you chose ' + esc(a) + '; the key has ' + esc(b) + '. ' + esc(why) + '</li>');
        }
      });
      var fl = flags(c, sel), same = classByPoints(pts) === classByPoints(kpts);
      var h = '<div class="d5-key"><h4>Key</h4><p>Intended evidence: ' + Object.keys(key).map(function (k) { return '<b>' + esc(k) + '</b> (' + esc(key[k].join(', ')) + ')'; }).join(', ') + '. Points: ' + signed(kpts) + ', <b>' + esc(classByPoints(kpts)) + '</b>.</p>' +
        '<p>Your class by points: <b class="' + (same ? 'd5-ok' : 'd5-bad') + '">' + esc(classByPoints(pts)) + '</b> (' + (same ? 'matches the key' : 'does not match the key') + ').</p>' +
        (diffs.length ? '<p>Where you differ from the key:</p><ul>' + diffs.join('') + '</ul>' : '<p class="d5-ok">Your evidence set matches the key.</p>') +
        (fl.length ? '<p class="d5-bad">Double counting or misapplied criteria in your set:</p><ul>' + fl.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p class="d5-ok">No double counting flagged.</p>') +
        '<p>' + esc(c.explain) + '</p><p class="d5-note">The reasons follow the rule card in the lesson text above. The key is one defensible answer under that card, not a laboratory rule.</p></div>';
      root.querySelector('#d5-fb').innerHTML = h;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-item')) {
        var id = b.getAttribute('data-item'), s = b.getAttribute('data-s');
        if (s === 'Not used') delete state[cur][id]; else state[cur][id] = s;
        render(); var again = root.querySelector('[data-item="' + id + '"][aria-pressed="true"]'); if (again) again.focus(); return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); var fb = root.querySelector('#d5-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { state[cur] = {}; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { d5lab: function (host) { lab(host); } };
  window.D5_TEST = { points: points, classByPoints: classByPoints, classByTable: classByTable, CASES: CASES, keySel: keySel, selection: selection, flags: flags };
})();
