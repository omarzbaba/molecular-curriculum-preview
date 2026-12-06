/* D3 widgets: a synthetic read-pileup viewer with real-or-artifact rounds.
   Every read is generated here from simple rules and a fixed seed. No patient data, no real gene. */
(function () {
  var W = 40, V = 20, L = 26, DEPTH = 34, COLW = 14, ROWH = 9, LEFT = 8, TOP = 44;
  var COLORS = { A: '#2b8a3e', C: '#1971c2', G: '#e8590c', T: '#c92a2a' };
  var LOW_MAPQ = 10; // a choice made in this viewer: reads below this are drawn hollow
  var BASES = ['A', 'C', 'G', 'T'];

  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; }

  function makeRef(base, overrides) {
    var seed = 'TGCATCAGGTCACTGATCCAGTACGGATCTAGCATGCAGT', arr = seed.slice(0, W).split('');
    arr[V] = base;
    Object.keys(overrides || {}).forEach(function (k) { arr[+k] = overrides[k]; });
    return arr.join('');
  }

  var ROUNDS = {
    real: {
      title: 'Locus 1', brief: 'Short-read data, one sample, one position called as A>G.',
      ref: makeRef('A'), alt: 'G', vaf: 0.5, altStrand: 'both', altMapq: 'high', seed: 11, verdict: 'real',
      explain: 'Likely real. The changed base sits in about half the reads, on both strands, with good mapping quality, and there are no matching mismatches nearby. Nothing here argues against it. The absence of warning signs is still not proof, so a reviewer follows the laboratory\'s validated criteria (Robinson 2017; Roy 2018).'
    },
    strand: {
      title: 'Locus 2', brief: 'Short-read data, one sample, one position called as G>T.',
      ref: makeRef('G'), alt: 'T', vaf: 0.45, altStrand: 'fwd', altMapq: 'high', seed: 23, verdict: 'unclear',
      explain: 'Suspicious, but not settled by this view. Every read with the change is on the forward strand, while the reference base is on both strands. Strand bias here is shown in a simplified form (alternate allele on one strand only). Extreme strand bias has been linked to a high false-positive rate for SNPs (Guo 2012), although the chip-concordance check in that study did not show lower consistency. It is a reason to look further, not an automatic rejection: the evidence is mixed, and the laboratory\'s validated criteria decide.'
    },
    ffpe: {
      title: 'Locus 3', brief: 'Formalin-fixed paraffin-embedded sample, no uracil-DNA glycosylase treatment. One position called as C>T at a low fraction.',
      ref: makeRef('C'), alt: 'T', depth: 60, vaf: 0.08, altStrand: 'both', altMapq: 'high', seed: 37, verdict: 'unclear',
      explain: 'Cannot tell from this view. A low-level C>T on both strands with good mapping quality fits a real low-level variant, and it also fits cytosine deamination in FFPE DNA. Such artifacts are hard to tell from true mutations (Do 2015). The next step is confirmation by an orthogonal method, and the fixation history and any uracil-DNA glycosylase treatment matter (Do 2012).'
    },
    oxid: {
      title: 'Locus 4', brief: 'Hybrid-capture data. One position called as G>T at a low fraction. The matched normal, prepared with the same shearing protocol, shows the same change at a similar low level, and in this simplified case the same pattern recurs at many other sites in the run.',
      ref: makeRef('G'), alt: 'T', depth: 120, vaf: 0.07, altStrand: 'both', altMapq: 'high', seed: 41, verdict: 'artifact',
      explain: 'Likely artifact. The change is low-level and appears in the matched normal prepared the same way. Low-fraction C>A/G>T artifacts from oxidized guanine made during DNA shearing appeared in both tumor and normal samples, which pointed to a non-biological cause (Costello 2013). The case is built so that the pattern recurs across many sites; at one site alone the call would be much less certain. Their signature is a read-orientation pattern (read 1 versus read 2 of a pair) that is judged across many calls, so it will not show in a strand-coloured view or at a single site. A shared germline variant would usually be near 50% or 100%, but mosaicism and contamination are exceptions, so a shared low-level change is a clue, not proof.'
    },
    homo: {
      title: 'Locus 5', brief: 'Semiconductor-type data (synthetic). A one-base deletion is called inside a run of nine identical bases at a low fraction.',
      ref: makeRef('A', { 16: 'A', 17: 'A', 18: 'A', 19: 'A', 21: 'A', 22: 'A', 23: 'A' }), alt: '-', vaf: 0.1, altStrand: 'both', altMapq: 'high', seed: 53, verdict: 'artifact',
      explain: 'Likely artifact, and confirm before reporting. A one-base indel inside a long run of the same base, on a platform known for homopolymer errors, at a low fraction, which is the usual pattern for false indels in homopolymers (Yeo 2012); real heterozygous indels sit near half. The Ion Torrent PGM and 454 GS Junior made homopolymer-associated indel errors where the MiSeq did not (Loman 2012), and in one PGM study a class of these errors rose with depth, suggesting depth alone cannot remove them (Yeo 2012). A real indel cannot be excluded from the pileup alone.'
    },
    pseudo: {
      title: 'Locus 6', brief: 'Short-read data. One position called as C>T in a gene that has a known pseudogene.',
      ref: makeRef('C', { 16: 'A', 24: 'G' }), alt: 'T', vaf: 0.38, altStrand: 'both', altMapq: 'low', altExtras: [{ pos: 16, base: 'G' }, { pos: 24, base: 'A' }], seed: 67, verdict: 'artifact',
      explain: 'Likely artifact. The reads with the change have mapping quality near zero and share the same extra mismatches at the same neighbouring positions, as expected if they came from a similar sequence elsewhere. Low mapping quality is common for such reads but not guaranteed, so high mapping quality does not exclude a paralog. Short reads from highly homologous regions, including known pseudogenes, cause false-positive and false-negative calls (Mandelker 2016), and mapping quality is the aligner\'s confidence in where a read belongs (Li 2008).'
    }
  };

  function generate(r) {
    var rand = mulberry32(r.seed), reads = [], D = r.depth || DEPTH, nAlt = Math.round(r.vaf * D), i, p;
    for (i = 0; i < D; i++) {
      var isAlt = i < nAlt, strand;
      if (isAlt && r.altStrand === 'fwd') strand = '+';
      else if (isAlt && r.altStrand === 'most') strand = rand() < 0.88 ? '-' : '+';
      else strand = rand() < 0.5 ? '+' : '-';
      var start = V - Math.floor(rand() * L), mapq = isAlt && r.altMapq === 'low' ? Math.floor(rand() * 3) : (rand() < 0.9 ? 60 : 40);
      var cells = {}, end = start + L;
      for (p = Math.max(0, start); p < Math.min(W, end); p++) {
        if (p === V) continue;
        if (rand() < 0.012) { var alts = BASES.filter(function (b) { return b !== r.ref[p]; }); cells[p] = alts[Math.floor(rand() * 3)]; }
      }
      if (isAlt) {
        cells[V] = r.alt;
        (r.altExtras || []).forEach(function (x) { if (x.pos >= start && x.pos < end && rand() < 0.92) cells[x.pos] = x.base; });
      }
      reads.push({ start: start, end: end, strand: strand, mapq: mapq, alt: isAlt, cells: cells });
    }
    reads.sort(function (a, b) { return (b.alt - a.alt) || (a.start - b.start); });
    return reads;
  }

  function stats(r, reads) {
    var alt = reads.filter(function (x) { return x.alt; }), ref = reads.filter(function (x) { return !x.alt; });
    var n = function (a, s) { return a.filter(function (x) { return x.strand === s; }).length; };
    return { depth: reads.length, alt: alt.length, vaf: alt.length / reads.length, altF: n(alt, '+'), altR: n(alt, '-'), refF: n(ref, '+'), refR: n(ref, '-'), mapq: median(alt.map(function (x) { return x.mapq; })) };
  }

  function drawSvg(r, reads, byStrand) {
    var w = LEFT * 2 + W * COLW, h = TOP + reads.length * ROWH + 10, g = '', p;
    var X = function (c) { return LEFT + c * COLW; };
    g += '<rect x="' + X(V) + '" y="' + (TOP - 24) + '" width="' + COLW + '" height="' + (h - TOP + 24) + '" style="fill:var(--accent);opacity:.12"/>';
    for (p = 0; p < W; p += 5) g += '<text x="' + (X(p) + COLW / 2) + '" y="12" text-anchor="middle" style="font:10px var(--font-mono,monospace);fill:var(--muted)">' + (p - V === 0 ? 'site' : (p - V > 0 ? '+' : '') + (p - V)) + '</text>';
    for (p = 0; p < W; p++) g += '<text x="' + (X(p) + COLW / 2) + '" y="34" text-anchor="middle" style="font:600 11px var(--font-mono,monospace);fill:var(--text)">' + r.ref[p] + '</text>';
    reads.forEach(function (rd, i) {
      var x0 = X(Math.max(0, rd.start)), x1 = X(Math.min(W, rd.end)), y = TOP + i * ROWH, hollow = rd.mapq < LOW_MAPQ;
      var fill = byStrand ? (rd.strand === '+' ? 'color-mix(in srgb,var(--accent) 30%,var(--surface))' : 'color-mix(in srgb,#d97706 34%,var(--surface))') : 'var(--surface-2)';
      g += '<rect x="' + x0 + '" y="' + (y + 1) + '" width="' + (x1 - x0) + '" height="' + (ROWH - 2) + '" rx="2" style="fill:' + (hollow ? 'none' : fill) + ';stroke:var(--line-strong);stroke-width:' + (hollow ? 1.2 : 0.5) + (hollow ? ';stroke-dasharray:3 2' : '') + '"><title>' + (rd.strand === '+' ? 'forward' : 'reverse') + ' strand, mapping quality ' + rd.mapq + '</title></rect>';
      Object.keys(rd.cells).forEach(function (k) {
        var b = rd.cells[k], cx = X(+k);
        if (b === '-') g += '<rect x="' + cx + '" y="' + (y + 1) + '" width="' + COLW + '" height="' + (ROWH - 2) + '" style="fill:var(--text)"/><text x="' + (cx + COLW / 2) + '" y="' + (y + 7.6) + '" text-anchor="middle" style="font:700 9px var(--font-mono,monospace);fill:var(--surface)">–</text>';
        else g += '<rect x="' + cx + '" y="' + (y + 1) + '" width="' + COLW + '" height="' + (ROWH - 2) + '" style="fill:' + COLORS[b] + '"/><text x="' + (cx + COLW / 2) + '" y="' + (y + 7.6) + '" text-anchor="middle" style="font:700 9px var(--font-mono,monospace);fill:#fff">' + b + '</text>';
      });
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Synthetic read pileup: ' + reads.length + ' reads stacked over a 40-base reference window, with the site of interest highlighted in the middle. Use the counts switch for the numbers." style="width:100%;height:auto;display:block">' + g + '</svg>';
  }

  function pileup(host, ids) {
    var idx = 0, answers = {}, byStrand = false, showCounts = false;
    host.innerHTML = '<div class="card" style="padding:16px"><div class="cyc-top" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px">' +
      '<button type="button" class="btn ghost" data-sw="strand" aria-pressed="false">Color reads by strand</button>' +
      '<button type="button" class="btn ghost" data-sw="counts" aria-pressed="false">Show the counts</button>' +
      '<span class="meta" style="margin-left:auto">Synthetic data only</span></div>' +
      '<div data-role="head"></div><div data-role="plot" style="margin:10px 0"></div><div data-role="legend" class="meta" style="font-size:13px"></div>' +
      '<div data-role="counts"></div><div data-role="verdict" style="margin-top:14px"></div><div data-role="result" aria-live="polite" style="margin-top:12px"></div>' +
      '<div style="display:flex;justify-content:space-between;gap:10px;margin-top:14px"><button type="button" class="btn ghost" data-nav="-1">← Previous locus</button><button type="button" class="btn" data-nav="1">Next locus →</button></div></div>';
    var $ = function (s) { return host.querySelector(s); };
    var cache = {};
    function round() { var k = ids[idx]; if (!cache[k]) { var r = ROUNDS[k], reads = generate(r); cache[k] = { r: r, reads: reads, st: stats(r, reads) }; } return cache[k]; }
    function render() {
      var c = round(), r = c.r, st = c.st, k = ids[idx];
      $('[data-role=head]').innerHTML = '<p style="margin:0"><strong>Locus ' + (idx + 1) + ' of ' + ids.length + '</strong></p><p style="margin:4px 0 0;font-size:15px">' + esc(r.brief) + ' Reference base <strong>' + esc(r.ref[V]) + '</strong>, called as <strong>' + esc(r.ref[V]) + '&gt;' + (r.alt === '-' ? 'deletion' : esc(r.alt)) + '</strong>.</p>';
      $('[data-role=plot]').innerHTML = drawSvg(r, c.reads, byStrand);
      $('[data-role=legend]').innerHTML = (byStrand ? '<span style="display:inline-block;width:12px;height:10px;border-radius:2px;background:color-mix(in srgb,var(--accent) 30%,var(--surface));border:1px solid var(--line-strong)"></span> forward strand &nbsp; <span style="display:inline-block;width:12px;height:10px;border-radius:2px;background:color-mix(in srgb,#d97706 34%,var(--surface));border:1px solid var(--line-strong)"></span> reverse strand &nbsp; ' : '') +
        'Colored letters differ from the reference · <span style="display:inline-block;width:12px;height:10px;border-radius:2px;border:1.2px dashed var(--line-strong)"></span> hollow read: mapping quality below ' + LOW_MAPQ + ' (a choice in this viewer)';
      $('[data-role=counts]').innerHTML = showCounts ? '<dl class="cyc-read" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));margin-top:12px"><div><dt>Depth</dt><dd>' + st.depth + '</dd></div><div><dt>Changed reads</dt><dd>' + st.alt + ' (' + Math.round(st.vaf * 100) + '%)</dd></div><div><dt>Changed: fwd / rev</dt><dd>' + st.altF + ' / ' + st.altR + '</dd></div><div><dt>Reference: fwd / rev</dt><dd>' + st.refF + ' / ' + st.refR + '</dd></div><div><dt>Median mapping quality, changed reads</dt><dd>' + st.mapq + '</dd></div></dl>' : '';
      var a = answers[k];
      $('[data-role=verdict]').innerHTML = '<div class="seg" role="group" aria-label="Your verdict" style="display:flex;flex-wrap:wrap;gap:8px">' + [['real', 'Likely real'], ['artifact', 'Likely artifact'], ['unclear', 'Cannot tell from this view']].map(function (o) { return '<button type="button" class="btn" data-v="' + o[0] + '" aria-pressed="' + (a === o[0]) + '"' + (a ? ' disabled' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>';
      var res = $('[data-role=result]');
      if (a) { var ok = a === r.verdict; res.innerHTML = '<div class="callout"><strong>' + (ok ? '✓ Matches the intended answer' : '▲ Not the intended answer') + '</strong>' + esc(r.explain) + '</div>'; } else res.innerHTML = '';
      $('[data-nav="-1"]').disabled = idx === 0; $('[data-nav="1"]').disabled = idx === ids.length - 1;
      $$('[data-sw]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-sw') === 'strand' ? byStrand : showCounts)); });
      var done = Object.keys(answers).length;
      if (done === ids.length) { var good = ids.filter(function (kk) { return answers[kk] === ROUNDS[kk].verdict; }).length; res.insertAdjacentHTML('beforeend', '<p class="meta" style="margin-top:10px">All loci answered: ' + good + ' of ' + ids.length + ' matched the intended answer.</p>'); }
    }
    function $$(s) { return Array.prototype.slice.call(host.querySelectorAll(s)); }
    host.addEventListener('click', function (e) {
      var s = e.target.closest('[data-sw]'), v = e.target.closest('[data-v]'), n = e.target.closest('[data-nav]');
      if (s) { if (s.getAttribute('data-sw') === 'strand') byStrand = !byStrand; else showCounts = !showCounts; render(); }
      else if (v && !v.disabled) { answers[ids[idx]] = v.getAttribute('data-v'); render(); }
      else if (n && !n.disabled) { idx = Math.max(0, Math.min(ids.length - 1, idx + (+n.getAttribute('data-nav')))); render(); }
    });
    render();
  }

  window.LESSON_WIDGETS = {
    pileupTour: function (host) { pileup(host, ['real', 'strand']); },
    pileupRounds: function (host) { pileup(host, ['ffpe', 'oxid', 'homo', 'pseudo']); }
  };
})();
