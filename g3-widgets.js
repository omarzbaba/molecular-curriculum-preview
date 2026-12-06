/* G3 widgets: synthetic CNV classification scorer. Five invented copy-number variants; the learner picks the points for each
   evidence card (ACMG/ClinGen constitutional CNV scoring metric, 2020), sees the running total and class, then checks against a key.
   Everything here is invented: fictional regions (SR-1 to SR-5), genes, coordinates and counts. No patient data.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix g3-.
   Scores are held as whole hundredths (cents) so that thresholds such as 0.99 and 0.90 compare exactly. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  /* ---------- pure logic (exposed as window.G3_TEST) ---------- */
  function toCents(x) { return Math.round(Number(x) * 100); }
  function fmt(c) { var s = (c / 100).toFixed(2); return c > 0 ? '+' + s : s; }

  /* class by total, from the published ranges: P >= 0.99; LP 0.90 to 0.98; VUS -0.89 to 0.89; LB -0.90 to -0.98; B <= -0.99 */
  function classifyCents(c) {
    if (c >= 99) return 'Pathogenic';
    if (c >= 90) return 'Likely pathogenic';
    if (c >= -89) return 'Uncertain significance';
    if (c >= -98) return 'Likely benign';
    return 'Benign';
  }
  function classify(points) { return classifyCents(toCents(points)); }

  /* groups limit the sum of related cards; most caps follow the published maxima, but cases (4A-4C plus 5A together) and region netting are this lesson's simplifications */
  var GROUPS = {
    content: { min: -60, max: 0 },
    region: { min: -100, max: 100 },
    genes: { min: 0, max: 90 },
    cases: { min: 0, max: 90 },
    common: { min: -100, max: 0 },
    inherit: { min: -45, max: 45 }
  };

  function selectedCents(item, sel) {
    var v = sel[item.id];
    return v === undefined || v === null || v === '' ? 0 : toCents(v);
  }
  /* total with group caps; returns { total (cents), capped (array of group names that were clipped) } */
  function total(items, sel) {
    var sums = {}, capped = [], t = 0;
    items.forEach(function (it) { sums[it.grp] = (sums[it.grp] || 0) + selectedCents(it, sel); });
    Object.keys(sums).forEach(function (g) {
      var lim = GROUPS[g], v = Math.max(lim.min, Math.min(lim.max, sums[g]));
      if (v !== sums[g]) capped.push(g);
      t += v;
    });
    return { total: t, capped: capped };
  }

  /* ---------- cases (all invented) ---------- */
  var CASES = [
    {
      title: 'Case 1', kind: 'Loss', region: 'SR-1 (fictional), chrS:1,000,000-2,400,000, 1.4 Mb', skipS4: true,
      brief: [
        'Copy number loss, 12 protein-coding genes. The loss completely contains SR-1, an invented region that is an established haploinsufficient region: its critical interval is fully inside the loss.',
        'The patient has a phenotype consistent with SR-1 loss. Parents were tested and the loss is de novo.',
        'No other evidence is needed to start: the lab takes Section 2 first, and Section 4 is skipped when a CNV overlaps an established haploinsufficient region.'
      ],
      items: [
        { id: 'c1', code: '1A', grp: 'content', label: 'Contains protein-coding elements', text: 'The interval holds 12 protein-coding genes.', opts: [0, -0.60], key: 0, why: '1A scores 0 and you continue. 1B (-0.60) is only for a loss with no protein-coding or known functionally important elements.' },
        { id: 'c2', code: '2A', grp: 'region', label: 'Complete overlap of an established haploinsufficient region', text: 'The SR-1 critical interval is fully contained in the loss.', opts: [0, 0.45, 1.00], key: 1.00, why: 'Complete overlap of an established haploinsufficient gene or region is scored +1.00.' },
        { id: 'c3', code: '3A', grp: 'genes', label: 'Gene number', text: '12 protein-coding genes (loss metric: 0 to 24 genes scores 0; 25 to 34 scores 0.45; 35 or more scores 0.90).', opts: [0, 0.45, 0.90], key: 0, why: '12 genes is in the 0 to 24 band for a loss, so 0 points.' },
        { id: 'c4', code: '4A', s4: true, grp: 'cases', label: 'Literature probands, confirmed de novo', text: 'Several published patients have overlapping losses with the same specific phenotype.', opts: [0, 0.45, 0.90], key: 0, why: 'Section 4 is skipped when the CNV overlaps an established haploinsufficient region, so published case evidence is not added on top of 2A.' }
      ],
      explain: 'Total +1.00, which meets the 0.99 threshold: Pathogenic. 2A alone carries the score; the other items add nothing.'
    },
    {
      title: 'Case 2', kind: 'Loss', region: 'Gene-free interval, chrS:5,200,000-5,900,000, 0.7 Mb',
      brief: [
        'Copy number loss of 700 kb that exceeds the laboratory\'s size threshold for reporting. The interval holds no protein-coding genes and no known functionally important elements (invented).',
        'The loss is inherited from a parent who is apparently unaffected. The patient has a non-specific phenotype and there is no family history.',
        'The loss is seen in 2 of 20,000 invented controls (0.01%).'
      ],
      items: [
        { id: 'a', code: '1B', grp: 'content', label: 'No protein-coding or functionally important elements', text: 'Nothing in the interval is protein-coding or known to be functionally important.', opts: [0, -0.60], key: -0.60, why: '1B scores -0.60 for a loss with no protein-coding or known functionally important elements.' },
        { id: 'b', code: '5C', grp: 'inherit', label: 'Inherited from an apparently unaffected parent, non-specific phenotype', text: 'No family history; the phenotype is non-specific.', opts: [0, -0.15, -0.30], key: -0.15, why: '5C suggests -0.15 (range 0 to -0.30) for an inherited CNV in a patient with a non-specific phenotype and no family history.' },
        { id: 'c', code: '4O', grp: 'common', label: 'Overlap with common population variation', text: 'Seen in 0.01% of controls.', opts: [0, -1.00], key: 0, why: 'The source calls a CNV a common polymorphism when it is documented in more than 1% of the population. 0.01% is far below that, so 4O does not apply.' }
      ],
      explain: 'Total -0.75: Uncertain significance. A VUS runs from -0.89 to +0.89, so a gene-free, inherited loss is not benign by points alone. Wrongly applying 4O (-1.00) would give -1.75 and a false Benign.'
    },
    {
      title: 'Case 3', kind: 'Gain', region: 'Gain with 38 genes, chrS:8,000,000-11,100,000, 3.1 Mb',
      brief: [
        'Copy number gain with 38 protein-coding genes. No established triplosensitive gene or region lies in the interval, and no established benign gain overlaps it.',
        'No published or database report links any gene in the interval to a phenotype caused by gain (Section 4 is skipped).',
        'Parental samples are not available, so inheritance is unknown. The patient has a non-specific phenotype.'
      ],
      items: [
        { id: 'a', code: '1A', grp: 'content', label: 'Contains protein-coding elements', text: '38 protein-coding genes.', opts: [0, -0.60], key: 0, why: '1A scores 0 and you continue.' },
        { id: 'b', code: '3', grp: 'genes', label: 'Gene number (gain metric)', text: '38 genes. Gain metric: 0 to 34 scores 0; 35 to 49 scores 0.45; 50 or more scores 0.90.', opts: [0, 0.45, 0.90], key: 0.45, why: 'For a gain, 35 to 49 genes scores 0.45. The loss metric starts at 25 genes, so do not use the loss bands for a gain: if the same 38 genes were lost, the loss metric would give 0.90.' },
        { id: 'c', code: '5G', grp: 'inherit', label: 'Inheritance unknown, non-specific phenotype consistent with similar cases', text: 'Inheritance unavailable. The phenotype is non-specific.', opts: [0, 0.10, 0.15], key: 0, why: '5G requires that the phenotype is consistent with what has been described in similar cases. Here no case has been described, so only 5F applies (0 points).' }
      ],
      explain: 'Total +0.45: Uncertain significance, and well short of 0.90. A large gain of unknown significance stays a VUS until evidence is found; the laboratory may suggest parental testing, which could change the inheritance score.'
    },
    {
      title: 'Case 4', kind: 'Gain', region: 'Gain of 3 genes, chrS:14,000,000-14,350,000, 350 kb',
      brief: [
        'Copy number gain of 350 kb containing 3 protein-coding genes.',
        'It is identical in gene content to an established benign copy number gain (invented, curated as benign by the laboratory\'s sources).',
        'Both 2C and 2D describe overlap with an established benign gain: 2C is identical gene content; 2D is a smaller CNV.'
      ],
      items: [
        { id: 'a', code: '2C', grp: 'region', label: 'Identical in gene content to an established benign gain', text: 'Same gene content as the established benign gain.', opts: [0, -1.00], key: -1.00, why: '2C scores -1.00 when the gain is identical in gene content to an established benign gain.' },
        { id: 'b', code: '2D', grp: 'region', label: 'Smaller than the established benign gain', text: 'The gain is not smaller than the benign gain.', opts: [0, -1.00], key: 0, why: '2D needs a gain smaller than the benign gain. This one is identical, not smaller, so only 2C describes it. The categories are alternatives, not additions.' },
        { id: 'c', code: '3A', grp: 'genes', label: 'Gene number', text: '3 protein-coding genes (gain metric: 0 to 34 genes scores 0).', opts: [0, 0.45], key: 0, why: '3 genes scores 0.' }
      ],
      explain: 'Total -1.00: Benign (the line is -0.99 or lower). Counting 2C and 2D together gives -2.00 on paper; the overlap evidence type has a maximum of -1.00, so the lab caps the group. The cap hides the mistake, so read the flags.'
    },
    {
      title: 'Case 5', kind: 'Loss', region: 'Loss with 28 genes, chrS:20,000,000-21,900,000, 1.9 Mb',
      brief: [
        'Copy number loss with 28 protein-coding genes. It overlaps part of SR-5, an established haploinsufficient region, but does not contain the known critical region (2B: 0, continue evaluation).',
        'Two published patients have overlapping losses of similar gene content, both confirmed de novo, with a phenotype that is consistent with the region but not highly specific (invented).',
        'The patient\'s loss is de novo (parents tested); the phenotype is consistent but not highly specific. The patient is scored once, through 5A, which uses the Section 4 category (here 4C). The lab does not also add the patient as a third literature case. That handling is this lesson\'s convention.'
      ],
      items: [
        { id: 'a', code: '2B', grp: 'region', label: 'Partial overlap, critical region not contained', text: 'The loss does not include the critical region of SR-5.', opts: [0, 0.45, 1.00], key: 0, why: '2B scores 0 and you continue. 2A needs the whole critical region to be inside the loss.' },
        { id: 'b', code: '3B', grp: 'genes', label: 'Gene number (loss metric)', text: '28 genes. Loss metric: 0 to 24 scores 0; 25 to 34 scores 0.45; 35 or more scores 0.90.', opts: [0, 0.45, 0.90], key: 0.45, why: '28 genes falls in the 25 to 34 band for a loss, so 0.45.' },
        { id: 'c', code: '4C x2', grp: 'cases', label: 'Literature probands, confirmed de novo, consistent but not specific', text: 'Two published cases, each confirmed de novo, phenotype consistent but not highly specific.', opts: [0, 0.15, 0.30, 0.45, 0.90], key: 0.30, why: '4C is 0.15 per confirmed de novo case (assumed de novo is 0.10). Two cases give 0.30. 4A or 4B values are for more specific phenotypes.' },
        { id: 'd', code: '5A (4C)', grp: 'cases', label: 'This patient: de novo', text: 'Patient\'s loss is de novo; phenotype is consistent but not highly specific.', opts: [0, 0.15, 0.30, 0.45], key: 0.15, why: '5A uses the Section 4 category that fits the patient, here 4C, confirmed de novo: 0.15.' }
      ],
      explain: 'Total 0.45 + 0.30 + 0.15 = +0.90: Likely pathogenic. The line is exactly 0.90, so a single missed 0.15 would drop it to Uncertain significance, and one extra 0.10 would still leave it short of 0.99. This lesson did not read the published supplement that explains each category, so treat this case as practice with the tables, not as a laboratory procedure.'
    }
  ];

  function keySel(c) { var s = {}; c.items.forEach(function (it) { s[it.id] = it.key; }); return s; }
  function keyTotal(c) { return total(c.items, keySel(c)); }
  function evaluate(c, sel) {
    var t = total(c.items, sel);
    return { total: t.total, cls: classifyCents(t.total), capped: t.capped };
  }
  function flags(c, sel) {
    var f = [];
    c.items.forEach(function (it) {
      var v = selectedCents(it, sel), k = toCents(it.key || 0);
      if (v !== 0 && k === 0) f.push(it.code + ': ' + (c.skipS4 && it.s4 ? 'Section 4 is skipped in this case. ' : '') + it.why);
    });
    var t = total(c.items, sel);
    t.capped.forEach(function (g) { f.push('The "' + g + '" evidence reached its published maximum, so the lab capped it. A capped total can hide a double count.'); });
    return f;
  }
  function diffs(c, sel) {
    var out = [];
    c.items.forEach(function (it) {
      var v = selectedCents(it, sel), k = toCents(it.key || 0);
      if (v !== k) out.push({ code: it.code, mine: v, key: k, why: it.why });
    });
    return out;
  }

  /* ---------- widget ---------- */
  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.g3-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.g3-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.g3-tabs button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.g3-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.g3-tabs button.done::after{content:" \\2713"}' +
    '.g3-gene{margin:0;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}' +
    '.g3-var{font:600 15px var(--font-mono,monospace);margin:4px 0 8px;word-break:break-word}' +
    '.g3-brief{margin:0 0 12px;padding-left:20px;font-size:15px}.g3-brief li{margin:3px 0}' +
    '.g3-card{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:8px 0;background:var(--bg)}' +
    '.g3-card b.g3-code{font:600 14px var(--font-mono,monospace)}' +
    '.g3-card p{margin:4px 0 8px;font-size:15px}' +
    '.g3-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.g3-seg button{min-height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:14px var(--font-body);cursor:pointer}' +
    '.g3-seg button[aria-pressed=true]{border-width:2px;border-color:var(--text);font-weight:600}' +
    '.g3-seg button:focus-visible,.g3-tabs button:focus-visible,.g3-act button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.g3-res{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin:14px 0}' +
    '.g3-res div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px}' +
    '.g3-res span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.g3-res b{display:block;font:600 20px var(--font-display);margin-top:2px}' +
    '.g3-res small{display:block;color:var(--muted);font-size:13px;margin-top:2px}' +
    '.g3-bar{position:relative;height:12px;border-radius:6px;background:var(--surface-2);border:1px solid var(--line);margin:6px 0 2px;overflow:hidden}' +
    '.g3-bar i{position:absolute;top:0;bottom:0;width:3px;background:var(--text)}' +
    '.g3-act{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.g3-act button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line-strong);background:transparent;color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.g3-act button.g3-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}' +
    '.g3-key{border-left:3px solid var(--line-strong);padding:8px 14px;margin:12px 0 0;background:var(--surface-2);border-radius:0 var(--radius-sm) var(--radius-sm) 0;font-size:15px}' +
    '.g3-key h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}' +
    '.g3-key ul{margin:6px 0;padding-left:20px}.g3-key li{margin:3px 0}' +
    '.g3-ok{color:var(--good);font-weight:600}.g3-bad{color:var(--warn);font-weight:600}' +
    '.g3-note{font-size:13px;color:var(--muted);margin:8px 0 0}';
  document.head.appendChild(style);

  function lab(host) {
    var cur = 0, state = CASES.map(function () { return {}; }), checked = CASES.map(function () { return false; });
    host.innerHTML = '<div class="g3-lab" id="g3-root"></div>';
    var root = host.querySelector('#g3-root');

    function render() {
      var c = CASES[cur], st = state[cur], ev = evaluate(c, st);
      var h = '<div class="g3-tabs" role="group" aria-label="Cases">' + CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '" class="' + (checked[i] ? 'done' : '') + '">' + esc(x.title) + '</button>';
      }).join('') + '</div>';
      h += '<p class="g3-gene">' + esc(c.title) + ' of ' + CASES.length + ' · copy number ' + esc(c.kind.toLowerCase()) + ' · use the ' + esc(c.kind.toLowerCase()) + ' metric</p><p class="g3-var">' + esc(c.region) + '</p>';
      h += '<ul class="g3-brief">' + c.brief.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
      c.items.forEach(function (it) {
        var sel = st[it.id];
        h += '<div class="g3-card"><b class="g3-code">' + esc(it.code) + '</b> · ' + esc(it.label) + '<p>' + esc(it.text) + '</p><div class="g3-seg" role="group" aria-label="' + esc(it.code + ': ' + it.label) + '">' +
          it.opts.map(function (o) {
            var on = (sel === undefined && o === 0) || sel === o;
            return '<button type="button" data-item="' + it.id + '" data-v="' + o + '" aria-pressed="' + on + '"' + (checked[cur] ? ' disabled' : '') + '>' + (o === 0 ? '0 (not used)' : fmt(toCents(o))) + '</button>';
          }).join('') + '</div></div>';
      });
      var pos = Math.max(0, Math.min(100, (ev.total + 150) / 3));
      h += '<div class="g3-res" aria-live="polite"><div><span>Total points</span><b>' + fmt(ev.total) + '</b><small>' + esc(ev.cls) + '</small>' +
        '<div class="g3-bar" aria-hidden="true"><i style="left:' + pos + '%"></i></div><small>scale -1.50 to +1.50; P at 0.99 or more</small></div></div>';
      h += '<div class="g3-act"><button type="button" class="g3-go" data-act="check"' + (checked[cur] ? ' disabled' : '') + '>Check against the key</button><button type="button" data-act="reset">Reset this case</button>' +
        (cur < CASES.length - 1 ? '<button type="button" data-act="next">Next case →</button>' : '') + '</div><div id="g3-fb" aria-live="polite"></div>';
      root.innerHTML = h;
      if (checked[cur]) feedback();
    }

    function feedback() {
      var c = CASES[cur], st = state[cur], ev = evaluate(c, st), kt = keyTotal(c), kc = classifyCents(kt.total);
      var d = diffs(c, st), fl = flags(c, st), same = ev.cls === kc;
      var h = '<div class="g3-key"><h4>Key</h4><p>Intended total: ' + fmt(kt.total) + ', <b>' + esc(kc) + '</b>.</p>' +
        '<p>Your class: <b class="' + (same ? 'g3-ok' : 'g3-bad') + '">' + esc(ev.cls) + '</b> (' + (same ? 'matches the key' : 'does not match the key') + ').</p>' +
        (d.length ? '<p>Where you differ from the key:</p><ul>' + d.map(function (x) { return '<li><b>' + esc(x.code) + '</b>: you chose ' + fmt(x.mine) + '; the key has ' + fmt(x.key) + '. ' + esc(x.why) + '</li>'; }).join('') + '</ul>' : '<p class="g3-ok">Your evidence set matches the key.</p>') +
        (fl.length ? '<p class="g3-bad">Misapplied or capped evidence in your set:</p><ul>' + fl.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p class="g3-ok">Nothing misapplied.</p>') +
        '<p>' + esc(c.explain) + '</p><p class="g3-note">The point values come from the rule card in the lesson text. The key is one defensible answer under that card, not a laboratory rule; real scoring needs the published supplement, the full evidence and a qualified reviewer.</p></div>';
      root.querySelector('#g3-fb').innerHTML = h;
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.hasAttribute('data-case')) { cur = +b.getAttribute('data-case'); render(); return; }
      if (b.hasAttribute('data-item')) {
        var id = b.getAttribute('data-item'), v = parseFloat(b.getAttribute('data-v'));
        if (v === 0) delete state[cur][id]; else state[cur][id] = v;
        render(); var again = root.querySelector('[data-item="' + id + '"][aria-pressed="true"]'); if (again) again.focus(); return;
      }
      var act = b.getAttribute('data-act');
      if (act === 'check') { checked[cur] = true; render(); var fb = root.querySelector('#g3-fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest' }); }
      else if (act === 'reset') { state[cur] = {}; checked[cur] = false; render(); }
      else if (act === 'next') { cur = Math.min(CASES.length - 1, cur + 1); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = { g3lab: function (host) { lab(host); } };
  window.G3_TEST = { toCents: toCents, classifyCents: classifyCents, classify: classify, total: total, evaluate: evaluate, keyTotal: keyTotal, flags: flags, diffs: diffs, CASES: CASES, GROUPS: GROUPS };
})();
