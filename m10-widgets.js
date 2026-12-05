/* M10 widgets: enrichment chooser and run-diagnosis lab.
   Plug into the lesson engine through window.LESSON_WIDGETS. All values are invented teaching data; no patient information.
   Feedback uses author-year labels that match the Sources step (the engine numbers citations only in step text). */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.m10-box{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface);margin-bottom:18px}' +
    '.m10-box h3{margin:0 0 6px;font:600 17px var(--font-display)}' +
    '.m10-brief{font-size:15px;margin:6px 0 12px;max-width:64ch}' +
    '.m10-opts{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}' +
    '.m10-opts button,.m10-tabs button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.m10-opts button[aria-pressed="true"],.m10-tabs button[aria-pressed="true"]{border-color:var(--text);border-width:2px}' +
    '.m10-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}' +
    '.m10-tabs button.m10-done{color:var(--good)}' +
    '.m10-out{margin-top:10px;font-size:15px;max-width:68ch}' +
    '.m10-tag{display:inline-block;font-weight:600;font-size:13px;padding:2px 10px;border-radius:999px;border:1px solid var(--line-strong);margin-right:6px}' +
    '.m10-tag.good{color:var(--good)}.m10-tag.warn{color:var(--warn)}' +
    '.m10-tabw{overflow-x:auto;margin:8px 0 12px}' +
    '.m10-tab{width:100%;border-collapse:collapse;font-size:14px;min-width:560px}' +
    '.m10-tab th,.m10-tab td{text-align:left;padding:7px 9px;border-bottom:1px solid var(--line);vertical-align:top;font-variant-numeric:tabular-nums}' +
    '.m10-tab th{font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}' +
    '.m10-rad{display:grid;gap:6px;margin:8px 0 10px;padding:0;border:0}' +
    '.m10-rad label{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:var(--radius-sm);padding:9px 12px;font-size:15px;cursor:pointer}' +
    '.m10-rad input{margin-top:4px}' +
    '.m10-score{font-size:14px;color:var(--muted);margin-top:8px}';
  document.head.appendChild(style);

  /* ---------- enrichment chooser ---------- */
  var CHOICES = [['amp', 'Amplicon'], ['cap', 'Hybrid capture'], ['either', 'Either can work']];
  var SCEN = [
    { brief: 'A 12-gene hotspot panel on small biopsy DNA. The hotspots are known and the result is needed quickly.', best: 'amp',
      why: 'Amplicon fits. Hands-on time is usually shorter, and amplicon methods were designed for simpler preparation and smaller inputs (Jennings 2017; Samorodnitsky 2015). Keep the weakness in mind: a variant in a primer site can drop an amplicon, so tile critical hotspots and validate. Capture is not wrong, only slower here.' },
    { brief: 'Find fusions of one gene whose partners vary, with breakpoints spread across its introns, starting from DNA.', best: 'cap',
      why: 'Capture fits, with probes designed to span the gene including its introns. Most breakpoints lie in introns, and the guideline gives RNA as the other route (Jennings 2017). A fixed primer pair cannot span an unknown partner, although anchored multiplex PCR (an amplicon-style RNA method) is designed to; those last points are the lesson\'s reasoning, not quoted findings from the guideline. Fusion detection by RNA is revisited in M11.' },
    { brief: 'A tumor-suppressor gene with a GC-rich exon where small indels must be found across the whole exon.', best: 'either',
      why: 'Either can work, and no source ranks one above the other. The guideline says amplification is less likely to work well in high-GC genes (CEBPA is its example) and can miss an indel that removes a primer site. Capture also loses GC-rich regions, through secondary structures, so probe density may need to be raised for hard regions (Jennings 2017). Whichever you start from, validate this exon specifically.' },
    { brief: 'A copy-number gain across all exons of one gene, from the same panel as the point mutations.', best: 'either',
      why: 'Either can work. Accuracy depends on how many probes or amplicons cover the gene, and one hotspot is less accurate than an average across all exons (Jennings 2017). Check the design before the method: is every exon covered evenly?' },
    { brief: 'Follow a known variant at about 0.5% allele fraction in a follow-up sample.', best: 'either',
      why: 'Either can work, and the enrichment type is not the deciding feature. Variants below about 2% are hard to call reliably without losing specificity, and UMI-based error correction improves accuracy at low fractions (Jennings 2017). Single-strand consensus methods have made variants below 0.1% detectable (Salk 2018). Ask whether the assay has molecular barcodes.' }
  ];

  function chooser(host) {
    var picks = {}, d = document.createElement('div');
    d.className = 'm10-box';
    d.innerHTML = '<h3>Try it: choose the enrichment</h3><p class="m10-brief">For each synthetic question, pick the method you would start from. The explanation follows your pick.</p><div id="m10-ch"></div><p class="m10-score" id="m10-chs" aria-live="polite"></p>';
    host.appendChild(d);
    var box = d.querySelector('#m10-ch');
    box.innerHTML = SCEN.map(function (s, i) {
      return '<div class="m10-box" data-i="' + i + '"><p class="m10-brief"><strong>Question ' + (i + 1) + '.</strong> ' + esc(s.brief) + '</p><div class="m10-opts" role="group" aria-label="Choice for question ' + (i + 1) + '">' +
        CHOICES.map(function (c) { return '<button type="button" data-c="' + c[0] + '" aria-pressed="false">' + c[1] + '</button>'; }).join('') + '</div><div class="m10-out" aria-live="polite"></div></div>';
    }).join('');
    function score() {
      var n = Object.keys(picks).length, ok = SCEN.filter(function (s, i) { return picks[i] === s.best; }).length;
      d.querySelector('#m10-chs').textContent = n ? ok + ' of ' + n + ' answered match the suggested choice. A different pick can still be defensible with a stated reason.' : '';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-c]'); if (!b) return;
      var card = b.closest('[data-i]'), i = +card.getAttribute('data-i'), c = b.getAttribute('data-c'), s = SCEN[i];
      picks[i] = c;
      Array.prototype.forEach.call(card.querySelectorAll('button[data-c]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var good = c === s.best, label = CHOICES.filter(function (x) { return x[0] === s.best; })[0][1];
      card.querySelector('.m10-out').innerHTML = '<span class="m10-tag ' + (good ? 'good' : 'warn') + '">' + (good ? 'Matches' : 'Different from the suggestion: ' + esc(label)) + '</span>' + esc(s.why);
      score();
    });
  }

  /* ---------- run diagnosis ---------- */
  var DX = [
    ['ontarget', 'Low on-target reads in one capture library'],
    ['dupexp', 'No fault: the duplicate figure is expected for this design'],
    ['complex', 'Low library complexity (too few starting molecules)'],
    ['xtalk', 'Index cross-talk between pooled samples'],
    ['gc', 'Uneven coverage built into the design (GC-rich or hard amplicons)'],
    ['dropout', 'Allele dropout from a primer-site variant in one sample'],
    ['dimer', 'Adapter dimers in one library']
  ];
  var HEAD = ['Sample', 'Reads (M)', 'Mapped %', 'On target %', 'Duplicates %', 'Fold-80', 'Adapter dimer %', 'Note'];
  var RUNS = [
    { title: 'Run 1', kind: 'Hybrid-capture panel, four samples, unique dual indexes', ans: 'ontarget',
      rows: [['S1', 8.1, 97, 71, 22, 1.5, 1, ''], ['S2', 7.9, 97, 69, 24, 1.6, 1, ''], ['S3', 8.4, 96, 34, 19, 1.7, 2, 'Fragment trace: median size longer than S1, S2, S4'], ['S4', 8.0, 97, 70, 21, 1.5, 1, '']],
      why: 'Only S3 is off, and its on-target share is about half that of its neighbors while mapping, duplicates and evenness are normal. That points to capture specificity in one library, not the whole run. The guideline notes that shorter fragments are captured with higher specificity, that off-target capture can lower coverage of the target if it is not balanced, and that highly repetitive sequence may reduce on-target reads by depleting capture probes (Jennings 2017). Next step: review the fragment-size trace, the hybridization and wash steps for that library, and re-prepare it. The cause here is not proven by these numbers; the note is only a clue.' },
    { title: 'Run 2', kind: 'Amplicon panel, four samples, no UMIs', ans: 'dupexp',
      rows: [['S1', 3.2, 98, 96, 93, 1.8, 1, ''], ['S2', 3.0, 98, 97, 94, 1.9, 1, ''], ['S3', 3.4, 97, 95, 92, 1.8, 2, ''], ['S4', 2.9, 98, 96, 94, 1.9, 1, '']],
      why: 'Nothing is wrong with the duplicate figure. In amplicon assays every read from an amplicon starts and stops where the primers dictate (Jennings 2017), so position-based duplicate marking cannot separate copies of one molecule from separate molecules. A high figure is built in. If you need to know library complexity, the guideline suggests dilution experiments or UMIs. The other columns are consistent across samples. The trap is to repeat good libraries because of a number that means little for this design.' },
    { title: 'Run 3', kind: 'Hybrid-capture panel with UMIs, low-input specimens', ans: 'complex',
      rows: [['S1', 9.0, 97, 68, 24, 1.5, 1, ''], ['S2', 8.7, 97, 70, 27, 1.6, 1, ''], ['S3', 9.2, 96, 66, 71, 1.8, 1, 'Low yield before PCR; extra PCR cycles added. Estimated library size about several-fold smaller than that of S1 (the lesson\'s reading of the table, not a computed value)'], ['S4', 8.8, 97, 69, 26, 1.5, 1, '']],
      why: 'S3 reads a lot of the same molecules. Capture shearing normally gives diverse start and stop positions, so a 71% duplicate rate with a small estimated library size points to too few starting molecules, here with extra amplification to compensate. Raw depth then overstates the number of independent molecules read. The guideline links small samples to stochastic bias for low-fraction variants (Jennings 2017); Picard reports the unique-molecule estimate as ESTIMATED_LIBRARY_SIZE. Next step: judge sensitivity on unique-molecule depth, and consider whether the specimen allows a repeat with more input.' },
    { title: 'Run 4', kind: 'Pooled capture panel, combinatorial indexes, patterned flow cell', ans: 'xtalk',
      rows: [['S1', 9.1, 97, 70, 23, 1.5, 1, 'Variant V at 41%'], ['S2', 8.8, 97, 71, 22, 1.6, 1, 'Variant V at 0.4%; no other support'], ['S3', 9.0, 97, 69, 24, 1.5, 1, ''], ['NTC', 0.02, 90, 65, 20, 1.9, 1, 'Reads carry S1 variants; if all index pairs are in use, swaps cannot be seen with this design']],
      why: 'The low-level V in S2 matches a variant that is abundant in S1 from the same pool, and the no-template control holds reads that carry S1 variants. That pattern fits index cross-talk. With combinatorial indexes a swapped read is a valid pair for another sample, so it cannot be flagged if all index pairs on the plate are assigned to samples. Sequencing the NTC to look for swapped reads is the lesson\'s own inference; the guideline describes the NTC as a check for carryover during amplification and says it need not be sequenced (Jennings 2017). Studies on patterned flow cells report swapping in all runs studied, at 0.2 to 6% of reads, and unique dual indexes let swapped reads be flagged and filtered (Costello 2018; MacConaill 2018). Next step: do not report V in S2 without confirmation, and move to unique dual indexes. This is not proof; confirm by repeat or another method.' },
    { title: 'Run 5', kind: 'Amplicon panel, four unrelated samples', ans: 'gc',
      rows: [['S1', 3.1, 98, 96, 92, 3.4, 1, 'Same 4 amplicons below 20x'], ['S2', 3.3, 98, 97, 93, 3.6, 1, 'Same 4 amplicons below 20x'], ['S3', 3.0, 97, 95, 92, 3.3, 2, 'Same 4 amplicons below 20x'], ['S4', 3.2, 98, 96, 93, 3.5, 1, 'Same 4 amplicons below 20x']],
      why: 'Fold-80 is high in every sample, and the same four amplicons fail every time. A problem shared by unrelated samples is a design or chemistry effect, not a sample effect. The guideline says amplification works less well for GC-rich or repetitive regions, (Jennings 2017). Separately, PCR during Illumina library preparation was a principal source of GC-related bias in one study (Aird 2011), which supports only the general point that PCR biases GC content, not a claim about multiplex primer pools. Next step: look at the GC content of the four targets, rebalance or redesign those primers, and plan backup testing by another method for any region below the depth set in validation.' },
    { title: 'Run 6', kind: 'Amplicon panel, four samples', ans: 'dropout',
      rows: [['S1', 3.2, 98, 96, 93, 1.9, 1, ''], ['S2', 3.1, 98, 96, 92, 1.9, 1, ''], ['S3', 3.3, 98, 96, 93, 2.1, 1, 'Amplicon 9: depth 8% of median. Variant in it reads 99% (expected near 50%)'], ['S4', 3.0, 98, 97, 94, 1.9, 1, '']],
      why: 'One amplicon in one sample is nearly empty, and the variant inside it reads close to homozygous. A variant in a primer site can stop the primer binding so one allele is lost, which lowers coverage and can mislead the allele fraction (Jennings 2017). The other samples are normal, so the design is fine for them. Next step: look for a variant under the primer site, then retest that region with a different primer set or another method before reporting a zygosity or allele fraction.' },
    { title: 'Run 7', kind: 'Hybrid-capture panel, four samples', ans: 'dimer',
      rows: [['S1', 8.0, 97, 70, 22, 1.5, 1, ''], ['S2', 8.2, 61, 68, 23, 1.6, 18, 'Sharp peak below the expected size range on the trace'], ['S3', 7.9, 97, 71, 21, 1.5, 2, ''], ['S4', 8.1, 97, 69, 22, 1.5, 1, '']],
      why: 'S2 has a low mapped share and a large adapter-dimer peak on its trace. Adapter dimers sequence efficiently and can fill a large part of the data (Jennings 2017), so reads are wasted on molecules with no insert. Among the reads that do map, on-target is normal, which fits dimers rather than a capture problem. Next step: check how the dimers got into the pool, clean up the library, and re-pool by usable molecules rather than total DNA.' }
  ];

  function diagnose(host) {
    var cur = 0, firstTry = {}, solved = {}, d = document.createElement('div');
    d.className = 'm10-box';
    d.innerHTML = '<h3>Run diagnosis</h3><div class="m10-tabs" id="m10-tabs" role="group" aria-label="Choose a run"></div><div id="m10-run"></div><p class="m10-score" id="m10-sc" aria-live="polite"></p>';
    host.appendChild(d);
    var tabs = d.querySelector('#m10-tabs'), run = d.querySelector('#m10-run'), sc = d.querySelector('#m10-sc');

    function drawTabs() {
      tabs.innerHTML = RUNS.map(function (r, i) {
        return '<button type="button" data-t="' + i + '" aria-pressed="' + (i === cur) + '"' + (solved[i] ? ' class="m10-done"' : '') + '>' + esc(r.title) + (solved[i] ? ' ✓' : '') + '</button>';
      }).join('');
    }
    function drawRun() {
      var r = RUNS[cur];
      run.innerHTML = '<p class="m10-brief"><strong>' + esc(r.title) + '.</strong> ' + esc(r.kind) + '. Synthetic values.</p>' +
        '<div class="m10-tabw"><table class="m10-tab"><caption class="sr-only" style="position:absolute;left:-9999px">' + esc(r.title) + ' quality table</caption><thead><tr>' + HEAD.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        r.rows.map(function (row) { return '<tr>' + row.map(function (v, k) { return k === 0 ? '<th scope="row">' + esc(v) + '</th>' : '<td>' + esc(v === '' ? '' : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
        '<fieldset class="m10-rad"><legend><strong>Most likely problem</strong></legend>' +
        DX.map(function (x) { return '<label><input type="radio" name="m10-dx" value="' + x[0] + '"><span>' + esc(x[1]) + '</span></label>'; }).join('') + '</fieldset>' +
        '<p><button type="button" class="btn primary" id="m10-go">Check my answer</button></p><div class="m10-out" id="m10-fb" aria-live="polite"></div>';
    }
    function score() {
      var n = Object.keys(firstTry).length, ok = RUNS.filter(function (r, i) { return firstTry[i] === true; }).length;
      sc.textContent = n ? 'First-try matches: ' + ok + ' of ' + n + ' runs attempted (' + RUNS.length + ' in total).' : '';
    }
    function show(i) { cur = i; drawTabs(); drawRun(); }

    tabs.addEventListener('click', function (e) { var b = e.target.closest('button[data-t]'); if (b) show(+b.getAttribute('data-t')); });
    run.addEventListener('click', function (e) {
      if (e.target.id !== 'm10-go') return;
      var pick = run.querySelector('input[name="m10-dx"]:checked'), fb = run.querySelector('#m10-fb');
      if (!pick) { fb.textContent = 'Choose one option first.'; return; }
      var r = RUNS[cur], good = pick.value === r.ans;
      if (!(cur in firstTry)) firstTry[cur] = good;
      if (good) { solved[cur] = true; drawTabs(); }
      fb.innerHTML = good ? '<span class="m10-tag good">Matches</span>' + esc(r.why) :
        '<span class="m10-tag warn">Not the best fit</span>Look again at which row, column or sample differs, and whether the pattern is one library, the whole run or the design. Then try another option.';
      score();
    });
    show(0);
  }

  window.LESSON_WIDGETS = { chooser: function (host) { chooser(host); }, diagnose: function (host) { diagnose(host); } };
})();
