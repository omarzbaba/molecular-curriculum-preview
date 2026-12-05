/* D1 widgets: one lab in three parts.
   Part 1 follows a synthetic read from a FASTQ record to a SAM line (quality, FLAG, MAPQ, CIGAR).
   Part 2 turns a synthetic pileup into DP, AD and a VCF line, with base-quality, mapping-quality and duplicate filters.
   Part 3 sets a QUAL and depth filter on synthetic call sets and scores it against a known truth set.
   Everything is generated here from fixed rules and seeds. Invented teaching values only; no patient data, no real gene.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style rules use the prefix d1-. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.d1-ft{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch;margin:12px 0}' +
    '.d1-ft th,.d1-ft td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.d1-ft th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.d1-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.d1-lab h3{margin:14px 0 6px;font-size:16px}' +
    '.d1-tabs{margin-bottom:14px}' +
    '.d1-mono{font:13px/1.5 var(--font-mono);white-space:pre;overflow-x:auto;background:var(--surface-2);border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:8px 0}' +
    '.d1-q{display:inline-block;min-width:1.1ch;border:0;background:transparent;color:inherit;font:inherit;padding:0;cursor:pointer;border-bottom:2px solid transparent}' +
    '.d1-q:hover,.d1-q[aria-pressed=true]{border-bottom-color:var(--accent);color:var(--accent)}' +
    '.d1-q:focus-visible{outline:2px solid var(--accent);outline-offset:1px}' +
    '.d1-fields{width:100%;border-collapse:collapse;font-size:13px;margin:8px 0}' +
    '.d1-fields th,.d1-fields td{border:1px solid var(--line);padding:4px 7px;text-align:left;vertical-align:top;font-family:var(--font-mono)}' +
    '.d1-fields th{font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);font-family:var(--font-body)}' +
    '.d1-scroll{overflow-x:auto}' +
    '.d1-note{font-size:14px;color:var(--muted);margin:6px 0}' +
    '.d1-out{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;margin:10px 0;font-size:15px}' +
    '.d1-ctrl{display:grid;gap:6px 18px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin:10px 0}' +
    '.d1-ctrl label{display:grid;font-size:13px;color:var(--muted)}' +
    '.d1-ctrl label b{color:var(--text);font:600 14px var(--font-mono)}' +
    '.d1-opts{display:grid;gap:8px;margin:8px 0}' +
    '.d1-opts button{text-align:left;min-height:44px;padding:8px 12px;border:1px solid var(--line-strong);border-radius:var(--radius-sm);background:var(--bg);color:var(--text);font:14px var(--font-mono);cursor:pointer}' +
    '.d1-opts button.right{border-color:var(--good);border-width:2px}.d1-opts button.wrong{border-color:var(--warn);border-width:2px}' +
    '.d1-rt{width:100%;border-collapse:collapse;font-size:13px}' +
    '.d1-rt th,.d1-rt td{padding:3px 8px;border-bottom:1px solid var(--line);text-align:left;font-variant-numeric:tabular-nums}' +
    '.d1-rt th{font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}' +
    '.d1-rt tr.off td{color:var(--muted);text-decoration:line-through}' +
    '.d1-rt td.alt{font-weight:700}' +
    '.d1-bar{height:14px;border:1px solid var(--line-strong);border-radius:999px;overflow:hidden;background:var(--bg);margin:6px 0}' +
    '.d1-bar i{display:block;height:100%;background:var(--sim-one)}' +
    '.d1-stats{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));margin:10px 0}' +
    '.d1-stats div{border:1px solid var(--line);border-radius:var(--radius-sm);padding:8px 10px}' +
    '.d1-stats b{display:block;font:600 22px var(--font-display);font-variant-numeric:tabular-nums}' +
    '.d1-stats span{font-size:12px;color:var(--muted)}' +
    '.d1-fig svg .d1-t{fill:var(--sim-one)}' +
    '.d1-fig svg .d1-f{fill:none;stroke:var(--warn);stroke-width:2}' +
    '.d1-fig svg .off{opacity:.25}' +
    '.d1-fig svg .d1-ax{fill:var(--muted);font:11px var(--font-body)}' +
    '.d1-fig svg .d1-ln{stroke:var(--text);stroke-width:1.25;stroke-dasharray:5 4;opacity:.7}';
  document.head.appendChild(style);

  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var COMP = { A: 'T', C: 'G', G: 'C', T: 'A', N: 'N' };
  function revcomp(s) { return s.split('').reverse().map(function (c) { return COMP[c] || 'N'; }).join(''); }
  function qchar(q) { return String.fromCharCode(q + 33); }
  function pct(x) { return (100 * x).toFixed(0) + '%'; }
  function oneIn(q) { var n = Math.pow(10, q / 10); return n >= 100 ? Math.round(n).toLocaleString('en-US') : n.toFixed(n < 10 ? 1 : 0); }

  /* ================= Part 1: one read, FASTQ to SAM ================= */
  var REF = 'GATTACAGGCTTAACCGGATCTCGAGGTACCATGCAAGTC';
  var CONTIG = 'synth1', REFPOS0 = 1001;
  var READS = [
    { name: 'Read 1: one mismatch', start: 5, strand: '+', mapq: 60, ops: [['M', 9], ['X', 'T'], ['M', 10]], qHigh: 37, qOdd: { 9: 14 },
      note: 'Twenty bases, all placed against the reference. One base differs. Its quality is lower than its neighbours.', wrong: ['19M1I', '9M1D10M'] },
    { name: 'Read 2: a deletion, reverse strand', start: 3, strand: '-', mapq: 60, ops: [['M', 9], ['D', 2], ['M', 9]], qHigh: 36, qOdd: {},
      note: 'Two reference bases are missing from the read. The read aligned to the reverse strand, so the SAM record holds its reverse complement.', wrong: ['9M2I9M', '18M2D'] },
    { name: 'Read 3: a tail that does not match', start: 10, strand: '+', mapq: 60, ops: [['M', 14], ['S', 'TCCATG']], qHigh: 36, qOdd: { 14: 20, 15: 18, 16: 15, 17: 12, 18: 10, 19: 8 },
      note: 'The last six bases differ from the reference at every position (the page chose them that way, so only one CIGAR fits). The aligner keeps them in the read but does not align them.', wrong: ['20M', '14M6H'] },
    { name: 'Read 4: an ambiguous placement', start: 20, strand: '+', mapq: 0, ops: [['M', 20]], qHigh: 38, qOdd: {},
      note: 'This read matches perfectly, but we have said that the same stretch is repeated elsewhere, so the aligner is not confident about where it belongs. Its mapping quality is 0.', wrong: ['20S', '10M10S'] },
    { name: 'Read 5: an insertion', start: 6, strand: '+', mapq: 60, ops: [['M', 10], ['I', 'GG'], ['M', 8]], qHigh: 37, qOdd: {},
      note: 'Two extra bases sit in the read and not in the reference.', wrong: ['10M2D8M', '12M8S'] }
  ];

  function buildRead(spec) {
    var rp = spec.start, seq = '', cig = [], refRow = '', readRow = '', refUsed = 0, i, op, n, k;
    function push(c, len) { if (cig.length && cig[cig.length - 1][0] === c) cig[cig.length - 1][1] += len; else cig.push([c, len]); }
    for (i = 0; i < spec.ops.length; i++) {
      op = spec.ops[i];
      if (op[0] === 'M') { n = op[1]; for (k = 0; k < n; k++) { seq += REF[rp]; refRow += REF[rp]; readRow += '.'; rp++; } push('M', n); }
      else if (op[0] === 'X') { seq += op[1]; refRow += REF[rp]; readRow += op[1]; rp++; push('M', 1); }
      else if (op[0] === 'D') { n = op[1]; for (k = 0; k < n; k++) { refRow += REF[rp]; readRow += '-'; rp++; } push('D', n); }
      else if (op[0] === 'I') { for (k = 0; k < op[1].length; k++) { seq += op[1][k]; refRow += '-'; readRow += op[1][k].toLowerCase(); } push('I', op[1].length); }
      else if (op[0] === 'S') { for (k = 0; k < op[1].length; k++) { seq += op[1][k]; refRow += ' '; readRow += op[1][k].toLowerCase(); } push('S', op[1].length); }
    }
    refUsed = rp - spec.start;
    var quals = [];
    for (k = 0; k < seq.length; k++) quals.push(spec.qOdd[k] !== undefined ? spec.qOdd[k] : spec.qHigh - (k % 3));
    return {
      seq: seq, quals: quals, cigar: cig.map(function (c) { return c[1] + c[0]; }).join(''), cigOps: cig, refRow: refRow, readRow: readRow,
      pos: REFPOS0 + spec.start, flag: spec.strand === '-' ? 16 : 0, refSpan: refUsed
    };
  }

  function part1(host) {
    var cur = 0, qSel = 0, answered = {};
    host.innerHTML = '<div class="d1-note">Pick a read. The page shows how it looks in the FASTQ file from the instrument, then as one line of the alignment file (SAM text, which BAM and CRAM store in compact form). All reads are made up by this page.</div>' +
      '<div class="seg d1-tabs" role="group" aria-label="Choose a read" id="d1-rsel">' + READS.map(function (r, i) { return '<button type="button" data-r="' + i + '" aria-pressed="' + (i === 0) + '">' + (i + 1) + '</button>'; }).join('') + '</div>' +
      '<div id="d1-r1"></div>';
    var box = host.querySelector('#d1-r1');

    function draw() {
      var spec = READS[cur], b = buildRead(spec), fq = spec.strand === '-' ? revcomp(b.seq) : b.seq, fqQ = spec.strand === '-' ? b.quals.slice().reverse() : b.quals;
      var qs = fqQ.map(qchar).join(''), samQ = b.quals.map(qchar).join('');
      if (qSel >= fq.length) qSel = 0;
      var qbtns = fqQ.map(function (q, i) { return '<button type="button" class="d1-q" data-i="' + i + '" aria-pressed="' + (i === qSel) + '" aria-label="Base ' + (i + 1) + ', ' + fq[i] + ', quality character ' + esc(qchar(q)) + '">' + esc(qchar(q)) + '</button>'; }).join('');
      var qv = fqQ[qSel], ch = qchar(qv);
      var opts = [b.cigar].concat(spec.wrong).sort(function (a, c) { return (a + spec.name).length * 7 % 5 - (c + spec.name).length * 7 % 5 || (a < c ? -1 : 1); });
      var ans = answered[cur];
      var flagTxt = b.flag === 0 ? '0 : no bits set, so the read aligned to the forward strand' : '16 : bit 0x10 set, the read aligned to the reverse strand, so SEQ is reverse complemented and QUAL reversed';
      var q0 = spec.mapq === 0;
      var consumesQ = b.cigOps.reduce(function (s, c) { return s + (/[MIS=X]/.test(c[0]) ? c[1] : 0); }, 0);
      var consumesR = b.cigOps.reduce(function (s, c) { return s + (/[MDN=X]/.test(c[0]) ? c[1] : 0); }, 0);
      box.innerHTML = '<h3>' + esc(spec.name) + '</h3><p>' + esc(spec.note) + '</p>' +
        '<h3>1. In the FASTQ file</h3>' +
        '<div class="d1-mono" aria-label="FASTQ record">@synth:' + (1101 + cur) + ':' + (1000 + cur * 7) + ':2000\n' + esc(fq) + '\n+\n' + qbtns + '</div>' +
        '<div class="d1-out" aria-live="polite"><strong>Quality character ' + (qSel + 1) + ' of ' + fq.length + ' (base ' + fq[qSel] + ').</strong> Character <code>' + esc(ch) + '</code> is ASCII ' + ch.charCodeAt(0) + '. Subtract 33 to get Q' + qv + '. The estimated chance the base is wrong is 10<sup>-' + (qv / 10).toFixed(1).replace(/\.0$/, '') + '</sup>, about 1 in ' + oneIn(qv) + '. Click another character to decode it.</div>' +
        '<h3>2. Decide: which CIGAR describes this read?</h3>' +
        '<p class="d1-note">Compare the read with the reference below. The CIGAR lists, in order, how the read lines up with it.</p>' +
        '<div class="d1-mono" aria-label="Alignment of the read to the reference">ref  ' + esc(b.refRow) + '\nread ' + esc(b.readRow) + '</div><p class="d1-note">Dot = same as the reference. Capital letter = differs. Dash = missing from the read. Lower case = in the read only.</p>' +
        '<div class="d1-opts" role="group" aria-label="CIGAR options">' + opts.map(function (o) {
          var cls = ans !== undefined ? (o === b.cigar ? ' right' : (o === ans ? ' wrong' : '')) : '';
          return '<button type="button" data-c="' + esc(o) + '" class="' + cls.trim() + '"' + (ans !== undefined ? ' disabled' : '') + '>' + esc(o) + '</button>';
        }).join('') + '</div>' +
        '<div id="d1-after"' + (ans === undefined ? ' hidden' : '') + '>' +
        (ans !== undefined ? '<div class="d1-out"><strong>' + (ans === b.cigar ? 'Right.' : 'Not quite.') + '</strong> The CIGAR is <code>' + esc(b.cigar) + '</code>. It uses ' + consumesQ + ' read bases (M, I, S, = and X use read bases) and spans ' + consumesR + ' reference bases (M, D, N, = and X use reference bases). In SAM, the sum of the M, I and S lengths must equal the length of SEQ. [[SAMSPEC]]</div>' : '') +
        '<h3>3. The same read as one SAM line</h3><div class="d1-scroll"><table class="d1-fields"><thead><tr><th>QNAME</th><th>FLAG</th><th>RNAME</th><th>POS</th><th>MAPQ</th><th>CIGAR</th><th>RNEXT</th><th>PNEXT</th><th>TLEN</th><th>SEQ</th><th>QUAL</th></tr></thead><tbody><tr>' +
        '<td>synth:' + (1101 + cur) + '</td><td>' + b.flag + '</td><td>' + CONTIG + '</td><td>' + b.pos + '</td><td>' + spec.mapq + '</td><td>' + esc(b.cigar) + '</td><td>*</td><td>0</td><td>0</td><td>' + esc(b.seq) + '</td><td>' + esc(samQ) + '</td></tr></tbody></table></div>' +
        '<ul class="d1-note"><li><b>FLAG ' + flagTxt + '.</b> [[SAMSPEC]]</li>' +
        '<li><b>POS ' + b.pos + '</b> is 1-based in SAM text: the first base of the contig is 1. (BAM stores POS minus 1.) [[SAMSPEC]]</li>' +
        '<li><b>MAPQ ' + spec.mapq + '</b> is -10 log<sub>10</sub> of the probability that the mapping position is wrong, so ' + (q0 ? '0 means the aligner puts that probability at 1, as unsure as it can be.' : '60 means a one in a million chance by this definition.') + ' [[SAMSPEC]] [[LI08]]</li>' +
        (spec.strand === '-' ? '<li>Compare SEQ here with the FASTQ line above: it is the reverse complement, and QUAL is reversed. [[SAMSPEC]]</li>' : '') +
        '</ul></div>';
    }
    box.addEventListener('click', function (e) {
      var q = e.target.closest('.d1-q'), c = e.target.closest('[data-c]');
      if (q) { qSel = +q.getAttribute('data-i'); draw(); var nb = box.querySelector('.d1-q[data-i="' + qSel + '"]'); if (nb) nb.focus(); }
      if (c && answered[cur] === undefined) { answered[cur] = c.getAttribute('data-c'); draw(); }
    });
    host.querySelector('#d1-rsel').addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      cur = +b.getAttribute('data-r'); qSel = 0;
      Array.prototype.forEach.call(host.querySelectorAll('#d1-rsel button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      draw();
    });
    draw();
  }

  /* ================= Part 2: pileup to a VCF line ================= */
  var SITE = { pos: 1015, ref: 'C', alt: 'T' };
  function makeSiteReads() {
    var rand = mulberry32(7), reads = [], i;
    function strand() { return rand() < 0.5 ? '+' : '-'; }
    function add(base, bq, mq, dup, st, kind) { reads.push({ base: base, bq: bq, mq: mq, dup: dup, st: st || strand(), kind: kind }); }
    for (i = 0; i < 13; i++) add('C', 30 + Math.floor(rand() * 9), 60, false, i % 2 ? '+' : '-', 'ref');
    add('C', 34, 60, false, '+', 'ref'); add('C', 34, 60, true, '+', 'refdup');
    for (i = 0; i < 3; i++) add('T', 8 + i * 2, 60, false, i % 2 ? '+' : '-', 'error');
    add('T', 36, 60, false, '+', 'alt'); add('T', 37, 60, false, '-', 'alt'); add('T', 35, 60, false, '-', 'alt'); add('T', 38, 60, false, '+', 'alt');
    add('T', 36, 60, false, '+', 'alt'); add('T', 36, 60, true, '+', 'altdup');
    add('T', 36, 3, false, '-', 'mis');
    // fixed display order: shuffle with seeded rand
    for (i = reads.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = reads[i]; reads[i] = reads[j]; reads[j] = t; }
    return reads;
  }
  var SITE_READS = makeSiteReads();

  function part2(host) {
    var st = { bq: 0, mq: 0, dup: false }, guess = null;
    host.innerHTML = '<div class="d1-note">One position (' + CONTIG + ':' + SITE.pos + ', reference ' + SITE.ref + ') covered by 25 made-up reads. Ten of them show a ' + SITE.alt + '. Choose which reads the caller is allowed to count and watch the depth, the allele count and the VCF line change.</div>' +
      '<div class="d1-ctrl">' +
      '<label>Minimum base quality at this position: <b id="d1-bqv"></b><input type="range" id="d1-bq" min="0" max="40" step="1" value="0" aria-label="Minimum base quality"></label>' +
      '<label>Minimum mapping quality: <b id="d1-mqv"></b><input type="range" id="d1-mq" min="0" max="60" step="1" value="0" aria-label="Minimum mapping quality"></label>' +
      '<label><span>Duplicates</span><span class="seg" role="group" aria-label="Duplicate handling"><button type="button" data-d="0" aria-pressed="true">Count all reads</button><button type="button" data-d="1" aria-pressed="false">Skip FLAG 1024</button></span></label></div>' +
      '<div class="d1-out" id="d1-sum" aria-live="polite"></div><div class="d1-bar" aria-hidden="true"><i id="d1-barfill"></i></div>' +
      '<div class="d1-mono" id="d1-vcf" aria-label="VCF line"></div>' +
      '<div class="d1-scroll"><table class="d1-rt"><thead><tr><th>Read</th><th>Strand</th><th>Base</th><th>Base Q</th><th>MAPQ</th><th>FLAG</th><th>Counted?</th></tr></thead><tbody id="d1-rows"></tbody></table></div>' +
      '<h3>Decide: how many independent DNA molecules carry the ' + SITE.alt + '?</h3>' +
      '<p class="d1-note">Look at the base quality, the mapping quality and the duplicate flag of every read that shows a ' + SITE.alt + '. Then choose.</p>' +
      '<div class="d1-opts" id="d1-g" role="group" aria-label="Number of molecules">' + [10, 7, 5, 4].map(function (n) { return '<button type="button" data-g="' + n + '">' + n + ' molecules</button>'; }).join('') + '</div>' +
      '<div class="d1-out" id="d1-gf" hidden></div>';
    var $ = function (s) { return host.querySelector(s); };

    function counted(r) { return r.bq >= st.bq && r.mq >= st.mq && !(st.dup && r.dup); }
    function why(r) { var w = []; if (r.bq < st.bq) w.push('base quality'); if (r.mq < st.mq) w.push('mapping quality'); if (st.dup && r.dup) w.push('duplicate'); return w.join(', '); }
    function refresh() {
      $('#d1-bqv').textContent = 'Q' + st.bq; $('#d1-mqv').textContent = st.mq;
      var dp = 0, alt = 0;
      SITE_READS.forEach(function (r) { if (counted(r)) { dp++; if (r.base === SITE.alt) alt++; } });
      var vaf = dp ? alt / dp : 0, refc = dp - alt;
      $('#d1-sum').innerHTML = '<strong>DP ' + dp + '</strong> reads counted, <strong>' + alt + '</strong> with ' + SITE.alt + ' and ' + refc + ' with ' + SITE.ref + '. Allele fraction (alternate reads / depth): <strong>' + (dp ? pct(vaf) : 'none') + '</strong>.';
      $('#d1-barfill').style.width = (vaf * 100) + '%';
      $('#d1-vcf').textContent = 'CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tSAMPLE\n' + CONTIG + '\t' + SITE.pos + '\t.\t' + SITE.ref + '\t' + SITE.alt + '\t.\t.\t.\tDP:AD\t' + dp + ':' + refc + ',' + alt;
      $('#d1-rows').innerHTML = SITE_READS.map(function (r, i) {
        var on = counted(r), flag = (r.st === '-' ? 16 : 0) + (r.dup ? 1024 : 0);
        return '<tr class="' + (on ? '' : 'off') + '"><td>' + (i + 1) + '</td><td>' + r.st + '</td><td class="' + (r.base === SITE.alt ? 'alt' : '') + '">' + r.base + '</td><td>' + r.bq + '</td><td>' + r.mq + '</td><td>' + flag + '</td><td>' + (on ? 'yes' : 'no: ' + why(r)) + '</td></tr>';
      }).join('');
    }
    host.addEventListener('input', function (e) {
      if (e.target.id === 'd1-bq') st.bq = +e.target.value; else if (e.target.id === 'd1-mq') st.mq = +e.target.value; else return;
      refresh();
    });
    host.addEventListener('click', function (e) {
      var d = e.target.closest('[data-d]');
      if (d) { st.dup = d.getAttribute('data-d') === '1'; Array.prototype.forEach.call(host.querySelectorAll('[data-d]'), function (b) { b.setAttribute('aria-pressed', String(b === d)); }); refresh(); return; }
      var g = e.target.closest('[data-g]');
      if (g && guess === null) {
        guess = +g.getAttribute('data-g');
        Array.prototype.forEach.call(host.querySelectorAll('[data-g]'), function (b) { var n = +b.getAttribute('data-g'); b.disabled = true; if (n === 5) b.classList.add('right'); else if (n === guess) b.classList.add('wrong'); });
        var f = $('#d1-gf'); f.hidden = false;
        f.innerHTML = '<strong>' + (guess === 5 ? 'Right: 5.' : 'The answer is 5.') + '</strong> Ten reads show ' + SITE.alt + '. Three have a base quality of Q12 or less and are better explained as sequencing errors. One has a mapping quality of 3, so it may belong somewhere else. That leaves 6 reads. Two of those are copies of one molecule: one copy is flagged 1024 and the other is not, because duplicate marking leaves the best read of each set unflagged. [[EBBERT16]] So that molecule counts once, and the 6 reads are 5 molecules. The answer 4 comes from dropping the whole duplicate set, which would delete a real molecule. In this made-up pileup the page was built with 14 molecules showing ' + SITE.ref + ' and 5 showing ' + SITE.alt + ', so the true allele fraction is 5 of 19, 26%. With all three filters on, the page reads DP 19, AD 14,5, 26%: it matches because the data were built that way. Real data do not come with the answer. Position-based duplicate marking cannot tell two copies of one molecule from two different molecules that happen to start at the same place, which is one reason molecular barcodes are used. [[EBBERT16]] [[KIVIOJA12]]';
      }
    });
    refresh();
  }

  /* ================= Part 3: set a filter, score it against a truth set ================= */
  var MISSED = 5; // true variants the caller never called
  function genSample(seed, depthScale, qualScale) {
    var r = mulberry32(seed), calls = [], i;
    function u(a, b) { return a + (b - a) * r(); }
    function add(t, dpa, dpb, qa, qb, dq) { var dp = Math.round(u(dpa, dpb) * depthScale); calls.push({ t: t, dp: dp, q: Math.round((u(qa, qb) + (dq ? dp * dq : 0)) * qualScale) }); }
    for (i = 0; i < 30; i++) add(1, 70, 200, 55, 140, 0.1);
    for (i = 0; i < 8; i++) add(1, 60, 190, 22, 60, 0);
    for (i = 0; i < 4; i++) add(1, 14, 35, 30, 70, 0);
    for (i = 0; i < 16; i++) add(0, 15, 190, 4, 40, 0);
    for (i = 0; i < 6; i++) add(0, 80, 200, 40, 80, 0);
    for (i = 0; i < 4; i++) add(0, 6, 25, 25, 60, 0);
    return calls;
  }
  var SAMPLES = {
    A: { label: 'Sample A (tune here)', calls: genSample(101, 1, 1) },
    B: { label: 'Sample B (new run, shallower and lower QUAL)', calls: genSample(202, 0.55, 0.75) }
  };
  function score(calls, minq, mindp) {
    var tp = 0, fp = 0, fn = MISSED, lostTrue = 0, keptFalse = 0;
    calls.forEach(function (c) {
      var pass = c.q >= minq && c.dp >= mindp;
      if (c.t && pass) tp++; else if (c.t) { fn++; lostTrue++; } else if (pass) { fp++; keptFalse++; }
    });
    return { tp: tp, fp: fp, fn: fn, sens: tp / (tp + fn), prec: tp + fp ? tp / (tp + fp) : 1, lostTrue: lostTrue, keptFalse: keptFalse };
  }

  function part3(host) {
    var st = { s: 'A', q: 0, dp: 0 };
    host.innerHTML = '<div class="d1-note">Each point is a candidate call from a made-up sequencing run. A filled circle is a true variant. An open cross is a false call. Because the data are synthetic we know which is which, as with a truth set. Five more true variants were never called by the caller at all.</div>' +
      '<div class="seg d1-tabs" role="group" aria-label="Choose a sample" id="d1-ssel">' + Object.keys(SAMPLES).map(function (k) { return '<button type="button" data-s="' + k + '" aria-pressed="' + (k === 'A') + '">' + SAMPLES[k].label + '</button>'; }).join('') + '</div>' +
      '<div class="d1-ctrl"><label>Minimum QUAL: <b id="d1-fqv"></b><input type="range" id="d1-fq" min="0" max="120" step="1" value="0" aria-label="Minimum QUAL"></label>' +
      '<label>Minimum depth (DP): <b id="d1-fdv"></b><input type="range" id="d1-fd" min="0" max="100" step="1" value="0" aria-label="Minimum depth"></label></div>' +
      '<figure class="sim-fig d1-fig"><svg viewBox="0 0 640 300" role="img" aria-label="" style="width:100%;height:auto"><g id="d1-pl"></g></svg></figure>' +
      '<div class="d1-stats" aria-live="polite" id="d1-st"></div><div class="d1-out" id="d1-msg"></div>' +
      '<div class="d1-note">Goal to try: keep at least 80% of the true variants and make at least 80% of passing calls correct. These two numbers are teaching targets for this exercise. They are not limits from any guideline.</div>';
    var $ = function (s) { return host.querySelector(s); };
    var X0 = 54, X1 = 624, Y0 = 14, Y1 = 260, XM = 220, YM = 160;
    var X = function (v) { return X0 + Math.min(v, XM) / XM * (X1 - X0); }, Y = function (v) { return Y1 - Math.min(v, YM) / YM * (Y1 - Y0); };

    function refresh() {
      var calls = SAMPLES[st.s].calls, m = score(calls, st.q, st.dp), g = '', k;
      $('#d1-fqv').textContent = st.q; $('#d1-fdv').textContent = st.dp;
      for (k = 0; k <= YM; k += 40) g += '<line class="grid" x1="' + X0 + '" x2="' + X1 + '" y1="' + Y(k) + '" y2="' + Y(k) + '"/><text class="d1-ax" x="' + (X0 - 6) + '" y="' + (Y(k) + 4) + '" text-anchor="end">' + k + '</text>';
      for (k = 0; k <= XM; k += 50) g += '<text class="d1-ax" x="' + X(k) + '" y="278" text-anchor="middle">' + k + '</text>';
      g += '<text class="d1-ax" x="' + ((X0 + X1) / 2) + '" y="295" text-anchor="middle">depth (DP)</text><text class="d1-ax" x="12" y="' + ((Y0 + Y1) / 2) + '" text-anchor="middle" transform="rotate(-90 12 ' + ((Y0 + Y1) / 2) + ')">QUAL</text>';
      if (st.q > 0) g += '<line class="d1-ln" x1="' + X0 + '" x2="' + X1 + '" y1="' + Y(st.q) + '" y2="' + Y(st.q) + '"/>';
      if (st.dp > 0) g += '<line class="d1-ln" x1="' + X(st.dp) + '" x2="' + X(st.dp) + '" y1="' + Y0 + '" y2="' + Y1 + '"/>';
      calls.forEach(function (c) {
        var pass = c.q >= st.q && c.dp >= st.dp, x = X(c.dp), y = Y(c.q);
        if (c.t) g += '<circle class="d1-t' + (pass ? '' : ' off') + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.5"/>';
        else g += '<path class="d1-f' + (pass ? '' : ' off') + '" d="M' + (x - 4) + ' ' + (y - 4) + 'L' + (x + 4) + ' ' + (y + 4) + 'M' + (x + 4) + ' ' + (y - 4) + 'L' + (x - 4) + ' ' + (y + 4) + '"/>';
      });
      $('#d1-pl').innerHTML = g;
      $('svg', host).setAttribute('aria-label', 'Scatter of ' + calls.length + ' synthetic calls, depth against QUAL. Filled circles are true variants and open crosses are false calls. Faded points fail the filter.');
      $('#d1-st').innerHTML = '<div><b>' + m.tp + '</b><span>true variants kept (TP)</span></div><div><b>' + m.fp + '</b><span>false calls kept (FP)</span></div><div><b>' + m.fn + '</b><span>true variants missed (FN)</span></div>' +
        '<div><b>' + pct(m.sens) + '</b><span>sensitivity (recall) = TP / (TP + FN)</span></div><div><b>' + pct(m.prec) + '</b><span>precision = TP / (TP + FP)</span></div>';
      var okS = m.sens >= 0.8, okP = m.prec >= 0.8, msg;
      if (okS && okP) msg = '<strong>Both targets met on this sample.</strong> Now press the other sample and see whether the same settings still hold.';
      else if (okS) msg = '<strong>Sensitivity target met, precision target not.</strong> ' + m.keptFalse + ' false calls still pass. Raising the cutoffs removes them, and some true variants with them.';
      else if (okP) msg = '<strong>Precision target met, sensitivity target not.</strong> ' + m.lostTrue + ' true variants were filtered out in addition to the ' + MISSED + ' never called.';
      else msg = '<strong>Neither target met.</strong> ' + m.keptFalse + ' false calls pass and ' + m.lostTrue + ' true variants were filtered out (plus ' + MISSED + ' never called).';
      $('#d1-msg').innerHTML = msg + ' The ' + MISSED + ' variants the caller never emitted count as misses at every setting: a filter cannot bring them back.';
    }
    host.addEventListener('input', function (e) {
      if (e.target.id === 'd1-fq') st.q = +e.target.value; else if (e.target.id === 'd1-fd') st.dp = +e.target.value; else return;
      refresh();
    });
    $('#d1-ssel').addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return;
      st.s = b.getAttribute('data-s');
      Array.prototype.forEach.call(host.querySelectorAll('#d1-ssel button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      refresh();
    });
    refresh();
  }

  /* ================= the lab shell ================= */
  var PARTS = [
    { key: 'p1', label: '1. Read to alignment', fn: part1 },
    { key: 'p2', label: '2. Pileup to VCF line', fn: part2 },
    { key: 'p3', label: '3. Set a filter', fn: part3 }
  ];
  function lab(host, st, P) {
    var wrap = document.createElement('div'); wrap.className = 'd1-lab';
    wrap.innerHTML = '<div class="seg d1-tabs" role="group" aria-label="Lab parts" id="d1-parts">' + PARTS.map(function (p, i) { return '<button type="button" data-p="' + i + '" aria-pressed="' + (i === 0) + '">' + p.label + '</button>'; }).join('') + '</div><div id="d1-body"></div>';
    host.appendChild(wrap);
    var body = wrap.querySelector('#d1-body'), active = 0;
    function show(i) {
      active = i; body.innerHTML = ''; PARTS[i].fn(body);
      Array.prototype.forEach.call(wrap.querySelectorAll('#d1-parts button'), function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
    }
    wrap.querySelector('#d1-parts').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) show(+b.getAttribute('data-p')); });
    show(0);
  }

  window.LESSON_WIDGETS = { d1lab: function (host, st, P) { lab(host, st, P); } };
})();
