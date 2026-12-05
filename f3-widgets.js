/* F3 widgets: HGVS name-writing lab, HGVS and ISCN proofreading.
   Plugs into the lesson engine through window.LESSON_WIDGETS. All sequences are invented; no patient data. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.f3-tab{width:100%;border-collapse:collapse;font-size:14px;max-width:70ch}' +
    '.f3-tab th,.f3-tab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.f3-tab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.f3-lab{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface);margin-bottom:18px}' +
    '.f3-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px}' +
    '.f3-sub{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}' +
    '.f3-meta{font-size:14px;color:var(--muted);margin:6px 0}' +
    '.f3-grid{display:grid;grid-template-columns:repeat(15,minmax(0,1fr));gap:3px 2px;max-width:600px;margin:10px 0;font-family:var(--font-mono)}' +
    '.f3-cell{text-align:center;border-radius:6px;padding:2px 0 0;line-height:1.1;border:1px solid transparent}' +
    '.f3-cell b{display:block;font-size:15px;font-weight:600}' +
    '.f3-cell i{display:block;font-style:normal;font-size:9px;color:var(--muted)}' +
    '.f3-cell.cod{margin-right:3px}' +
    '.f3-cell.run{background:var(--surface-2)}' +
    '.f3-cell.mark{border-color:var(--accent);color:var(--accent);background:var(--surface)}' +
    '.f3-event{font-size:16px;margin:8px 0}' +
    '.f3-row{display:grid;gap:4px;margin:10px 0;max-width:560px}' +
    '.f3-row label{font-size:13px;color:var(--muted)}' +
    '.f3-in{min-height:44px;font:600 15px var(--font-mono);padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);width:100%;box-sizing:border-box}' +
    '.f3-acts{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.f3-out{list-style:none;margin:10px 0;padding:0;display:grid;gap:6px}' +
    '.f3-out li{border:1px solid var(--line);border-radius:var(--radius-sm);padding:9px 12px;font-size:15px}' +
    '.f3-out .ok{border-left:4px solid var(--good)}.f3-out .bad{border-left:4px solid var(--warn)}.f3-out .note{border-left:4px solid var(--line-strong);color:var(--muted)}' +
    '.f3-out code,.f3-ans code,.f3-item code{font-family:var(--font-mono);font-size:14px}' +
    '.f3-ans{border:1px dashed var(--line-strong);border-radius:var(--radius-sm);padding:10px 12px;font-size:15px;margin:10px 0}' +
    '.f3-item{border:1px solid var(--line);border-radius:var(--radius-sm);padding:12px 14px;margin:10px 0;background:var(--bg)}' +
    '.f3-item .nm{font:600 16px var(--font-mono);word-break:break-all;margin:0 0 8px}' +
    '.f3-item .why{margin-top:8px;font-size:15px}' +
    '.f3-score{font-weight:600;margin:12px 0 0}';
  document.head.appendChild(style);

  /* ---------- invented gene: DEMO1, transcript NM_000000.2, protein NP_000000.1 ---------- */
  var REF = 'NM_000000.2', PREF = 'NP_000000.1', SYM = 'DEMO1';
  var CODONS = 'ATG GCT AAA AAA AAA GAG CTG TGG CGA GGA GGA TTC ACC CTA AAG GAA GTC AAG CCC TGA'.split(' ');
  var CDS = CODONS.join('');

  var CASES = [
    { id: 'c1', title: 'Case 1', run: [7, 15], mark: [15],
      event: 'One A base is lost from the run of nine A bases (c.7 to c.15). The reading frame shifts.',
      dna: 'c.15del', prot: ['p.Glu6SerfsTer9', 'p.E6SfsTer9', 'p.Glu6fs'], protShow: 'p.(Glu6SerfsTer9)',
      hints: [
        { re: /^c\.(7|8|9|1[0-4])del$/, msg: 'That position gives the same sequence, but it is not the HGVS position. All nine A bases look alike, so HGVS assigns the most 3′ one: c.15.' },
        { re: /del[ACGT]/, msg: 'The recommendation is not to write the deleted base after del. A single-base deletion is just the position and del.' },
        { re: /^c\.\d+_\d+del$/, msg: 'Only one base is lost, so give one position, not a range.' },
        { re: /dup|ins/, msg: 'A lost base is a deletion (del), not a dup or ins.' }
      ],
      protHints: [{ re: /Glu6/, msg: 'The first changed amino acid is Glu6. Check the new amino acid and the Ter number. Count the first changed amino acid as 1 up to the new stop.' }],
      explain: 'The run c.7 to c.15 is nine A bases, so losing any one of them gives the same sequence. HGVS takes the most 3′ position, c.15del. The frame shifts: Glu6 becomes Ser and the new reading frame meets a stop at codon 14, which is the 9th amino acid counting Ser6 as 1, so p.(Glu6SerfsTer9).' },
    { id: 'c2', title: 'Case 2', run: [7, 15], mark: [15],
      event: 'One extra A is added to the same run of nine A bases, making ten.',
      dna: 'c.15dup', prot: null,
      hints: [
        { re: /ins/, msg: 'An extra base identical to the base just before it is a duplication, not an insertion. Use dup.' },
        { re: /dup[ACGT]/, msg: 'The recommendation is not to write the base after dup.' },
        { re: /^c\.(7|8|9|1[0-4])dup$/, msg: 'That position gives the same sequence, but HGVS assigns the most 3′ position in the run: c.15.' },
        { re: /del/, msg: 'A gained base is not a deletion.' }
      ],
      explain: 'A base added next to an identical base is a tandem copy, so it is a duplication. All nine positions would give the same sequence, so the 3′ rule puts it at c.15: c.15dup. No protein name is asked here because the new frame would run past the end of this short invented coding sequence.' },
    { id: 'c3', title: 'Case 3', run: null, mark: [24],
      event: 'The G at c.24, the last base of the TGG codon for Trp8, is replaced by A, making TGA.',
      dna: 'c.24G>A', prot: ['p.Trp8Ter', 'p.Trp8*', 'p.W8Ter', 'p.W8*'], protShow: 'p.(Trp8Ter)',
      hints: [
        { re: /c\.24A>G/, msg: 'The reference base comes first, then the sign, then the new base. The reference base at c.24 is G.' },
        { re: /\//, msg: 'Slash notation such as G/A is not used. Write the reference base, >, the new base.' }
      ],
      protHints: [{ re: /X$/, msg: 'X for a stop is the older form. Current HGVS writes Ter or *.' }],
      explain: 'One base replaced by one other base is a substitution: c.24G>A. The codon TGG (Trp) becomes TGA, a stop, so the protein name is p.(Trp8Ter) or p.(Trp8*). The older X is not the current form.' },
    { id: 'c4', title: 'Case 4', run: [28, 33], mark: [31, 33],
      event: 'One GGA triplet is lost from the repeat GGAGGA at c.28 to c.33. The reading frame is kept.',
      dna: 'c.31_33del', prot: ['p.Gly11del', 'p.G11del'], protShow: 'p.(Gly11del)',
      hints: [
        { re: /^c\.(28_30|29_31|30_32)del$/, msg: 'That range gives the same sequence, but HGVS assigns the most 3′ position. Shift the range to the right as far as the repeat allows.' },
        { re: /del[ACGT]/, msg: 'The recommendation is not to write the deleted bases after del.' },
        { re: /del3$/, msg: 'Give the first and last position with an underscore, not the number of bases.' }
      ],
      protHints: [{ re: /Gly10/, msg: 'In a repeat of one amino acid HGVS names the most C-terminal residue, so Gly11, not Gly10.' }],
      explain: 'The repeat GGAGGA can lose either triplet and give the same sequence. The 3′ rule puts the deletion at c.31_33. At the protein level the two glycines are identical, and the most C-terminal one is named: p.(Gly11del).' },
    { id: 'c5', title: 'Case 5', run: null, mark: [26, 27],
      event: 'The G at c.26 and the A at c.27 are both replaced by T. The codon CGA becomes CTT.',
      dna: 'c.26_27delinsTT', prot: ['p.Arg9Leu', 'p.R9L'], protShow: 'p.(Arg9Leu)',
      hints: [
        { re: />/, msg: 'A substitution changes exactly one base. Two adjacent bases changed together are a delins.' },
        { re: /^c\.26_27ins/, msg: 'The two old bases are removed as well as the new bases added. That is a delins, not an insertion.' }
      ],
      explain: 'Two adjacent bases are changed together, so the name is a delins: c.26_27delinsTT. CGA (Arg) becomes CTT (Leu): p.(Arg9Leu).' },
    { id: 'c6', title: 'Case 6', run: null, mark: [20],
      event: 'The T at c.20 is replaced by C. The codon CTG becomes CCG.',
      dna: 'c.20T>C', prot: ['p.Leu7Pro', 'p.L7P'], protShow: 'p.(Leu7Pro)',
      hints: [{ re: /c\.20C>T/, msg: 'The reference base comes first. The reference base at c.20 is T.' }],
      explain: 'A one-base replacement: c.20T>C. CTG (Leu) becomes CCG (Pro): p.(Leu7Pro).' }
  ];

  function norm(s) { return String(s).replace(/\s+/g, ''); }
  function normProt(s) {
    var t = norm(s), i = t.indexOf(':');
    var ref = i >= 0 ? t.slice(0, i) : '';
    t = (i >= 0 ? t.slice(i + 1) : t).replace(/[()]/g, '').replace(/\*/g, 'Ter');
    return { ref: ref, p: t };
  }

  function checkDna(c, raw) {
    var s = norm(raw), lines = [], refOk = false, descOk = false;
    var i = s.indexOf(':'), ref = i >= 0 ? s.slice(0, i) : '', desc = i >= 0 ? s.slice(i + 1) : s;
    var bare = ref.replace(new RegExp('\\(' + SYM + '\\)$'), '');
    if (i < 0) lines.push(['bad', 'There is no reference sequence. Put the versioned accession first, then a colon.']);
    else if (bare === REF) { refOk = true; lines.push(['ok', 'Reference: <code>' + REF + '</code> has an accession and a version.']); }
    else if (bare === 'NM_000000') lines.push(['bad', 'The accession has no version. References change, so a name without a version can be ambiguous.']);
    else if (/^NM_000000\.\d+$/.test(bare)) lines.push(['bad', 'This lab\'s transcript is <code>' + REF + '</code>. A different version may not have the same sequence, so the version has to match.']);
    else if (bare === SYM) lines.push(['bad', 'A gene symbol is not a reference sequence. It does not say which transcript the number belongs to.']);
    else lines.push(['bad', 'Unrecognised reference. Use <code>' + REF + '</code>.']);
    if (/^g\./.test(desc)) lines.push(['bad', 'The prefix g. is for genomic references. A transcript accession (NM_) goes with c.']);
    else if (/^p\./.test(desc)) lines.push(['bad', 'This box is for the DNA name. Protein names use p. and an NP_ accession.']);
    else if (desc === c.dna) { descOk = true; lines.push(['ok', 'The change is right: <code>' + esc(c.dna) + '</code>.']); }
    else {
      var hit = null;
      c.hints.forEach(function (h) { if (!hit && h.re.test(desc)) hit = h.msg; });
      lines.push(['bad', hit || 'The change is not what the rules give for this event. Check the type (substitution, del, dup, ins, delins), the position and the 3′ rule. Capital letters and spaces matter too.']);
    }
    return { ok: refOk && descOk, lines: lines };
  }

  function checkProt(c, raw) {
    if (!c.prot) return null;
    if (!norm(raw)) return { ok: true, lines: [['note', 'Protein name left blank. It is optional.']], blank: true };
    var n = normProt(raw), okForms = c.prot.map(function (x) { return x.replace(/\*/g, 'Ter'); });
    var lines = [], ok = okForms.indexOf(n.p) >= 0;
    if (n.ref && n.ref !== PREF) lines.push(['bad', 'A protein accession was given but it is not <code>' + PREF + '</code>.']);
    if (/^c\./.test(n.p)) lines.push(['bad', 'That is a DNA name. Protein names start with p.']);
    else if (ok) lines.push(['ok', 'Protein name right. It is a prediction from the DNA, so the specification puts it in parentheses: <code>' + esc(c.protShow) + '</code>.']);
    else {
      var hit = null;
      (c.protHints || []).forEach(function (h) { if (!hit && h.re.test(n.p)) hit = h.msg; });
      lines.push(['bad', hit || 'The protein name does not match. Translate the new sequence and compare it with the old one.']);
    }
    return { ok: ok && !(n.ref && n.ref !== PREF), lines: lines };
  }

  function gridHtml(c, reveal) {
    var h = '<div class="f3-grid" role="img" aria-label="Invented coding sequence of ' + SYM + ', 60 bases in 20 codons, numbered from the A of the ATG.">';
    for (var k = 1; k <= CDS.length; k++) {
      var cls = 'f3-cell' + (k % 3 === 0 ? ' cod' : '');
      if (reveal && c.run && k >= c.run[0] && k <= c.run[1]) cls += ' run';
      if (reveal && c.mark && k >= c.mark[0] && k <= c.mark[c.mark.length - 1]) cls += ' mark';
      h += '<div class="' + cls + '"><b>' + CDS[k - 1] + '</b><i>' + k + '</i></div>';
    }
    return h + '</div>';
  }

  /* ---------- tab 1: name it ---------- */
  function namePane(pane) {
    var cur = 0, solved = {};
    function render(reveal, result) {
      var c = CASES[cur];
      pane.innerHTML =
        '<div class="f3-sub" role="group" aria-label="Cases">' + CASES.map(function (x, i) { return '<button type="button" class="btn ghost" data-case="' + i + '" aria-pressed="' + (i === cur) + '">' + esc(x.title) + (solved[x.id] ? ' ✓' : '') + '</button>'; }).join('') + '</div>' +
        '<p class="f3-meta">Invented gene <strong>' + SYM + '</strong>. Transcript <code>' + REF + '</code>, protein <code>' + PREF + '</code>. The coding sequence is below, numbered from the A of the ATG (c.1). The 3′ UTR is not shown.</p>' +
        gridHtml(c, reveal) +
        '<p class="f3-event"><strong>' + esc(c.title) + '.</strong> ' + esc(c.event) + '</p>' +
        '<div class="f3-row"><label for="f3-dna">DNA name, with the reference (for example NM_000000.2:c.5A>G)</label><input class="f3-in" id="f3-dna" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(pane._dna || '') + '"></div>' +
        (c.prot ? '<div class="f3-row"><label for="f3-prot">Protein name (optional, for example p.Ala2Gly)</label><input class="f3-in" id="f3-prot" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(pane._prot || '') + '"></div>' : '') +
        '<div class="f3-acts"><button type="button" class="btn primary" data-act="check">Check my name</button><button type="button" class="btn ghost" data-act="show">Show the answer</button></div>' +
        '<ul class="f3-out" aria-live="polite">' + (result ? result.lines.map(function (l) { return '<li class="' + l[0] + '">' + l[1] + '</li>'; }).join('') : '') + '</ul>' +
        (reveal ? '<div class="f3-ans"><strong>Answer</strong><br><code>' + REF + ':' + esc(c.dna) + '</code>' + (c.prot ? '<br><code>' + PREF + ':' + esc(c.protShow) + '</code>' : '') + '<br>' + esc(c.explain) + '</div>' : '');
    }
    pane.addEventListener('click', function (e) {
      var b = e.target.closest('[data-case]');
      if (b) { cur = +b.getAttribute('data-case'); pane._dna = ''; pane._prot = ''; render(false, null); return; }
      var a = e.target.closest('[data-act]'); if (!a) return;
      var c = CASES[cur], d = pane.querySelector('#f3-dna'), p = pane.querySelector('#f3-prot');
      pane._dna = d ? d.value : ''; pane._prot = p ? p.value : '';
      if (a.getAttribute('data-act') === 'show') { render(true, null); return; }
      var rd = checkDna(c, pane._dna), rp = checkProt(c, pane._prot);
      var lines = rd.lines.concat(rp ? rp.lines : []);
      var all = rd.ok && (!rp || rp.ok);
      if (all) { solved[c.id] = true; lines.push(['ok', '<strong>Correct.</strong> Press Show the answer for the reasoning.']); }
      render(false, { lines: lines });
    });
    render(false, null);
  }

  /* ---------- tabs 2 and 3: proofreading ---------- */
  var HGVS_ITEMS = [
    { nm: 'NM_000000.2:c.15del', ok: true, why: 'Correct for one A lost from the run c.7 to c.15 of the invented sequence: versioned NM_ accession, c. prefix, most 3′ position, no base letter.' },
    { nm: 'NM_000000.2:c.7del', ok: false, why: 'The change is right but the position is not. In a run of identical bases HGVS assigns the most 3′ position (c.15 here).' },
    { nm: 'NM_000000.2:c.15delA', ok: false, why: 'The recommendation is not to write the deleted base after del. Write c.15del.' },
    { nm: 'DEMO1:c.15dup', ok: false, why: 'A gene symbol is not a reference sequence. The HGNC gives one symbol per gene and does not routinely name isoforms, so it does not say which transcript c.15 belongs to.' },
    { nm: 'NM_000000:c.15dup', ok: false, why: 'The accession has no version. References change, so a description without a version can be ambiguous.' },
    { nm: 'NM_000000.2:c.14_15insA', ok: false, why: 'The inserted A copies the base just before it. A tandem copy is a duplication, and with the 3′ rule it is c.15dup.' },
    { nm: 'NM_000000.2:c.26_27GA>TT', ok: false, why: 'A substitution is one base for one base. Two adjacent changed bases are a delins: c.26_27delinsTT.' },
    { nm: 'NM_000000.2:c.24G/A', ok: false, why: 'Slash notation for a change is incorrect. Write the reference base, the > sign and the new base: c.24G>A.' },
    { nm: 'NM_000000.2:c.31_33del', ok: true, why: 'Correct for one GGA lost from the repeat GGAGGA at c.28 to c.33: the range is placed as far 3′ as the repeat allows.' },
    { nm: 'NP_000000.1:p.Trp8X', ok: false, why: 'X for a stop is the older form. Current HGVS writes p.Trp8Ter or p.Trp8*.' },
    { nm: 'CFTR ΔF508', ok: false, why: 'ΔF508 and F508del are not correct HGVS. The usual DNA name is NM_000492.3:c.1521_1523del (c.1522_1524del is a separate variant) and the protein name is NP_000483.3:p.Phe508del.' }
  ];
  var ISCN_ITEMS = [
    { nm: '46,XX,t(9;22)(q34;q11.2)[10]', ok: true, why: 'Matches the neoplasia example in the correction notice: chromosome number, sex chromosomes, the translocation with its two breakpoints separated by a semicolon, then the bracketed number.' },
    { nm: '46,XX,inv(2)(p23;q11.2)', ok: false, why: 'The rearrangement involves one chromosome, so the breakpoints are written together without a semicolon: inv(2)(p23q11.2).' },
    { nm: '46,XY,del(4)(p15.3p16.1)[3]', ok: false, why: 'The notice corrected the breakpoint order of this kind of example to p16.1 then p15.3: del(4)(p16.1p15.3).' },
    { nm: 'arr[GRCh38] 2p11.2q13(90,982,729_112,106,760)x3', ok: true, why: 'Follows the notice\'s array example: build in square brackets, cytoband range, positions, copy number. The positions are the notice\'s example values, used here only for the format.' },
    { nm: 'arr 2p11.2q13(90,982,729_112,106,760)x3', ok: false, why: 'The genome build is missing. The array examples in the notice name it in square brackets after arr, and the positions cannot be placed without it.' },
    { nm: '49,XY,t(9;22),+8,+19,+21', ok: false, why: 'The notice corrected this example to 49,XY,+8,t(9;22),+19,+21, with abnormalities in chromosome order.' }
  ];

  function spotPane(pane, items, label) {
    var ans = {};
    function render() {
      var right = 0, done = 0;
      var html = '<p class="f3-meta">' + esc(label) + ' Decide for each name, then read the reason.</p>';
      items.forEach(function (it, i) {
        var a = ans[i];
        if (a !== undefined) { done++; if (a === it.ok) right++; }
        html += '<div class="f3-item"><p class="nm">' + esc(it.nm) + '</p>' +
          (a === undefined ? '<div class="f3-acts"><button type="button" class="btn ghost" data-i="' + i + '" data-v="1">Valid</button><button type="button" class="btn ghost" data-i="' + i + '" data-v="0">Malformed</button></div>' :
            '<p class="why"><strong>' + (a === it.ok ? '✓ Right. ' : '▲ Not quite. ') + (it.ok ? 'This name is valid.' : 'This name is malformed.') + '</strong> ' + esc(it.why) + '</p>') + '</div>';
      });
      html += '<p class="f3-score" aria-live="polite">' + right + ' of ' + done + ' right' + (done < items.length ? ' so far (' + (items.length - done) + ' to go)' : '. All done.') + '</p>' +
        (done ? '<div class="f3-acts"><button type="button" class="btn ghost" data-reset="1">Start again</button></div>' : '');
      pane.innerHTML = html;
    }
    pane.addEventListener('click', function (e) {
      if (e.target.closest('[data-reset]')) { ans = {}; render(); return; }
      var b = e.target.closest('[data-i]'); if (!b) return;
      ans[+b.getAttribute('data-i')] = b.getAttribute('data-v') === '1'; render();
    });
    render();
  }

  function namelab(host) {
    var TABS = [['name', 'Name it'], ['hgvs', 'Spot the HGVS error'], ['iscn', 'Spot the ISCN error']];
    host.innerHTML = '<div class="f3-lab"><div class="f3-top"><span class="seg" role="group" aria-label="Lab parts">' +
      TABS.map(function (t, i) { return '<button type="button" data-tab="' + t[0] + '" aria-pressed="' + (i === 0) + '">' + t[1] + '</button>'; }).join('') +
      '</span></div>' + TABS.map(function (t, i) { return '<div class="f3-pane" id="f3-p-' + t[0] + '"' + (i ? ' hidden' : '') + '></div>'; }).join('') + '</div>';
    namePane(host.querySelector('#f3-p-name'));
    spotPane(host.querySelector('#f3-p-hgvs'), HGVS_ITEMS, 'Invented gene and transcript, except the CFTR example.');
    spotPane(host.querySelector('#f3-p-iscn'), ISCN_ITEMS, 'Built from examples in the published ISCN 2024 correction notice.');
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]'); if (!b) return;
      Array.prototype.forEach.call(host.querySelectorAll('[data-tab]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      Array.prototype.forEach.call(host.querySelectorAll('.f3-pane'), function (p) { p.hidden = p.id !== 'f3-p-' + b.getAttribute('data-tab'); });
    });
  }

  window.LESSON_WIDGETS = { namelab: function (host) { namelab(host); } };
})();
