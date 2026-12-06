/* G4 widgets: repeat-sizing reader. Eight synthetic traces (flanking-primer PCR and repeat-primed PCR). The learner moves a ruler to a peak,
   reads the repeat count, picks an interpretation and checks against a key.
   Everything here is invented: amplicon sizes, peak heights and cases. No patient data. Teaching conventions are stated in the lesson text.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix g4-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.g4-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.g4-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.g4-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.g4-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.g4-tabs button.done::after{content:" \\2713"}' +
    '.g4-gene{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.g4-var{font:600 15px var(--font-mono,monospace);margin:4px 0 8px;word-break:break-word}' +
    '.g4-brief{margin:0 0 12px;padding-left:20px;font-size:15px}.g4-brief li{margin:3px 0}' +
    '.g4-panels{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}' +
    '.g4-panels button,.g4-step button,.g4-seg button,.g4-act button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer}' +
    '.g4-panels button[aria-pressed=true],.g4-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.g4-plot{width:100%;height:auto;display:block;background:var(--bg);border:1px solid var(--line);border-radius:var(--radius-sm)}' +
    '.g4-plot text{fill:var(--muted);font:11px var(--font-body)}' +
    '.g4-trace{fill:none;stroke:var(--text);stroke-width:1.4}' +
    '.g4-area{fill:var(--text);opacity:.12}' +
    '.g4-axis{stroke:var(--line-strong);stroke-width:1}' +
    '.g4-cursor{stroke:var(--accent);stroke-width:2}' +
    '.g4-ruler{margin:10px 0}' +
    '.g4-ruler label{display:block;font-size:13px;color:var(--muted);margin-bottom:4px}' +
    '.g4-step{display:flex;align-items:center;gap:10px}' +
    '.g4-step input[type=range]{flex:1;min-width:0;height:44px;accent-color:var(--accent)}' +
    '.g4-step button{min-width:44px;font-weight:700}' +
    '.g4-read{font:600 16px var(--font-mono,monospace);margin:6px 0}' +
    '.g4-q{margin:14px 0 6px;font-weight:600;font-size:15px}' +
    '.g4-seg{display:grid;gap:6px}' +
    '.g4-seg button{text-align:left;height:auto;padding:10px 12px;line-height:1.35}' +
    '.g4-act{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}' +
    '.g4-act button{border-radius:999px;font-weight:600;padding:0 16px}' +
    '.g4-act button.g4-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.g4-panels button:focus-visible,.g4-step button:focus-visible,.g4-seg button:focus-visible,.g4-act button:focus-visible,.g4-tabs button:focus-visible,.g4-step input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.g4-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.g4-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.g4-ok{color:var(--good);font-weight:600}.g4-bad{color:var(--warn);font-weight:600}' +
    '.g4-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  /* ---------- cases (all synthetic) ---------- */
  var CASES = [
    {
      title: 'Case 1', locus: 'HTT, CAG repeat (synthetic trace)', unit: 3, flank: 94, min: 10, max: 50, target: 41, stutter: true,
      brief: ['Adult with chorea and a family history, referred for diagnostic testing. Synthetic case.',
        'Flanking-primer PCR across the CAG tract. Fragment size = 94 bp + 3 bp x repeats (invented amplicon). Find the larger allele.'],
      flank_alleles: [{ n: 17, h: 0.85 }, { n: 41, h: 0.7 }],
      q: 'Which range does the larger allele fall in, using the EMQN/CMGS ranges, allowing the usual error of 1 repeat?',
      opts: ['Intermediate (27 to 35)', 'Reduced penetrance (36 to 39)', 'Complete penetrance (40 and over)', 'Normal (6 to 26)'], correct: 2,
      why: 'The larger peak is at 41 repeats. With an error of 1 repeat it sits at 40 to 42, which stays in the 40-and-over band. The smaller allele (17) is normal. Both the size ranges and the error limits are from Losekoot 2013.'
    },
    {
      title: 'Case 2', locus: 'HTT, CAG repeat (synthetic trace)', unit: 3, flank: 94, min: 10, max: 60, target: 18, stutter: true,
      brief: ['Twelve-year-old with juvenile-onset features; parents not available. Synthetic case.',
        'Flanking PCR shows one peak. Switch to the repeat-primed trace before you decide. Find the peak on the flanking trace first.'],
      flank_alleles: [{ n: 18, h: 0.9 }],
      rp: { expanded: true },
      q: 'What is the right interpretation of the two traces together?',
      opts: ['Homozygous for 18 repeats; HD excluded', 'An expansion is present that the flanking PCR did not show; report expansion detected, size not determined, and confirm and size it by Southern blot or another method', 'Sample contamination', 'An intermediate allele of 18 repeats'], correct: 1,
      why: 'The ladder continues far beyond the 18-repeat peak, so a large expansion is present. The guideline warns that one flanking peak can hide a very large allele and, in a juvenile case without parents, advises Southern blot or repeat-primed PCR. The repeat-primed ladder does not give the length (Losekoot 2013; Kamsteeg 2012 on ladders).'
    },
    {
      title: 'Case 3', locus: 'HTT, CAG repeat (synthetic trace)', unit: 3, flank: 94, min: 10, max: 45, target: 35, stutter: true,
      brief: ['Healthy adult at 50% risk, presymptomatic request. Synthetic case.',
        'The laboratory validated error for alleles of this size is plus or minus 1 repeat. Find the larger allele.'],
      flank_alleles: [{ n: 15, h: 0.8 }, { n: 35, h: 0.75 }],
      q: 'The larger allele is 35 repeats with an error of 1. What should the report do?',
      opts: ['State that the allele is at the border of the intermediate and reduced-penetrance ranges (35 plus or minus 1 spans 34 to 36) and reflect both possibilities in the interpretation', 'Call it intermediate and say nothing more', 'Call it full penetrance', 'Repeat the run with a different size ladder and report the average'], correct: 0,
      why: 'Intermediate is 27 to 35 and reduced penetrance starts at 36, so 35 plus or minus 1 spans both. The guideline says border alleles should be sized as precisely as possible and, if the result still spans more than one range, the report should reflect that (Losekoot 2013).'
    },
    {
      title: 'Case 4', locus: 'DMPK, CTG repeat (synthetic trace)', unit: 3, flank: 120, min: 5, max: 40, target: 14, stutter: true,
      brief: ['Adult with myotonia and early cataracts. Synthetic case.',
        'Flanking PCR shows one peak. The repeat-primed trace is also shown.'],
      flank_alleles: [{ n: 14, h: 0.9 }],
      rp: { expanded: true },
      q: 'What does the repeat-primed trace add, and what does it not add?',
      opts: ['The exact repeat length of the expansion', 'It excludes DM1', 'It shows that the expansion is in the 51 to 150 class', 'It shows an expansion is present, but not its length; the size class (51 to 150 versus over 150) needs another method such as Southern blot'], correct: 3,
      why: 'A ladder that continues past the normal allele shows an expansion. Repeat-primed PCR gives no reliable length because the signal is lost at the high end, so Southern blot (genomic or of a long-range product) is used for size (Kamsteeg 2012; the original method, Warner 1996).'
    },
    {
      title: 'Case 5', locus: 'FMR1, CGG repeat, woman (synthetic trace)', unit: 3, flank: 150, min: 20, max: 90, target: 75, stutter: true,
      brief: ['Woman with a family history of fragile X, asking about the risk to a future child. Synthetic case.',
        'Flanking PCR gives total repeat number. The second trace is a simplified AGG-primed ladder; a dip would mark an AGG interruption. Find the larger allele.'],
      flank_alleles: [{ n: 29, h: 0.9 }, { n: 75, h: 0.55 }],
      rp: { agg: [] },
      q: 'Which statement best uses the size and the AGG trace?',
      opts: ['Total length is enough; the AGG status adds nothing', 'At 75 total repeats with no AGG the published maternal model gives a high expansion risk (83% in one research cohort), higher than for 2 or 3 AGG (17%); these are model figures with wide intervals, not a guarantee', 'The risk is the same as for a 45-repeat allele', 'The AGG status predicts FMR1 expression'], correct: 1,
      why: 'The 75-repeat allele has no dip in the AGG ladder. In the maternal series the model gave 83% (interval 72.0 to 89.7%) for 75 total repeats with no AGG and 17% (8.2 to 31.7%) with 2 or 3 AGG (Yrigollen 2014). AGG number did not change FMR1 mRNA level (Yrigollen 2011), so it is a stability marker.'
    },
    {
      title: 'Case 6', locus: 'FMR1, CGG repeat, woman (synthetic trace)', unit: 3, flank: 150, min: 20, max: 90, target: 75, stutter: true,
      brief: ['Second woman, same family history question. Synthetic case.',
        'Same total length as case 5. Look at the AGG-primed ladder: dips mark AGG interruptions in this simplified drawing. Find the larger allele.'],
      flank_alleles: [{ n: 31, h: 0.9 }, { n: 75, h: 0.55 }],
      rp: { agg: [30, 40] },
      q: 'Compared with case 5, what changes and what does not?',
      opts: ['The total length changed, so the risk is lower', 'Nothing; AGG interruptions matter only in males', 'The total length is the same; two AGG interruptions lower the model expansion risk (17% versus 83% at 75 repeats, length-plus-AGG model without maternal age), but the figures carry wide intervals and AGG ladders are harder to read in females and mosaics', 'The AGG interruptions change FMR1 expression'], correct: 2,
      why: 'Case 6 shows two dips, so the model for 75 repeats gives 17% instead of 83% (Yrigollen 2014; Nolin 2015 found most full-mutation expansions of alleles under 75 repeats had no AGG). Triplet-primed AGG assays are hard to interpret in females and with size mosaicism (Hayward 2017), so a second look is reasonable. This is the simplified drawing, not a real assay pattern.'
    },
    {
      title: 'Case 7', locus: 'FMR1, CGG repeat, boy (synthetic trace)', unit: 3, flank: 150, min: 40, max: 120, target: 88, stutter: true,
      brief: ['Boy with developmental delay. Synthetic case.',
        'Flanking PCR shows one peak in the premutation range. A Southern blot (described, not drawn) shows that peak plus a smear above 200 repeats, partly methylated.'],
      flank_alleles: [{ n: 88, h: 0.8 }],
      q: 'How should this be interpreted?',
      opts: ['Size mosaic: a premutation-size population and a full-mutation population; report both, with the methylation finding', 'Premutation only, because PCR shows 88 repeats', 'Full mutation only; ignore the 88-repeat peak', 'Normal result'], correct: 0,
      why: 'A premutation-size peak plus a larger methylated smear is size and methylation mosaicism. Mosaicism studies used Southern blot and PCR together, and FMRP expression tracked methylation percentage in a small group (Jiraanont 2017; Pretto 2014; Protic 2024 review). PCR alone would under-call the full mutation.'
    },
    {
      title: 'Case 8', locus: 'FXN, GAA repeat (synthetic trace)', unit: 3, flank: 110, min: 5, max: 40, target: 12, stutter: true,
      brief: ['Adolescent with progressive ataxia and cardiomyopathy. Synthetic case.',
        'Flanking PCR shows one peak. The repeat-primed trace is shown. Friedreich ataxia is recessive.'],
      flank_alleles: [{ n: 12, h: 0.9 }],
      rp: { expanded: true },
      q: 'One normal-sized allele and one expanded allele are found. What now?',
      opts: ['Diagnosis made, because Friedreich ataxia is dominant', 'Carrier only; the work-up is finished', 'Repeat the PCR three times and average the sizes', 'Not yet a molecular diagnosis of a recessive disease; look for a second variant in FXN, because some patients are compound heterozygotes for an expansion and a point variant'], correct: 3,
      why: 'Most patients are homozygous for the expansion, but in one series of Italian patients five were compound heterozygotes for an expansion and a missense change (Filla 1996; Reetz 2025). The next step of searching for a second variant is the lesson inference from that finding; no FXN testing guideline was read.'
    }
  ];

  /* ---------- trace model ---------- */
  var W = 640, H = 200, PADL = 34, PADR = 12, PADT = 14, PADB = 28, SIGMA = 0.2;
  function peaksFor(c, panel) {
    var p = [], k;
    if (panel === 'flank') {
      c.flank_alleles.forEach(function (a) {
        p.push({ x: a.n, h: a.h });
        if (c.stutter) { p.push({ x: a.n - 1, h: a.h * 0.16 }); p.push({ x: a.n - 2, h: a.h * 0.05 }); }
      });
      return p;
    }
    var maxNormal = Math.max.apply(null, c.flank_alleles.map(function (a) { return a.n; }));
    var end = (c.rp.expanded) ? c.max : maxNormal;
    var agg = c.rp.agg || [];
    for (k = c.min + 1; k <= end; k++) {
      var h = c.rp.expanded ? (0.85 * Math.exp(-(k - c.min) / ((c.max - c.min) * 1.2)) + 0.08) : (0.85 * Math.exp(-(k - c.min) / ((maxNormal - c.min) * 1.5)) + 0.1);
      if (agg.indexOf(k) >= 0) h *= 0.12;
      p.push({ x: k, h: h });
    }
    return p;
  }
  function px(c, x) { return PADL + (x - c.min) / (c.max - c.min) * (W - PADL - PADR); }
  function py(h) { return PADT + (1 - Math.min(1, h)) * (H - PADT - PADB); }
  function pathFor(c, peaks) {
    var pts = [], x, y, i, step = 0.05;
    for (x = c.min; x <= c.max + 1e-9; x += step) {
      y = 0;
      for (i = 0; i < peaks.length; i++) { var d = x - peaks[i].x; if (d > -1.2 && d < 1.2) y += peaks[i].h * Math.exp(-(d * d) / (2 * SIGMA * SIGMA)); }
      pts.push(px(c, x).toFixed(1) + ',' + py(y).toFixed(1));
    }
    return pts;
  }
  function plotSvg(c, panel, cursor) {
    var pts = pathFor(c, peaksFor(c, panel)), base = py(0).toFixed(1);
    var ticks = '', r, tickStep = (c.max - c.min) > 50 ? 10 : 5;
    for (r = Math.ceil(c.min / tickStep) * tickStep; r <= c.max; r += tickStep) {
      var bp = c.flank + c.unit * r;
      ticks += '<line class="g4-axis" x1="' + px(c, r).toFixed(1) + '" x2="' + px(c, r).toFixed(1) + '" y1="' + base + '" y2="' + (+base + 4) + '"/><text x="' + px(c, r).toFixed(1) + '" y="' + (+base + 16) + '" text-anchor="middle">' + bp + '</text>';
    }
    var cx = px(c, cursor).toFixed(1);
    return '<svg class="g4-plot" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Synthetic electropherogram, ' + (panel === 'flank' ? 'flanking-primer PCR' : 'repeat-primed PCR') + '. Fragment size in base pairs on the horizontal axis; the ruler is at ' + cursor + ' repeats.">' +
      '<line class="g4-axis" x1="' + PADL + '" x2="' + (W - PADR) + '" y1="' + base + '" y2="' + base + '"/>' + ticks +
      '<text x="' + (W - PADR) + '" y="' + (H - 2) + '" text-anchor="end">fragment size (bp)</text><text x="4" y="' + (PADT + 6) + '">signal</text>' +
      '<polygon class="g4-area" points="' + PADL + ',' + base + ' ' + pts.join(' ') + ' ' + (W - PADR) + ',' + base + '"/>' +
      '<polyline class="g4-trace" points="' + pts.join(' ') + '"/>' +
      '<line class="g4-cursor" x1="' + cx + '" x2="' + cx + '" y1="' + PADT + '" y2="' + base + '"/></svg>';
  }

  /* ---------- widget ---------- */
  function lab(host) {
    var cur = 0;
    var state = CASES.map(function (c) { return { cursor: c.min, panel: 'flank', ans: -1, checked: false, readOk: false, ansOk: false }; });
    host.innerHTML = '<div class="g4-lab" id="g4-root"></div>';
    var root = host.querySelector('#g4-root');

    function render() {
      var c = CASES[cur], st = state[cur];
      var h = '<div class="g4-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (state[i].checked ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="g4-gene">' + esc(c.title) + ' of ' + CASES.length + ' · ' + esc(c.locus) + '</p>';
      h += '<p class="g4-var">fragment size (bp) = ' + c.flank + ' + ' + c.unit + ' x repeats</p>';
      h += '<ul class="g4-brief">' + c.brief.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
      if (c.rp) {
        h += '<div class="g4-panels" role="group" aria-label="Trace">' +
          '<button type="button" data-panel="flank" aria-pressed="' + (st.panel === 'flank') + '">Flanking-primer PCR</button>' +
          '<button type="button" data-panel="rp" aria-pressed="' + (st.panel === 'rp') + '">' + (c.rp.agg ? 'AGG-primed ladder (simplified)' : 'Repeat-primed PCR') + '</button></div>';
      }
      h += '<div id="g4-plotwrap">' + plotSvg(c, st.panel, st.cursor) + '</div>';
      h += '<div class="g4-ruler"><label for="g4-rng">Ruler (repeats): move it to the peak you want to size</label><div class="g4-step">' +
        '<button type="button" data-nudge="-1" aria-label="Ruler down one repeat"' + (st.checked ? ' disabled' : '') + '>&minus;</button>' +
        '<input id="g4-rng" type="range" min="' + c.min + '" max="' + c.max + '" step="1" value="' + st.cursor + '"' + (st.checked ? ' disabled' : '') + '>' +
        '<button type="button" data-nudge="1" aria-label="Ruler up one repeat"' + (st.checked ? ' disabled' : '') + '>+</button></div>' +
        '<p class="g4-read" id="g4-read" aria-live="polite">' + readout(c, st.cursor) + '</p></div>';
      h += '<p class="g4-q">' + esc(c.q) + '</p><div class="g4-seg" role="group" aria-label="Interpretation">' + c.opts.map(function (o, i) {
        return '<button type="button" data-opt="' + i + '" aria-pressed="' + (st.ans === i) + '"' + (st.checked ? ' disabled' : '') + '>' + esc(o) + '</button>';
      }).join('') + '</div>';
      h += '<div class="g4-act"><button type="button" class="g4-go" data-act="check"' + (st.checked ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this case</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case &rarr;</button>' : '') + '</div><div id="g4-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (st.checked) feedback();
    }
    function readout(c, v) { return 'Ruler: ' + v + ' repeats = ' + (c.flank + c.unit * v) + ' bp (idealised axis; real products migrate anomalously, so size against controls of known repeat number)'; }
    function redrawPlot() {
      var c = CASES[cur], st = state[cur];
      root.querySelector('#g4-plotwrap').innerHTML = plotSvg(c, st.panel, st.cursor);
      root.querySelector('#g4-read').textContent = readout(c, st.cursor);
    }
    function setCursor(v) {
      var c = CASES[cur];
      state[cur].cursor = Math.max(c.min, Math.min(c.max, v));
      root.querySelector('#g4-rng').value = state[cur].cursor;
      redrawPlot();
    }

    function feedback() {
      var c = CASES[cur], st = state[cur];
      var readOk = st.cursor === c.target, ansOk = st.ans === c.correct;
      var h = '<div class="g4-key"><h4>Key</h4>' +
        '<p>Ruler reading: you left it at <b>' + st.cursor + '</b> repeats; the larger visible allele is <b>' + c.target + '</b>. <span class="' + (readOk ? 'g4-ok' : 'g4-bad') + '">' + (readOk ? 'Match.' : 'Not a match: the lab key accepts only the exact count, and a real assay has error limits.') + '</span></p>' +
        '<p>Interpretation: ' + (st.ans < 0 ? '<span class="g4-bad">no answer chosen.</span>' : '<span class="' + (ansOk ? 'g4-ok' : 'g4-bad') + '">' + (ansOk ? 'matches the key.' : 'does not match the key.') + '</span>') + '</p>' +
        '<p>Key answer: ' + esc(c.opts[c.correct]) + '</p><p>' + esc(c.why) + '</p>' +
        '<p class="g4-note">The key is one defensible answer under the rule card in the lesson text, not a laboratory rule. The trace is synthetic.</p></div>';
      root.querySelector('#g4-fb').innerHTML = h;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-panel')) { state[cur].panel = b.getAttribute('data-panel'); render(); var pb = root.querySelector('[data-panel="' + state[cur].panel + '"]'); if (pb) pb.focus(); return; }
      if (b.hasAttribute('data-nudge')) { setCursor(state[cur].cursor + (+b.getAttribute('data-nudge'))); return; }
      if (b.hasAttribute('data-opt')) { state[cur].ans = +b.getAttribute('data-opt'); render(); var ob = root.querySelector('[data-opt="' + state[cur].ans + '"]'); if (ob) ob.focus(); return; }
      var act = b.getAttribute('data-act');
      if (act === 'check') { state[cur].checked = true; render(); var fb = root.querySelector('#g4-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { state[cur] = { cursor: CASES[cur].min, panel: 'flank', ans: -1, checked: false }; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    root.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'g4-rng') { state[cur].cursor = +e.target.value; redrawPlot(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { g4lab: function (host) { lab(host); } };
  window.G4_TEST = { CASES: CASES, peaksFor: peaksFor, pathFor: pathFor };
})();
