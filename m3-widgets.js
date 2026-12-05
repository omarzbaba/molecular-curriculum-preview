/* M3 widgets: a three-exercise PCR bench (primer pair design, allele-specific primer choice, no-template control reading).
   Plugs into the lesson engine through window.LESSON_WIDGETS. Everything here is synthetic: an invented sequence, invented bands
   and invented quantification cycles. No patient data. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- styles (all prefixed m3-) ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:72ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.m3-list{margin:8px 0;padding-left:22px}.m3-list li{margin:4px 0}' +
    '.m3-bench{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.m3-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}' +
    '.m3-tabs .seg{max-width:100%;flex-wrap:wrap;border-radius:22px}' +
    '.m3-scn{font-size:15px;margin:0 0 12px;color:var(--text)}' +
    '.m3-seq{font:13px/1.9 var(--font-mono);overflow-x:auto;padding:10px 12px;background:var(--surface-2);border-radius:var(--radius-sm);margin:0 0 12px}' +
    '.m3-row{white-space:nowrap}.m3-pos{display:inline-block;width:3.2em;color:var(--muted);user-select:none}' +
    '.m3-blk{display:inline-block;margin-right:.7em}' +
    '.m3-f{background:color-mix(in srgb,var(--accent) 30%,transparent);border-radius:2px}' +
    '.m3-r{background:color-mix(in srgb,var(--warn) 32%,transparent);border-radius:2px}' +
    '.m3-site{font-weight:700;text-decoration:underline;text-decoration-thickness:2px;outline:1.5px solid var(--text);border-radius:2px}' +
    '.m3-key{font-size:13px;color:var(--muted);margin:0 0 12px}' +
    '.m3-sliders{display:grid;gap:6px 18px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin:8px 0 12px}' +
    '.m3-sliders label{display:grid;gap:0;font-size:13px;color:var(--muted)}' +
    '.m3-sliders label b{color:var(--text);font:600 14px var(--font-mono);font-variant-numeric:tabular-nums}' +
    '.m3-prim{font:13px var(--font-mono);word-break:break-all}' +
    '.m3-checks{display:grid;gap:6px;margin:12px 0;padding:0;list-style:none}' +
    '.m3-checks li{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;border:1px solid var(--line);border-radius:var(--radius-sm);padding:8px 12px;font-size:14px}' +
    '.m3-tag{font-weight:600;font-size:12px;padding:2px 10px;border-radius:999px;border:1px solid var(--line-strong);white-space:nowrap}' +
    '.m3-tag.ok{color:var(--good)}.m3-tag.no{color:var(--warn);border-color:var(--warn)}' +
    '.m3-verdict{margin:10px 0 0;padding:12px 14px;border-radius:var(--radius-sm);background:var(--surface-2);font-size:15px}' +
    '.m3-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
    '.m3-gel{background:var(--surface-2);border-radius:var(--radius-sm);width:100%;max-width:560px;height:auto;display:block;margin:10px 0 4px}' +
    '.m3-gel text{fill:var(--muted);font:11px var(--font-body)}' +
    '.m3-gel .band{fill:var(--text)}' +
    '.m3-gel .well{fill:none;stroke:var(--line-strong);stroke-width:1.2}' +
    '.m3-note{font-size:13px;color:var(--muted);margin:4px 0 0}' +
    '.m3-why{margin-top:12px;font-size:15px;padding:12px 14px;border-radius:var(--radius-sm);background:var(--surface-2)}' +
    '.m3-opts{display:grid;gap:8px;margin-top:12px}' +
    '.m3-opts button{min-height:48px;text-align:left;padding:10px 16px;border-radius:var(--radius-sm);border:1px solid var(--line-strong);background:transparent;cursor:pointer;color:var(--text);font:inherit}' +
    '.m3-opts button:hover{background:var(--surface-2)}' +
    '.m3-opts button.right{border-color:var(--good);box-shadow:inset 0 0 0 1px var(--good)}' +
    '.m3-opts button.wrong{border-color:var(--warn);box-shadow:inset 0 0 0 1px var(--warn)}' +
    '.m3-ctx{font:14px var(--font-mono);margin:6px 0 10px}';
  document.head.appendChild(style);

  /* ---------- small chemistry helpers ---------- */
  /* Nearest-neighbor DNA parameters (SantaLucia 1998 unified set): [dH kcal/mol, dS cal/(K mol)] */
  var NN = { AA: [-7.9, -22.2], TT: [-7.9, -22.2], AT: [-7.2, -20.4], TA: [-7.2, -21.3], CA: [-8.5, -22.7], TG: [-8.5, -22.7], GT: [-8.4, -22.4], AC: [-8.4, -22.4], CT: [-7.8, -21.0], AG: [-7.8, -21.0], GA: [-8.2, -22.2], TC: [-8.2, -22.2], CG: [-10.6, -27.2], GC: [-9.8, -24.4], GG: [-8.0, -19.9], CC: [-8.0, -19.9] };
  var NA = 0.05, PRIMER_CONC = 0.25e-6, R = 1.987; // 50 mM Na+, 0.25 uM primer: a single teaching setting
  function tm(s) {
    var H = 0, S = 0, i;
    for (i = 0; i < s.length - 1; i++) { var p = NN[s.substr(i, 2)]; H += p[0]; S += p[1]; }
    [s.charAt(0), s.charAt(s.length - 1)].forEach(function (b) { if (b === 'G' || b === 'C') { H += 0.1; S += -2.8; } else { H += 2.3; S += 4.1; } });
    S += 0.368 * (s.length - 1) * Math.log(NA);
    return H * 1000 / (S + R * Math.log(PRIMER_CONC / 4)) - 273.15;
  }
  var COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
  function rc(s) { return s.split('').reverse().map(function (b) { return COMP[b]; }).join(''); }
  function gc(s) { return (s.match(/[GC]/g) || []).length / s.length * 100; }
  function hasRun(s) { return /(A{5,}|C{5,}|G{5,}|T{5,})/.test(s); }
  function pairs3(a, b) { return b.indexOf(rc(a.slice(-4))) >= 0; } // last 4 bases of a can pair with somewhere in b

  /* ---------- synthetic template: invented, not a real gene ---------- */
  var SITE = 75, MAXAMP = 120;
  var TEMPLATE = (function () {
    var t = 'AATGGCCAGGCATGACCGCTATAAACGTATGGGTGTTAACCAATCCCTGGCCAATCAGCAGTGTGTAGGTTTGTTGTAGCGGTTGTCGGGCAAATTGAGGGTCTGTGTATGGACATTGGTGGTCAGTTAGCGACCCAAAAATTAACCGCC';
    return t.slice(0, SITE - 1) + 'G' + t.slice(SITE);
  })();
  var START = { fs: 3, fl: 16, re: 148, rl: 16 }, HINT = { fs: 9, fl: 19, re: 109, rl: 22 };

  function design(d) {
    var f = TEMPLATE.substr(d.fs - 1, d.fl), r = rc(TEMPLATE.substr(d.re - d.rl, d.rl));
    var tf = tm(f), tr = tm(r), amp = d.re - d.fs + 1;
    var both = function (fn) { return fn(f) && fn(r); };
    var checks = [
      { id: 'len', name: 'Both primers are 15 to 30 bases long', ok: both(function (p) { return p.length >= 15 && p.length <= 30; }), why: 'Lengths are ' + f.length + ' and ' + r.length + '.' },
      { id: 'gc', name: 'G+C content of each primer is 40 to 60%', ok: both(function (p) { var g = gc(p); return g >= 40 && g <= 60; }), why: 'G+C is ' + gc(f).toFixed(0) + '% and ' + gc(r).toFixed(0) + '%.' },
      { id: 'clamp', name: 'Each primer ends in G or C at the 3′ end', ok: both(function (p) { return /[GC]$/.test(p); }), why: '3′ bases are ' + f.slice(-1) + ' and ' + r.slice(-1) + '.' },
      { id: 'run', name: 'No single-base run longer than 4', ok: !hasRun(f) && !hasRun(r), why: 'A run of five or more identical bases can slip or fold.' },
      { id: 'tmd', name: 'Tm values differ by no more than 5 °C', ok: Math.abs(tf - tr) <= 5, why: 'Estimated Tm ' + tf.toFixed(1) + ' and ' + tr.toFixed(1) + ' °C, a difference of ' + Math.abs(tf - tr).toFixed(1) + '.' },
      { id: 'comp', name: 'The 3′ ends cannot pair with the other primer or with themselves', ok: !(pairs3(f, r) || pairs3(r, f) || pairs3(f, f) || pairs3(r, r)), why: 'The last four bases of at least one primer match somewhere in a primer. This is a stricter rule for this exercise than the usual design advice, and it ignores hairpin energy.' },
      { id: 'site', name: 'The test position lies between the primers, not under one', ok: d.fs + d.fl - 1 < SITE && d.re - d.rl + 1 > SITE, why: 'A primer that covers the position would test the primer, not the sample. This is a rule for this exercise.' },
      { id: 'amp', name: 'The amplicon is ' + MAXAMP + ' base pairs or shorter', ok: amp <= MAXAMP, why: 'The amplicon is ' + amp + ' base pairs. The limit is a rule for this exercise: the sample is fragmented formalin-fixed DNA.' }
    ];
    return { f: f, r: r, tf: tf, tr: tr, amp: amp, checks: checks };
  }

  /* ---------- exercise 1: design a primer pair ---------- */
  function seqHtml(d) {
    var rows = '', i, row, c;
    for (row = 0; row < 3; row++) {
      var line = '<div class="m3-row"><span class="m3-pos">' + (row * 50 + 1) + '</span>';
      for (var blk = 0; blk < 5; blk++) {
        line += '<span class="m3-blk">';
        for (c = 0; c < 10; c++) {
          i = row * 50 + blk * 10 + c + 1;
          var cls = [];
          if (i >= d.fs && i <= d.fs + d.fl - 1) cls.push('m3-f');
          if (i >= d.re - d.rl + 1 && i <= d.re) cls.push('m3-r');
          if (i === SITE) cls.push('m3-site');
          line += cls.length ? '<span class="' + cls.join(' ') + '">' + TEMPLATE.charAt(i - 1) + '</span>' : TEMPLATE.charAt(i - 1);
        }
        line += '</span>';
      }
      rows += line + '</div>';
    }
    return rows;
  }

  function exDesign(el) {
    var d = { fs: START.fs, fl: START.fl, re: START.re, rl: START.rl };
    var SL = [['fs', 'Forward primer starts at base', 1, 70], ['fl', 'Forward primer length', 15, 32], ['re', 'Reverse primer ends at base', 80, 150], ['rl', 'Reverse primer length', 15, 32]];
    el.innerHTML =
      '<p class="m3-scn"><strong>Exercise 1: design a pair.</strong> The sequence below is invented. You want to amplify across base ' + SITE + ' (boxed). The sample is fragmented, formalin-fixed DNA, so for this exercise the amplicon must be ' + MAXAMP + ' base pairs or shorter. The reverse primer is the reverse complement of the sequence that ends at the base you choose.</p>' +
      '<div class="m3-seq" id="m3-seq" aria-label="Template sequence with the primers highlighted"></div>' +
      '<p class="m3-key"><span class="m3-f">&nbsp;forward primer&nbsp;</span> &nbsp; <span class="m3-r">&nbsp;reverse primer (binding region)&nbsp;</span> &nbsp; <span class="m3-site">&nbsp;test position&nbsp;</span></p>' +
      '<div class="m3-sliders">' + SL.map(function (s) { return '<label>' + s[1] + ': <b id="m3-v-' + s[0] + '"></b><input type="range" id="m3-s-' + s[0] + '" min="' + s[2] + '" max="' + s[3] + '" step="1" value="' + d[s[0]] + '" aria-label="' + s[1] + '"></label>'; }).join('') + '</div>' +
      '<table class="mstab"><thead><tr><th>Primer</th><th>Sequence 5′ to 3′</th><th>Length</th><th>G+C</th><th>Estimated Tm</th></tr></thead><tbody id="m3-tab"></tbody></table>' +
      '<p class="m3-note">Tm is a nearest-neighbor estimate at 50 mM Na<sup>+</sup>, ignoring Mg<sup>2+</sup>, with equimolar strands at 0.25 µM total. A primer in excess over template gives a Tm about 2 to 3 °C higher. Your design software will give different numbers, so compare the two primers with one method.</p>' +
      '<ul class="m3-checks" id="m3-checks" aria-live="off"></ul>' +
      '<p class="m3-verdict" id="m3-verdict" aria-live="polite"></p>' +
      '<div class="m3-btns"><button type="button" class="btn ghost" id="m3-reset">Reset to the flawed pair</button><button type="button" class="btn ghost" id="m3-hint">Show one passing pair</button></div>';
    function paint() {
      var x = design(d), n = x.checks.filter(function (c) { return c.ok; }).length, bad = x.checks.filter(function (c) { return !c.ok; });
      el.querySelector('#m3-seq').innerHTML = seqHtml(d);
      SL.forEach(function (s) { el.querySelector('#m3-v-' + s[0]).textContent = d[s[0]]; });
      el.querySelector('#m3-tab').innerHTML =
        '<tr><td>Forward</td><td class="m3-prim">' + x.f + '</td><td>' + x.f.length + '</td><td>' + gc(x.f).toFixed(0) + '%</td><td>' + x.tf.toFixed(1) + ' °C</td></tr>' +
        '<tr><td>Reverse</td><td class="m3-prim">' + x.r + '</td><td>' + x.r.length + '</td><td>' + gc(x.r).toFixed(0) + '%</td><td>' + x.tr.toFixed(1) + ' °C</td></tr>' +
        '<tr><td>Amplicon</td><td colspan="4"><strong>' + x.amp + ' base pairs</strong></td></tr>';
      el.querySelector('#m3-checks').innerHTML = x.checks.map(function (c) {
        return '<li><span class="m3-tag ' + (c.ok ? 'ok' : 'no') + '">' + (c.ok ? '✓ Met' : '▲ Not met') + '</span><span>' + esc(c.name) + (c.ok ? '' : '. ' + esc(c.why)) + '</span></li>';
      }).join('');
      el.querySelector('#m3-verdict').innerHTML = bad.length
        ? '<strong>' + n + ' of ' + x.checks.length + ' checks met.</strong> Change one slider at a time and watch which check it moves.'
        : '<strong>All ' + x.checks.length + ' checks met.</strong> On paper this pair would go forward. A real design still needs a specificity search against the genome and a test on known controls, and no checklist proves a pair works.';
    }
    SL.forEach(function (s) { el.querySelector('#m3-s-' + s[0]).addEventListener('input', function (e) { d[s[0]] = +e.target.value; paint(); }); });
    function setAll(src) { SL.forEach(function (s) { d[s[0]] = src[s[0]]; el.querySelector('#m3-s-' + s[0]).value = src[s[0]]; }); paint(); }
    el.querySelector('#m3-reset').addEventListener('click', function () { setAll(START); });
    el.querySelector('#m3-hint').addEventListener('click', function () { setAll(HINT); });
    paint();
  }

  /* ---------- exercise 2: allele-specific primer ---------- */
  var ARMS = {
    fwd: { label: 'Forward primer ends on the mutant base', base: 'T', wtPair: 'T opposite C', cls: 'a mismatch involving T, which had minimal effect on yield in the 1990 HIV-1 model', wt: 3, wtX: 3 },
    rev: { label: 'Reverse primer ends on the mutant base', base: 'A', wtPair: 'A opposite G', cls: 'an A:G mismatch, which reduced yield about 100-fold in the 1990 HIV-1 model', wt: 1, wtX: 0 }
  };
  var LVL = { 0: 'none', 1: 'faint', 3: 'strong', 4: 'strong' };
  function gelSvg(wt, mut) {
    var lanes = [['No template', 0, 0], ['Wild type', wt, 3], ['Mutant', mut, 3]], op = { 0: 0, 1: 0.2, 3: 0.7, 4: 1 }, g = '';
    lanes.forEach(function (l, i) {
      var x = 60 + i * 100;
      g += '<rect class="well" x="' + x + '" y="14" width="56" height="10" rx="2"/>';
      if (l[1]) g += '<rect class="band" x="' + x + '" y="70" width="56" height="9" rx="2" opacity="' + op[l[1]] + '"/>';
      if (l[2]) g += '<rect class="band" x="' + x + '" y="130" width="56" height="9" rx="2" opacity="' + op[l[2]] + '"/>';
      g += '<text x="' + (x + 28) + '" y="176" text-anchor="middle">' + l[0] + '</text>';
    });
    g += '<text x="476" y="78" text-anchor="end">allele-specific product</text><text x="476" y="138" text-anchor="end">control product</text>';
    return '<svg class="m3-gel" viewBox="0 0 480 190" role="img" aria-label="Synthetic gel with three lanes: no template, wild type and mutant. Allele-specific band strength: wild type ' + LVL[wt] + ', mutant strong, no template none.">' + g + '</svg>';
  }
  function exArms(el) {
    var st = { strand: null, extra: false };
    var ctx = TEMPLATE.slice(SITE - 7, SITE - 1) + '[G]' + TEMPLATE.slice(SITE, SITE + 6);
    el.innerHTML =
      '<p class="m3-scn"><strong>Exercise 2: make the reaction discriminate.</strong> You want to detect an invented G to T change at base ' + SITE + ' of the exercise 1 sequence while the wild-type DNA stays negative. Wild type reads ' + esc(ctx) + ' (top strand). The mutant primer’s 3′ base must match the mutant base. Which primer should carry it?</p>' +
      '<div class="m3-btns"><span class="seg" role="group" aria-label="Primer choice" id="m3-pick"></span></div>' +
      '<label class="m3-note" style="display:flex;gap:8px;align-items:center;margin:10px 0 0"><input type="checkbox" id="m3-extra" style="width:20px;height:20px;accent-color:var(--accent)"> Add a second deliberate mismatch three bases from the 3′ end (on the same primer)</label>' +
      '<div id="m3-gel-out" aria-live="polite"></div>';
    var pick = el.querySelector('#m3-pick');
    pick.innerHTML = ['fwd', 'rev'].map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="false">' + ARMS[k].label + '</button>'; }).join('');
    function paint() {
      var out = el.querySelector('#m3-gel-out');
      Array.prototype.forEach.call(pick.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-k') === st.strand)); });
      if (!st.strand) { out.innerHTML = '<p class="m3-why">Choose a primer. The gel will show what the wild-type lane does.</p>'; return; }
      var a = ARMS[st.strand], wt = st.extra ? a.wtX : a.wt, good = wt <= 1, txt;
      txt = '<p><strong>Mismatch on wild-type template: ' + a.wtPair + '</strong>, ' + a.cls + '. ';
      if (st.strand === 'fwd') {
        txt += st.extra ? 'The extra mismatch did not rescue it. In the same study, a mismatched T at the 3′ end still allowed significant amplification when coupled with an adjacent mismatch. Here the second mismatch is three bases in, not adjacent, so applying that finding is an inference, not a result measured for this assay. The wild-type lane stays positive, so this design would give false positives.'
          : 'The wild-type lane gives a strong band, which would read as a false positive. The reaction does not discriminate.';
      } else {
        txt += st.extra ? 'With the second mismatch, wild type now carries a double mismatch near the 3′ end, which generally reduced yield sharply in that study, while mutant DNA carries only a single internal mismatch, which had no significant effect in that study (applying this to a mismatch three bases in is an extrapolation). The wild-type lane is clean. This reasoning is an inference from those findings, not a result measured for this synthetic assay.'
          : 'The wild-type lane is faint, not absent. This is reasoning, not a sourced finding: a poorly extended mismatch can still leak at high cycle numbers or high input. A 100-fold yield drop is only about 6 to 7 cycles of delay (arithmetic, assuming doubling each cycle), which may not separate a 1% mutant from wild type at high input. The mutant lane is strong. This is a usable start. Validation would set the cutoff.';
      }
      txt += '</p>';
      out.innerHTML = gelSvg(wt, 4) +
        '<p class="m3-note">Synthetic gel. Band strengths are drawn from the qualitative findings in the 1990 HIV-1 model, not measured in this assay. Lane readings: no template, none; wild type, ' + LVL[wt] + ' allele-specific band; mutant, strong. The control product is present in both DNA lanes, which shows the reaction worked.</p>' +
        '<div class="m3-why"><strong>' + (good ? '✓ Discriminates.' : '▲ Does not discriminate.') + '</strong> ' + txt +
        '<p>Even a good design has a sensitivity limit. One published ARMS assay for a JAK2 mutation on mRNA reported a detection limit of about 1%, so a negative result excludes only what the assay can see.</p></div>';
    }
    pick.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; st.strand = b.getAttribute('data-k'); paint(); });
    el.querySelector('#m3-extra').addEventListener('change', function (e) { st.extra = e.target.checked; paint(); });
    paint();
  }

  /* ---------- exercise 3: read the controls ---------- */
  var PLATES = [
    { title: 'Plate A', brief: 'Four patient samples, a positive control and three no-template controls (NTC). The detection chemistry is a DNA-binding dye with a melt step.',
      wells: [['Patient 1', 'sample', '24.1', 'target'], ['Patient 2', 'sample', '27.8', 'target'], ['Patient 3', 'sample', '31.2', 'target'], ['Patient 4', 'sample', '33.0', 'target'], ['Positive', 'control', '22.0', 'target'], ['NTC 1', 'no template', '29.9', 'same as target'], ['NTC 2', 'no template', '30.1', 'same as target'], ['NTC 3', 'no template', '30.0', 'same as target']],
      opts: ['Subtract the NTC signal from the patient wells and report the Patient 4 value as a low positive.', 'Hold the run. Suspect a shared reagent, replace the working aliquots of master mix, primers and water from unopened stocks, and repeat with fresh NTCs.', 'Repeat only the three NTC wells to see whether they stay positive.', 'The signal is late, so it is primer dimer. Accept the run.'], correct: 1,
      why: ['Not this. Subtracting a contaminant signal assumes it is the same in every well and hides the problem. A positive NTC means the run should not be trusted.', 'Right. Identical signal in every NTC, with a melt like the target, points at something every well shares. Replace the shared aliquots, repeat, and hold the results.', 'Not this. Repeating the NTCs alone shows whether the signal persists but leaves the contaminated reagent in use and the patient results unresolved.', 'Not this. The melt matches the target product and the Cq is close to the late patient samples, which does not fit a primer-dimer signal.'] },
    { title: 'Plate B', brief: 'The same assay on another day. Three NTC wells, one of which looks different.',
      wells: [['Patient 1', 'sample', '25.0', 'target'], ['Patient 2', 'sample', '28.3', 'target'], ['Patient 3', 'sample', '30.9', 'target'], ['Positive', 'control', '22.1', 'target'], ['NTC 1', 'no template', 'not detected', 'none'], ['NTC 2', 'no template', '34.8', 'same as target'], ['NTC 3', 'no template', 'not detected', 'none']],
      opts: ['One of three NTCs is an outlier. Ignore it and report.', 'This looks like sporadic contamination of a single well rather than a bad reagent. Hold the run, repeat it entirely, clean the work area, review technique, and escalate if it recurs.', 'Discard every reagent and reorder from the supplier now.', 'Repeat only the NTC 2 well and report if it is negative.'], correct: 1,
      why: ['Not this. A target-like signal in any NTC means something other than the sample was amplified, and it can sit in neighboring sample wells too.', 'Right. A single irregular well with a target-like product suggests splash, aerosol or pipetting contamination. Repeat the whole run, and look for a common source if it recurs.', 'Not the first step. The pattern does not point at a shared reagent, since the other two NTCs are clean. It becomes reasonable if the problem recurs across runs.', 'Not this. A repeat of one well cannot clear the patient wells that sat beside it in the same run.'] },
    { title: 'Plate C', brief: 'A third day, same dye chemistry. All three NTCs show a very late signal and the melt step shows a lower peak than the target.',
      wells: [['Patient 1', 'sample', '24.6', 'target'], ['Patient 2', 'sample', '29.4', 'target'], ['Positive', 'control', '22.3', 'target'], ['NTC 1', 'no template', '37.5', 'lower than target'], ['NTC 2', 'no template', '38.2', 'lower than target'], ['NTC 3', 'no template', '38.6', 'lower than target']],
      opts: ['Reagent contamination with target. Discard everything and repeat.', 'More likely a primer-dimer type signal. Check the laboratory’s NTC acceptance rule, confirm the product identity, and consider less primer, a hot-start polymerase or a new primer pair.', 'Add more cycles so the NTC signal is separated from the patient signal.', 'Amplicon carryover, because every late signal is carryover.'], correct: 1,
      why: ['Not the best first call. A different melt peak argues against the target being amplified, so contamination with target is less likely than a primer artefact. Confirm identity before deciding.', 'Right, with caution. A late signal in every NTC with a different melt peak fits primer dimers. It is still a reasoning aid: confirm identity, and follow the validated acceptance rule for the assay.', 'Not this. More cycles give primer artefacts more time to appear, not less.', 'Not this. Carryover would normally give a product like the target, not a different melt peak, and lateness alone does not identify the source.'] }
  ];
  function exPlate(el) {
    var cur = 0, ans = [null, null, null];
    el.innerHTML = '<p class="m3-scn"><strong>Exercise 3: read the controls.</strong> All values are invented. Choose the best first response for each plate. Remember that the reading of NTC patterns here is a reasoning aid, and the laboratory’s validated acceptance criteria decide.</p>' +
      '<div class="m3-btns"><span class="seg" role="group" aria-label="Plate" id="m3-plates"></span></div><div id="m3-plate"></div>';
    var tabs = el.querySelector('#m3-plates');
    tabs.innerHTML = PLATES.map(function (p, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(p.title) + '</button>'; }).join('');
    function paint() {
      var p = PLATES[cur], a = ans[cur];
      Array.prototype.forEach.call(tabs.children, function (b, i) { b.setAttribute('aria-pressed', String(i === cur)); });
      el.querySelector('#m3-plate').innerHTML = '<p class="m3-scn">' + esc(p.brief) + '</p>' +
        '<table class="mstab"><thead><tr><th>Well</th><th>Type</th><th>Cq</th><th>Melt peak</th></tr></thead><tbody>' +
        p.wells.map(function (w) { return '<tr><td>' + esc(w[0]) + '</td><td>' + esc(w[1]) + '</td><td>' + esc(w[2]) + '</td><td>' + esc(w[3]) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<div class="m3-opts" role="radiogroup" aria-label="Best first response">' + p.opts.map(function (o, i) {
          var cls = a === null ? '' : (i === p.correct ? 'right' : (i === a ? 'wrong' : ''));
          return '<button type="button" role="radio" aria-checked="' + (a === i) + '" data-o="' + i + '" class="' + cls + '"' + (a !== null ? ' disabled' : '') + '>' + esc(o) + '</button>';
        }).join('') + '</div>' +
        (a === null ? '' : '<div class="m3-why" aria-live="polite"><strong>' + (a === p.correct ? '✓ ' : '▲ ') + '</strong>' + esc(p.why[a]) + (a !== p.correct ? ' <button type="button" class="btn ghost" id="m3-retry">Try again</button>' : '') + '</div>');
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; cur = +b.getAttribute('data-i'); paint(); });
    el.querySelector('#m3-plate').addEventListener('click', function (e) {
      var o = e.target.closest('[data-o]'), r = e.target.closest('#m3-retry');
      if (r) { ans[cur] = null; paint(); return; }
      if (o && !o.disabled) { ans[cur] = +o.getAttribute('data-o'); paint(); }
    });
    paint();
  }

  /* ---------- bench shell ---------- */
  function bench(host) {
    var EX = [['1 Design a pair', exDesign], ['2 Allele-specific primer', exArms], ['3 Read the controls', exPlate]], cur = 0;
    host.innerHTML = '<div class="m3-bench"><div class="m3-tabs"><span class="seg" role="group" aria-label="Exercises" id="m3-ex"></span></div><div id="m3-body"></div></div>';
    var seg = host.querySelector('#m3-ex'), body = host.querySelector('#m3-body');
    seg.innerHTML = EX.map(function (x, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + x[0] + '</button>'; }).join('');
    function show(i) {
      cur = i;
      Array.prototype.forEach.call(seg.children, function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
      body.innerHTML = ''; var d = document.createElement('div'); body.appendChild(d); EX[i][1](d);
    }
    seg.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) show(+b.getAttribute('data-i')); });
    show(0);
  }

  window.LESSON_WIDGETS = window.LESSON_WIDGETS || {};
  window.LESSON_WIDGETS.bench = bench;
})();
