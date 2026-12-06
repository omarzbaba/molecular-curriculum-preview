/* H9 widgets: synthetic chimerism calculator and reader. Five invented transplant cases. The learner classifies each locus,
   chooses which loci to trust, reads the donor percentage per sample, picks an interpretation, then checks against a key.
   Everything here is invented: fictional loci, genotypes, peak areas and patients. No patient data.
   Peak areas are generated from a chosen donor fraction with a fixed synthetic stutter. The formula, the 95% label and the 5-point flag
   are lesson conventions, not published rules. Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix h9-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var TOTAL = 10000;           /* synthetic total signal for a diploid genome */
  var STUTTER = 0.08;          /* synthetic stutter, fraction of the parent peak added one repeat below (invented) */
  var STR_LIMIT = 5;           /* typical STR detection limit, % recipient */
  var COMPLETE_AT = 95;        /* lesson convention: mean donor % at or above this is labelled complete */
  var DISCORD = 5;             /* lesson convention: percentage points from the median that raises a flag */

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.h9-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.h9-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.h9-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h9-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h9-tabs button.done::after{content:" ✓"}' +
    '.h9-gene{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.h9-brief{margin:8px 0 12px;padding-left:20px;font-size:15px}.h9-brief li{margin:3px 0}' +
    '.h9-card{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:8px 0;background:var(--bg)}' +
    '.h9-card b.h9-name{font:600 14px var(--font-mono,monospace)}' +
    '.h9-geno{font:14px var(--font-mono,monospace);margin:4px 0 6px;word-break:break-word}' +
    '.h9-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}' +
    '.h9-peaks{border-collapse:collapse;font:13px var(--font-mono,monospace);margin:4px 0 8px}' +
    '.h9-peaks th,.h9-peaks td{padding:3px 10px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap}' +
    '.h9-peaks th{color:var(--muted);font-weight:600}' +
    '.h9-seg{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}' +
    '.h9-seg button,.h9-use{min-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer}' +
    '.h9-seg button[aria-pressed=true],.h9-use[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.h9-seg button:focus-visible,.h9-tabs button:focus-visible,.h9-act button:focus-visible,.h9-use:focus-visible,.h9-opts button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.h9-lbl{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:6px 0 2px}' +
    '.h9-res{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:14px 0}' +
    '.h9-res table{border-collapse:collapse;font-size:14px;width:100%}' +
    '.h9-res th,.h9-res td{padding:5px 8px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap}' +
    '.h9-res th:first-child,.h9-res td:first-child{text-align:left}' +
    '.h9-res tr.mean td{font-weight:700;border-top:2px solid var(--line-strong)}' +
    '.h9-res .off td{color:var(--muted)}' +
    '.h9-opts{display:grid;gap:8px;margin:8px 0}' +
    '.h9-opts button{text-align:left;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:15px var(--font-body);cursor:pointer}' +
    '.h9-opts button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.h9-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.h9-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.h9-act button.h9-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.h9-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.h9-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.h9-key ul{margin:6px 0;padding-left:20px}.h9-key li{margin:3px 0}' +
    '.h9-ok{color:var(--good);font-weight:600}.h9-bad{color:var(--warn);font-weight:600}' +
    '.h9-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  /* ---------- model ---------- */
  var CLS_LABEL = { full: 'Fully informative', semi: 'Semi-informative', non: 'Non-informative' };

  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function count(a, x) { return a.filter(function (y) { return y === x; }).length; }

  /* the true class from the pre-transplant genotypes */
  function classify(L) {
    var recSpec = uniq(L.rec).filter(function (a) { return L.don.indexOf(a) < 0; });
    var donSpec = uniq(L.don).filter(function (a) { return L.rec.indexOf(a) < 0; });
    /* lesson simplification: one-sided loci (only one genome has a specific allele) are excluded */
    if (!recSpec.length || !donSpec.length) return 'non';
    return uniq(L.rec).some(function (a) { return L.don.indexOf(a) >= 0; }) ? 'semi' : 'full';
  }
  /* a specific allele sits one repeat below an allele of the other genome: that genome's stutter adds to it */
  function stutterRisk(L) {
    var risk = [];
    uniq(L.rec).forEach(function (a) { if (L.don.indexOf(a) < 0 && L.don.indexOf(a + 1) >= 0) risk.push(a); });
    uniq(L.don).forEach(function (a) { if (L.rec.indexOf(a) < 0 && L.rec.indexOf(a + 1) >= 0) risk.push(a); });
    return risk;
  }
  /* peak areas for one sample at donor fraction f: diploid signal split by allele, then synthetic stutter */
  function peaks(L, f) {
    var recAlleles = L.rec.map(function (a, i) { return L.lostRec === i ? null : a; }).filter(function (a) { return a !== null; });
    var all = uniq(L.rec.concat(L.don)), sig = {};
    all.forEach(function (a) { sig[a] = TOTAL * (f * count(L.don, a) / 2 + (1 - f) * count(recAlleles, a) / 2); });
    var out = {};
    all.forEach(function (a) { out[a] = (out[a] || 0) + sig[a]; out[a - 1] = (out[a - 1] || 0) + STUTTER * sig[a]; });
    var res = {};
    Object.keys(out).forEach(function (k) { var v = Math.round(out[k]); if (v > 0) res[k] = v; });
    return res;
  }
  /* donor percentage at one locus from specific alleles divided by copy number (lesson convention) */
  function donorPct(L, pk) {
    if (classify(L) === 'non') return null;
    var dS = uniq(L.don).filter(function (a) { return L.rec.indexOf(a) < 0; });
    var rS = uniq(L.rec).filter(function (a) { return L.don.indexOf(a) < 0; });
    var mean = function (as, own) { return as.reduce(function (t, a) { return t + (pk[a] || 0) / count(own, a); }, 0) / as.length; };
    var d = mean(dS, L.don), r = mean(rS, L.rec);
    return 100 * d / (d + r);
  }
  function median(v) { var s = v.slice().sort(function (a, b) { return a - b; }), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function mean(v) { return v.reduce(function (t, x) { return t + x; }, 0) / v.length; }
  var f1 = function (x) { return x.toFixed(1); };

  /* ---------- cases (all invented) ---------- */
  var CASES = [
    {
      title: 'Case 1', tag: 'Day +30, whole blood',
      brief: ['Synthetic patient in remission of an acute leukemia, sibling donor. Whole blood sample one month after transplant.', 'Genotypes were taken before the transplant. Five STR loci with invented names.'],
      samples: [{ label: 'Day +30 whole blood', f: 1.0 }],
      loci: [
        { name: 'SYN-A', rec: [8, 11], don: [13, 15], use: true, why: 'Fully informative, no stutter-position problem.' },
        { name: 'SYN-B', rec: [14, 14], don: [17, 19], use: true, why: 'Fully informative. The recipient is homozygous, so its peak is divided by 2.' },
        { name: 'SYN-C', rec: [7, 10], don: [7, 12], use: true, why: 'Semi-informative: the shared 7 is not used; 10 and 12 are.' },
        { name: 'SYN-D', rec: [13, 13], don: [13, 13], use: false, why: 'Identical genotypes: nothing to tell donor from recipient.' },
        { name: 'SYN-E', rec: [16, 19], don: [21, 21], use: true, why: 'Fully informative.' }
      ],
      q: { text: 'What is the best description of this result under the lesson\'s conventions?', opts: ['Mixed chimerism, because recipient peaks are visible', 'Complete donor chimerism (mean at or above 95%); recipient cells below the assay limit cannot be excluded', 'Graft failure', 'Not interpretable from one sample'], correct: 1 },
      explain: 'No recipient signal is seen, so this reads as complete under the lesson convention. STR cannot show zero recipient cells: its detection limit is 1 to 5% in the review. One sample also gives no trend.'
    },
    {
      title: 'Case 2', tag: 'Day +60, whole blood',
      brief: ['Synthetic child with a non-malignant disease, reduced-intensity conditioning, unrelated donor. Whole blood at day +60.', 'Five loci. At least one is a poor choice, and one allows no calculation at all.'],
      samples: [{ label: 'Day +60 whole blood', f: 0.86 }],
      loci: [
        { name: 'SYN-A', rec: [9, 12], don: [10, 13], use: false, why: 'Informative on paper, but each recipient allele sits one repeat below a donor allele, so donor stutter adds to the recipient peaks and the recipient share is overstated.' },
        { name: 'SYN-B', rec: [8, 15], don: [8, 15], use: false, why: 'Identical genotypes: non-informative.' },
        { name: 'SYN-C', rec: [11, 14], don: [11, 17], use: true, why: 'Semi-informative; use 14 and 17 only.' },
        { name: 'SYN-D', rec: [6, 6], don: [8, 11], use: true, why: 'Fully informative, homozygous recipient.' },
        { name: 'SYN-E', rec: [20, 22], don: [24, 26], use: true, why: 'Fully informative.' }
      ],
      q: { text: 'Which description fits best?', opts: ['Complete donor chimerism, because the mean of all loci is above 95%', 'Relapse of the underlying disease', 'Graft rejection', 'Mixed chimerism (donor around the mid-80s % by clean loci); what it means in a non-malignant disease depends on the trend, the lineage and the disease'], correct: 3 },
      explain: 'The clean loci agree on a mixed result. In non-malignant disease the review says stable mixed chimerism is usually not associated with poor outcomes, while falling donor chimerism is a concern, so one value needs the trend and lineage context.'
    },
    {
      title: 'Case 3', tag: 'Day +90, three samples',
      brief: ['Synthetic adult, reduced-intensity conditioning. At day +90 the laboratory ran whole blood, sorted CD3 T cells and sorted CD33 myeloid cells on the same draw.', 'Four clean loci. Pick them, then read each sample separately.'],
      samples: [{ label: 'Whole blood', f: 0.93 }, { label: 'CD3 T cells', f: 0.60 }, { label: 'CD33 myeloid', f: 0.99 }],
      loci: [
        { name: 'SYN-A', rec: [9, 12], don: [14, 16], use: true, why: 'Fully informative.' },
        { name: 'SYN-B', rec: [15, 15], don: [18, 20], use: true, why: 'Fully informative, homozygous recipient.' },
        { name: 'SYN-C', rec: [8, 11], don: [8, 13], use: true, why: 'Semi-informative; the shared 8 is not used.' },
        { name: 'SYN-D', rec: [17, 20], don: [22, 22], use: true, why: 'Fully informative, homozygous donor.' }
      ],
      q: { text: 'What do the three samples show?', opts: ['Split chimerism: T cells are mixed, myeloid cells are nearly all donor, and whole blood understates the T-cell mixing', 'Complete donor chimerism, because whole blood is above 90%', 'An assay failure, because lineages should agree', 'Graft failure'], correct: 0 },
      explain: 'Lineages can reconstitute differently and whole blood is a mixture. Mixed chimerism is most often seen in T cells in the review, especially after reduced-intensity conditioning. The percentages are invented and say nothing about relapse by themselves.'
    },
    {
      title: 'Case 4', tag: 'Serial samples',
      brief: ['Synthetic patient with an acute myeloid leukemia, whole blood tested at three dates after transplant.', 'Use the same loci across all three dates, then read the three results as a trend.'],
      samples: [{ label: 'Day +100', f: 1.0 }, { label: 'Day +180', f: 0.93 }, { label: 'Day +270', f: 0.87 }],
      loci: [
        { name: 'SYN-A', rec: [10, 13], don: [15, 17], use: true, why: 'Fully informative.' },
        { name: 'SYN-B', rec: [12, 12], don: [12, 12], use: false, why: 'Identical genotypes: non-informative.' },
        { name: 'SYN-C', rec: [9, 16], don: [9, 19], use: true, why: 'Semi-informative; use 16 and 19.' },
        { name: 'SYN-D', rec: [18, 21], don: [23, 25], use: true, why: 'Fully informative.' }
      ],
      q: { text: 'What is the most defensible description?', opts: ['Stable chimerism, since every value is above 85%', 'Relapse of the leukemia', 'A falling donor percentage over three dates: rising recipient cells of unknown nature; report the trend and leave the next step to the clinical team', 'Laboratory error, because values should not change'], correct: 2 },
      explain: 'The trend matters more than any single value. Recipient cells may be malignant, non-malignant or both, so recipient chimerism is less specific than relapse. More sensitive methods or lineage-specific testing may help; the choice belongs to the clinical team.'
    },
    {
      title: 'Case 5', tag: 'One locus disagrees',
      brief: ['Synthetic patient with a leukemia, whole blood at day +120. Four informative loci. The recipient\'s leukemic clone has an acquired change that affects one of them.', 'Look at the per-locus donor percentages before you rely on the mean.'],
      samples: [{ label: 'Day +120 whole blood', f: 0.75 }],
      loci: [
        { name: 'SYN-A', rec: [8, 12], don: [14, 16], use: true, why: 'Fully informative.' },
        { name: 'SYN-B', rec: [15, 15], don: [18, 20], use: true, why: 'Fully informative.' },
        { name: 'SYN-C', rec: [10, 14], don: [12, 16], lostRec: 1, use: false, why: 'The recipient allele 14 is absent in this sample (an invented acquired loss in the leukemic clone), so the recipient signal is halved and the locus reads high.' },
        { name: 'SYN-D', rec: [7, 11], don: [7, 13], use: true, why: 'Semi-informative; use 11 and 13.' }
      ],
      q: { text: 'What is the best handling?', opts: ['Report complete donor chimerism from all four loci', 'Use the three concordant loci (mixed chimerism); exclude the high locus and tell the clinical team about it, since copy-number change or instability can itself point to residual cancer cells', 'Report the highest locus, since it is the most sensitive', 'Report that the result is non-informative'], correct: 1 },
      explain: 'Averaging in a locus with an acquired change overstates the donor fraction. Practice statements advise avoiding loci with copy-number change, and the abnormality can itself be evidence of residual cancer cells. Whether it is, here, is not something this synthetic case can show.'
    }
  ];

  /* precompute peaks per sample per locus */
  CASES.forEach(function (c) { c.loci.forEach(function (L) { L.pk = c.samples.map(function (s) { return peaks(L, s.f); }); L.cls = classify(L); L.risk = stutterRisk(L); }); });

  /* ---------- calculator ---------- */
  function calc(c, usedFlags) {
    var perLocus = c.loci.map(function (L) { return L.pk.map(function (pk) { return donorPct(L, pk); }); });
    var means = c.samples.map(function (s, si) {
      var v = []; c.loci.forEach(function (L, li) { if (usedFlags[li] && perLocus[li][si] !== null) v.push(perLocus[li][si]); });
      return v.length ? { mean: mean(v), n: v.length, med: median(v), vals: v } : null;
    });
    return { perLocus: perLocus, means: means };
  }
  function label(m) { return m === null ? 'No result' : (m.mean >= COMPLETE_AT ? 'complete' : 'mixed'); }

  /* ---------- widget ---------- */
  function lab(host) {
    var cur = 0, checked = CASES.map(function () { return false; });
    var state = CASES.map(function (c) { return { cls: {}, use: {}, ans: -1 }; });
    host.innerHTML = '<div class="h9-lab" id="h9-root"></div>';
    var root = host.querySelector('#h9-root');

    function usedFlags(c, st) { return c.loci.map(function (L, i) { return !!st.use[i]; }); }

    function render() {
      var c = CASES[cur], st = state[cur], locked = checked[cur], uf = usedFlags(c, st), r = calc(c, uf);
      var h = '<div class="h9-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="h9-gene">' + esc(c.title) + ' of ' + CASES.length + ' · ' + esc(c.tag) + '</p>';
      h += '<ul class="h9-brief">' + c.brief.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
      c.loci.forEach(function (L, li) {
        var alleles = Object.keys(L.pk[0]).concat(Object.keys(L.pk[1] || {})).concat(Object.keys(L.pk[2] || {}));
        alleles = uniq(alleles).map(Number).sort(function (a, b) { return a - b; });
        h += '<div class="h9-card"><b class="h9-name">' + esc(L.name) + '</b>' +
          '<div class="h9-geno">Recipient (before): ' + L.rec.join(', ') + ' · Donor (before): ' + L.don.join(', ') + '</div>' +
          '<div class="h9-scroll"><table class="h9-peaks"><caption class="sr-only" style="position:absolute;left:-9999px">Post-transplant peak areas for ' + esc(L.name) + '</caption><thead><tr><th scope="col">Allele</th>' +
          c.samples.map(function (s) { return '<th scope="col">' + esc(s.label) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          alleles.map(function (a) { return '<tr><th scope="row">' + a + '</th>' + c.samples.map(function (s, si) { return '<td>' + (L.pk[si][a] || '0') + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</tbody></table></div>' +
          '<div class="h9-lbl">What is this locus?</div><div class="h9-seg" role="group" aria-label="' + esc(L.name + ' classification') + '">' +
          ['full', 'semi', 'non'].map(function (k) { return '<button type="button" data-cls="' + li + '" data-k="' + k + '" aria-pressed="' + (st.cls[li] === k) + '"' + (locked ? ' disabled' : '') + '>' + CLS_LABEL[k] + '</button>'; }).join('') +
          '</div><div class="h9-seg"><button type="button" class="h9-use" data-use="' + li + '" aria-pressed="' + (!!st.use[li]) + '"' + (locked ? ' disabled' : '') + '>' + (st.use[li] ? 'Using this locus' : 'Not using this locus (press to use)') + '</button></div></div>';
      });
      /* results */
      h += '<div class="h9-res" aria-live="polite"><div class="h9-lbl">Donor % by locus (lesson formula)</div><div class="h9-scroll"><table><thead><tr><th scope="col">Locus</th>' +
        c.samples.map(function (s) { return '<th scope="col">' + esc(s.label) + '</th>'; }).join('') + '</tr></thead><tbody>';
      c.loci.forEach(function (L, li) {
        h += '<tr class="' + (st.use[li] ? '' : 'off') + '"><td>' + esc(L.name) + (st.use[li] ? '' : ' (not used)') + '</td>' +
          c.samples.map(function (s, si) { var v = r.perLocus[li][si]; return '<td>' + (v === null ? 'n/a' : f1(v) + '%') + '</td>'; }).join('') + '</tr>';
      });
      h += '<tr class="mean"><td>Mean of chosen loci</td>' + r.means.map(function (m) { return '<td>' + (m ? f1(m.mean) + '% (' + m.n + ' loci)' + (m.mean >= 100 - STR_LIMIT ? ' <small>(above 95% donor is below the STR limit: not quantitative)</small>' : '') : 'No result') + '</td>'; }).join('') + '</tr>' +
        '<tr><td>Lesson label (95% rule)</td>' + r.means.map(function (m) { return '<td>' + label(m) + '</td>'; }).join('') + '</tr></tbody></table></div>';
      /* discordance flag, shown live because it is a calculator output, not the answer */
      var disc = [];
      c.loci.forEach(function (L, li) { if (!st.use[li]) return; r.means.forEach(function (m, si) { var v = r.perLocus[li][si]; if (m && v !== null && m.n >= 3 && Math.abs(v - m.med) > DISCORD) disc.push(L.name + (c.samples.length > 1 ? ' (' + c.samples[si].label + ')' : '')); }); });
      var few = r.means.some(function (m) { return !m || m.n < 2; });
      if (disc.length) h += '<p class="h9-note">Flag: ' + esc(uniq(disc).join(', ')) + ' differs from the median of your chosen loci by more than ' + DISCORD + ' points (lesson convention).</p>';
      if (few) h += '<p class="h9-note">Flag: fewer than two informative loci chosen. Practice statements recommend at least two.</p>';
      h += '</div>';
      /* interpretation */
      h += '<div class="h9-lbl">' + esc(c.q.text) + '</div><div class="h9-opts" role="group" aria-label="Interpretation">' +
        c.q.opts.map(function (o, i) { return '<button type="button" data-ans="' + i + '" aria-pressed="' + (st.ans === i) + '"' + (locked ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>';
      h += '<div class="h9-act"><button type="button" class="h9-go" data-act="check"' + (locked ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this case</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case →</button>' : '') + '</div><div id="h9-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (locked) feedback();
    }

    function feedback() {
      var c = CASES[cur], st = state[cur], uf = usedFlags(c, st), r = calc(c, uf);
      var good = c.loci.map(function (L) { return !!L.use; }), rk = calc(c, good);
      var rows = [], wrongCls = 0, wrongUse = 0;
      c.loci.forEach(function (L, li) {
        var mineC = st.cls[li], okC = mineC === L.cls, okU = !!st.use[li] === !!L.use;
        if (!okC) wrongCls++; if (!okU) wrongUse++;
        var notes = [];
        notes.push('classification: ' + (okC ? '<span class="h9-ok">correct</span> (' + CLS_LABEL[L.cls] + ')' : '<span class="h9-bad">' + (mineC ? 'you chose ' + CLS_LABEL[mineC] : 'not answered') + '; it is ' + CLS_LABEL[L.cls] + '</span>'));
        notes.push('use: ' + (okU ? '<span class="h9-ok">matches the key</span>' : '<span class="h9-bad">key says ' + (L.use ? 'use' : 'do not use') + '</span>'));
        rows.push('<li><b>' + esc(L.name) + '</b> — ' + notes.join('; ') + '. ' + esc(L.why) + (L.risk.length ? ' (Stutter-position alleles: ' + L.risk.join(', ') + '.)' : '') + '</li>');
      });
      var ansOk = st.ans === c.q.correct;
      var keyMeans = rk.means.map(function (m, si) { return esc(c.samples[si].label) + ': ' + (m ? f1(m.mean) + '% donor' : 'no result'); }).join('; ');
      var h = '<div class="h9-key"><h4>Key</h4><p>Key loci give: ' + keyMeans + '. Your chosen loci give: ' + r.means.map(function (m, si) { return esc(c.samples[si].label) + ': ' + (m ? f1(m.mean) + '%' : 'no result'); }).join('; ') + '.</p>' +
        '<ul>' + rows.join('') + '</ul>' +
        '<p>Interpretation: <b class="' + (ansOk ? 'h9-ok' : 'h9-bad') + '">' + (ansOk ? 'matches the key' : 'does not match the key') + '</b>' + (ansOk ? '' : '. The key answer: ' + esc(c.q.opts[c.q.correct])) + '</p>' +
        ((wrongCls + wrongUse === 0 && ansOk) ? '<p class="h9-ok">Everything matches the key.</p>' : '') +
        '<p>' + esc(c.explain) + '</p><p class="h9-note">The key is one defensible answer under the lesson conventions, not a laboratory rule. All data are invented.</p></div>';
      root.querySelector('#h9-fb').innerHTML = h;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      var st = state[cur], sel = null;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-cls')) { st.cls[+b.getAttribute('data-cls')] = b.getAttribute('data-k'); sel = '[data-cls="' + b.getAttribute('data-cls') + '"][data-k="' + b.getAttribute('data-k') + '"]'; }
      else if (b.hasAttribute('data-use')) { var i = +b.getAttribute('data-use'); st.use[i] = !st.use[i]; sel = '[data-use="' + i + '"]'; }
      else if (b.hasAttribute('data-ans')) { st.ans = +b.getAttribute('data-ans'); sel = '[data-ans="' + st.ans + '"]'; }
      if (sel) { render(); var again = root.querySelector(sel); if (again) again.focus(); return; }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); var fb = root.querySelector('#h9-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { state[cur] = { cls: {}, use: {}, ans: -1 }; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { h9lab: function (host) { lab(host); } };
  window.H9_TEST = { classify: classify, stutterRisk: stutterRisk, peaks: peaks, donorPct: donorPct, calc: calc, CASES: CASES };
})();
