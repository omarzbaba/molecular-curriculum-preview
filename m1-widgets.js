/* M1 widgets: the specimen desk. Five invented requests; the learner picks the specimen, the tube or fixative,
   the timing and any handling, then sees a verdict and what each wrong choice does.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Invented teaching values only; no patient data.
   Grades: 2 = fits the rules, 1 = acceptable with a comment, 0 = unacceptable. Notes name the rule (R1 to R10) in the lesson's rules table. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.m1tab{width:100%;border-collapse:collapse;font-size:14px;max-width:72ch}' +
    '.m1tab th,.m1tab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.m1tab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.m1-desk{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface);margin-bottom:18px}' +
    '.m1-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}' +
    '.m1-tabs button{min-height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);font:600 14px var(--font-body);cursor:pointer}' +
    '.m1-tabs button[aria-pressed="true"]{border-color:var(--text);border-width:2px}' +
    '.m1-tabs .m1-done{color:var(--good)}' +
    '.m1-req{font-size:15px;margin:0 0 12px}' +
    '.m1-grid{display:grid;gap:10px 16px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin:12px 0}' +
    '.m1-grid label{display:grid;gap:4px;font-size:13px;color:var(--muted)}' +
    '.m1-grid select{min-height:44px;font:600 15px var(--font-body);padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);max-width:100%}' +
    '.m1-act{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:12px 0}' +
    '.m1-out{margin-top:8px}' +
    '.m1-verdict{font:600 20px var(--font-display);margin:6px 0 8px}' +
    '.m1-list{display:grid;gap:8px;margin:10px 0;padding:0;list-style:none}' +
    '.m1-list li{border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;font-size:15px}' +
    '.m1-list .tag{font-weight:600;font-size:13px;padding:2px 10px;border-radius:999px;border:1px solid var(--line-strong);margin-right:8px;white-space:nowrap}' +
    '.m1-list .tag.good{color:var(--good)}.m1-list .tag.warn{color:var(--warn)}.m1-list .tag.bad{color:var(--text);border-color:var(--text);border-width:2px}' +
    '.m1-list .f{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}' +
    '.m1-sim{border-left:3px solid var(--line-strong);padding:6px 14px;font-size:14px;color:var(--muted);margin:10px 0}' +
    '.m1-best{font-size:14px;margin-top:10px}';
  document.head.appendChild(style);

  /* ---------- time and handling option sets reused across requests ---------- */
  var T_FIX = [
    { t: 'Into formalin straight after collection', g: 2, n: 'Prompt fixation limits cold ischemia (R1).' },
    { t: 'Held unfixed on the bench overnight', g: 0, n: 'Time before fixation changes the tissue and its nucleic acids. Fix as soon as possible (R1).', s: 'Synthetic illustration: low DNA yield and short fragments. The panel may fail, or return "no variant detected" when a variant was there.' }
  ];
  var T_PLASMA_EDTA = [
    { t: 'Plasma separated within 30 minutes', g: 2, n: 'The ideal start of processing (R7).' },
    { t: 'Plasma separated within 4 hours', g: 1, n: 'Acceptable under this lesson\'s teaching convention of 4 hours, which is not a sourced limit. The ideal is 30 minutes (R7).' },
    { t: 'Plasma separated after 24 hours', g: 0, n: 'Past the 4-hour teaching convention (R7). In one small study, EDTA tubes held 24 hours at 4 °C gave a higher cfDNA yield, which the authors link to white-cell lysis. Extending that to room temperature, and to a diluted tumor fraction, is this lesson\'s inference.', s: 'Synthetic illustration: a variant at 0.5% in the fresh sample would read near 0.1% after dilution with normal DNA, and a true positive can fall under the detection limit.' },
    { t: 'Plasma separated after 3 days', g: 0, n: 'Far past the teaching convention for an EDTA tube, and not tested in the cited study. Genomic DNA from lysed cells swamping the tumor signal is an inference (R7).', s: 'Synthetic illustration: the tumor signal is diluted well below the detection limit.' }
  ];

  /* ---------- the five requests ---------- */
  var CASES = [
    {
      id: 'A', tab: 'A. BCR::ABL1 blood',
      req: 'Request A. Test: BCR::ABL1 quantitative RT-PCR on the International Scale. Reason: routine 6-month monitoring of a patient with chronic myeloid leukemia on treatment (synthetic). Choose what the laboratory should receive.',
      cLabel: 'Tube or fixative', tLabel: 'Delivery time',
      specs: [
        { t: 'Peripheral blood', g: 2, n: 'Blood leukocytes are the RNA source for monitoring (R6).',
          cons: [
            { t: 'EDTA tube', g: 2, n: 'Anticoagulated blood without heparin (R5, R6).' },
            { t: 'Sodium heparin tube', g: 0, n: 'Heparin interferes with PCR, and the ELN text asks for non-heparin anticoagulation (R5, R6).', s: 'Synthetic illustration: the control gene fails to amplify and the report reads "invalid, recollect".' },
            { t: 'Plain serum tube', g: 0, n: 'Serum removes the leukocytes. The assay needs RNA from total leukocytes (R6).', s: 'Synthetic illustration: very little RNA, so the report reads "insufficient material".' }
          ],
          times: [
            { t: 'Delivered the same day (under 6 hours)', g: 2, n: 'Inside the ideal window (R6).' },
            { t: 'Delivered next day (about 24 hours)', g: 2, n: 'At the ideal limit of 24 hours (R6).' },
            { t: 'Delivered after about 48 hours', g: 1, n: 'At the outer limit of 48 hours. Accept only with a comment (R6).' },
            { t: 'Delivered after 5 days at room temperature', g: 0, n: 'Past the 48-hour limit. RNA is the fragile analyte (R6).', s: 'Synthetic illustration: a low control-gene count, and a falsely low or failed BCR::ABL1 value that could be mistaken for response.' }
          ] },
        { t: 'Plasma', g: 0, n: 'Plasma carries cell-free DNA, not the leukocyte RNA this assay measures (R6).',
          cons: [{ t: 'EDTA tube', g: 2, n: 'The tube is fine, but the fraction is wrong (R5).' }],
          times: [{ t: 'Delivered the same day', g: 2, n: 'Timing is fine, but it cannot rescue the wrong specimen.' }] },
        { t: 'Bone marrow core biopsy', g: 0, n: 'The ELN laboratory text describes blood for monitoring, and decalcified tissue gives poor RNA (R2, R6).',
          cons: [
            { t: 'Formalin, then hydrochloric acid decalcification', g: 0, n: 'Acid is the harshest choice (R3), and decalcification costs RNA most (R2).', s: 'Synthetic illustration: no usable RNA, so the control gene fails.' },
            { t: 'Formalin, then EDTA decalcification', g: 1, n: 'The gentlest decalcifier (R3), but RNA recovery is still poor (R2).' }
          ],
          times: [{ t: 'Into formalin straight after collection', g: 2, n: 'Prompt fixation (R1).' }] }
      ]
    },
    {
      id: 'B', tab: 'B. Lung panel, bone',
      req: 'Request B. Test: solid-tumor NGS panel. Reason: lung adenocarcinoma with a vertebral metastasis (synthetic). Two specimens exist: a core biopsy of the vertebra that contains bone, and a cell block from a pleural effusion that a cytotechnologist estimates at about 40% tumor cells.',
      cLabel: 'Fixative and decalcifier', tLabel: 'Time before fixation',
      specs: [
        { t: 'Pleural effusion cell block', g: 2, n: 'No decalcification is needed. Cytology suits most molecular tests when the laboratory has validated it (R9). Record the tumor percentage (R8).',
          cons: [
            { t: '10% neutral buffered formalin cell block', g: 2, n: 'The same FFPE route as tissue (R1).' },
            { t: 'Alcohol-based fixative', g: 1, n: 'Alcohol preserves nucleic acids, but problems have been noted in lung cancer testing. Check your validation (R9).' }
          ],
          times: T_FIX },
        { t: 'Vertebral core biopsy with bone', g: 1, n: 'The tumor is in bone, so decalcification is needed and it costs nucleic acid (R2). Accept with a comment.',
          cons: [
            { t: 'Formalin, then EDTA decalcification', g: 2, n: 'EDTA preserved molecular results best in the studies cited (R3).' },
            { t: 'Formalin, then short formic acid (under 5 cycles of 6 hours)', g: 1, n: 'Short formic acid still allowed detection in one comparison (R3). EDTA is the safer lean.' },
            { t: 'Formalin, then long formic acid (the long-term protocol)', g: 0, n: 'Long formic acid gave false-negative molecular results in one comparison, which shows a risk. Grading it as unacceptable is this lesson\'s convention (R3).', s: 'Synthetic illustration: DNA that barely amplifies, and a panel that reads "no variant detected" even though a variant is present.' },
            { t: 'Formalin, then hydrochloric acid', g: 0, n: 'Hydrochloric acid gave false-negative molecular results in one comparison, which shows a risk. Grading it as unacceptable is this lesson\'s convention (R3).', s: 'Synthetic illustration: DNA that barely amplifies, and a panel that reads "no variant detected" even though a variant is present.' }
          ],
          times: T_FIX }
      ]
    },
    {
      id: 'C', tab: 'C. Colon, tumor percent',
      req: 'Request C. Test: solid-tumor NGS panel. Reason: colorectal adenocarcinoma resection (synthetic). In this laboratory the validated minimum is 20% tumor nuclei (a teaching value; each laboratory sets its own by validation, R8). Two blocks are available.',
      cLabel: 'Fixation history', tLabel: null, eLabel: 'Handling',
      specs: [
        { t: 'Block A: about 10% tumor nuclei, scattered through inflamed stroma', g: 1, n: 'Below the minimum as received, so it needs a plan (R8).',
          cons: [
            { t: 'Neutral buffered formalin, processed routinely', g: 2, n: 'The validated route (R1, R9).' },
            { t: 'Frozen first, then thawed into formalin', g: 0, n: 'Fixed tissue that was frozen first is not advised (R2).', s: 'Synthetic illustration: fragmented DNA and low yield.' },
            { t: 'Metal-based fixative', g: 0, n: 'Heavy-metal fixation is an interfering substance that must be addressed in validation, and this laboratory has not validated it (R9).', s: 'Synthetic illustration: amplification inhibited and the run fails.' }
          ],
          extras: [
            { t: 'Extract the whole section', g: 0, n: 'About 10% tumor is below the 20% minimum, and samples below the cutoff are unacceptable (R8). For scale, a heterozygous variant would then sit near 5% allele fraction (simple arithmetic).', s: 'Synthetic illustration: "no variant detected" with too little tumor to exclude one. A possible false negative.' },
            { t: 'Macrodissect the marked tumor area', g: 1, n: 'Enrichment is recommended (R8), but scattered tumor limits what it can do. Re-estimate after dissection and compare it with the minimum.' },
            { t: 'Ask a second pathologist to re-estimate, then choose between macrodissection, recut or rejection', g: 2, n: 'Estimates vary between observers and small inflammatory cells hide in tumor (R8). A second look costs little.' }
          ] },
        { t: 'Block B: about 55% tumor nuclei in one compact area', g: 2, n: 'Above the minimum (R8).',
          cons: [
            { t: 'Neutral buffered formalin, processed routinely', g: 2, n: 'The validated route (R1, R9).' },
            { t: 'Frozen first, then thawed into formalin', g: 0, n: 'Fixed tissue that was frozen first is not advised (R2).', s: 'Synthetic illustration: fragmented DNA and low yield.' },
            { t: 'Metal-based fixative', g: 0, n: 'Heavy-metal fixation is an interfering substance that must be addressed in validation, and this laboratory has not validated it (R9).', s: 'Synthetic illustration: amplification inhibited and the run fails.' }
          ],
          extras: [
            { t: 'Extract the whole section and record no tumor percentage', g: 1, n: 'It passes the minimum, but the tumor percentage should be recorded and stated in the report (R8).' },
            { t: 'Extract the whole section and record the tumor percentage', g: 2, n: 'Passes the minimum and the estimate is on the record (R8).' },
            { t: 'Macrodissect the marked area and record the tumor percentage', g: 2, n: 'Also fine. The pathologist marks the area (R8).' }
          ] }
      ]
    },
    {
      id: 'D', tab: 'D. Cell-free DNA',
      req: 'Request D. Test: tumor-specific mutation detection in cell-free DNA. Reason: treatment monitoring of a solid tumor (synthetic). The tumor DNA is expected to be a small fraction of the cell-free DNA.',
      cLabel: 'Tube', tLabel: 'Time before plasma is separated',
      specs: [
        { t: 'Plasma from anticoagulated blood', g: 2, n: 'Plasma is preferred to serum for cfDNA (R7).',
          cons: [
            { t: 'K2-EDTA tube', g: 2, n: 'The usual tube for plasma (R5, R7).', times: T_PLASMA_EDTA },
            { t: 'Lithium-heparin tube', g: 0, n: 'Heparin and lithium inhibit PCR (R5).', s: 'Synthetic illustration: PCR inhibition, so a failed run or a falsely low mutant signal.',
              times: [{ t: 'Plasma separated within 30 minutes', g: 2, n: 'Fast handling cannot undo the inhibitor.' }] },
            { t: 'Cell-stabilizing cfDNA tube', g: 2, n: 'Built to keep white cells intact during delays. Use it only as your laboratory validated it (R7).',
              times: [
                { t: 'Plasma separated within 4 hours', g: 2, n: 'Well inside any stabilizer window (R7).' },
                { t: 'Plasma separated after 3 days at room temperature', g: 1, n: 'Within the 14 days that one study cites from other work, but the request does not say this tube was validated for 3 days, so accept with a comment. Confirm the maker\'s limit and your own validation (R7).' },
                { t: 'Plasma separated after 3 weeks at room temperature', g: 0, n: 'Beyond the 14-day period reported and not validated (R7).', s: 'Synthetic illustration: genomic DNA release after the stabilizer limit dilutes the tumor signal.' }
              ] }
          ] },
        { t: 'Serum', g: 0, n: 'Clotting lyses cells and adds genomic DNA, and serum is less suitable (R7).',
          cons: [{ t: 'Plain serum tube', g: 1, n: 'The tube is standard for serum, which is the problem (R7).', s: 'Synthetic illustration: normal DNA from the clot dilutes the tumor fraction below the detection limit.' }],
          times: [{ t: 'Serum separated within 4 hours', g: 1, n: 'Timing cannot undo the dilution from clotting (R7).' }] },
        { t: 'DNA from the white-cell layer (buffy coat)', g: 0, n: 'This is mostly normal white-cell DNA. It serves as a germline reference, not as circulating tumor DNA (R7).',
          cons: [{ t: 'K2-EDTA tube', g: 2, n: 'The tube is fine, but the fraction is wrong (R5).' }],
          times: [{ t: 'Separated within 4 hours', g: 2, n: 'Timing is fine, but it cannot rescue the wrong fraction.' }] }
      ]
    },
    {
      id: 'E', tab: 'E. Marrow panel',
      req: 'Request E. Test: myeloid mutation panel by NGS. Reason: unexplained cytopenia, suspected myelodysplastic neoplasm (synthetic). A marrow aspirate and a trephine core are both available, and flow cytometry data exist for the aspirate.',
      cLabel: 'Tube or fixative', tLabel: 'Timing',
      specs: [
        { t: 'Bone marrow aspirate', g: 2, n: 'Blood or marrow is a validated specimen family, and no decalcification is needed (R9, R3). The proportion of neoplastic cells (for example blasts) comes from flow cytometry or a differential, not from a section (R10). It is not the mutated-cell fraction, which comes from the sequencing data (lesson inference).',
          cons: [
            { t: 'EDTA tube', g: 2, n: 'Right anticoagulant for PCR-based steps (R5).' },
            { t: 'Sodium heparin tube', g: 1, n: 'Heparin interfered with PCR when heparinized blood was the template, but extraction methods differ from that setup, so accept with a comment and follow your validation (R5, a lesson convention for DNA panels). A karyotype has its own tube rules.', s: 'Synthetic illustration: if the extraction does not remove it, reduced amplification, so a failed library or a missed low-level variant.' }
          ],
          times: [
            { t: 'Delivered the same day', g: 2, n: 'No stability limit is sourced for marrow DNA, so fast delivery is the safe path.' },
            { t: 'Delivered the next day', g: 1, n: 'No stability limit for marrow DNA is sourced in this lesson. Check your validated limit, and add a comment.' },
            { t: 'Left at room temperature over a weekend', g: 0, n: 'No stability for this is sourced here, and a laboratory rejects conditions its validation does not cover (R9).', s: 'Synthetic illustration: degraded DNA and an uncertain result. A laboratory would normally recollect.' }
          ] },
        { t: 'Bone marrow trephine core', g: 1, n: 'Decalcification is needed and costs nucleic acid (R2). Usable with a comment when the aspirate is not available.',
          cons: [
            { t: 'Formalin, then EDTA decalcification', g: 2, n: 'EDTA gave better DNA yield and integrity in marrow biopsies (R3).' },
            { t: 'Formalin, then short formic acid', g: 1, n: 'Short formic acid still allowed detection in one comparison (R3).' },
            { t: 'Formalin, then hydrochloric acid', g: 0, n: 'Hydrochloric acid gave poorer DNA and false-negative results in the cited comparisons, which shows a risk. Grading it as unacceptable is this lesson\'s convention (R3).', s: 'Synthetic illustration: damaged DNA and a panel that reads "no variant detected" when a variant was there.' }
          ],
          times: T_FIX }
      ]
    }
  ];

  var VERDICT = { 0: { cls: 'bad', head: 'Reject, and ask for a recollection or a recut', tag: 'Unacceptable' }, 1: { cls: 'warn', head: 'Accept with a comment on the report', tag: 'With a comment' }, 2: { cls: 'good', head: 'Accept', tag: 'Fits the rules' } };

  /* best choice: highest grade, first listed on a tie */
  function best(list) { var b = list[0]; list.forEach(function (o) { if (o.g > b.g) b = o; }); return b; }
  function bestSet(c) {
    var sp = best(c.specs), parts = [sp.t], co = best(sp.cons); parts.push(co.t);
    var tm = co.times || sp.times; if (tm) parts.push(best(tm).t);
    if (sp.extras) parts.push(best(sp.extras).t);
    return parts;
  }

  function specdesk(host) {
    var cur = 0, done = {}, st = { s: '', c: '', t: '', e: '' };
    var d = document.createElement('div'); d.className = 'm1-desk'; host.appendChild(d);

    function opts(list, sel, blank) {
      return '<option value="">' + esc(blank) + '</option>' + list.map(function (o, i) { return '<option value="' + i + '"' + (String(i) === String(sel) ? ' selected' : '') + '>' + esc(o.t) + '</option>'; }).join('');
    }
    function pick() {
      var c = CASES[cur], sp = st.s === '' ? null : c.specs[+st.s];
      var co = sp && st.c !== '' ? sp.cons[+st.c] : null;
      var tl = co ? (co.times || sp.times) : (sp ? sp.times : null);
      return { c: c, sp: sp, co: co, tl: tl, tm: tl && st.t !== '' ? tl[+st.t] : null, ex: sp && sp.extras && st.e !== '' ? sp.extras[+st.e] : null };
    }
    function paint(keepOut) {
      var p = pick(), c = p.c;
      var tabs = CASES.map(function (x, i) {
        return '<button type="button" data-case="' + i + '" aria-pressed="' + (i === cur) + '"' + (done[x.id] ? ' aria-label="' + esc(x.tab) + ', accepted"' : '') + '>' + (done[x.id] ? '<span class="m1-done" aria-hidden="true">✓ </span>' : '') + esc(x.tab) + '</button>';
      }).join('');
      var html = '<div class="m1-tabs" role="group" aria-label="Requests">' + tabs + '</div><p class="m1-req">' + esc(c.req) + '</p><div class="m1-grid">' +
        '<label>Specimen<select data-f="s">' + opts(c.specs, st.s, 'Choose a specimen') + '</select></label>';
      if (p.sp) {
        html += '<label>' + esc(c.cLabel) + '<select data-f="c">' + opts(p.sp.cons, st.c, 'Choose one') + '</select></label>';
        if (p.tl && c.tLabel) html += '<label>' + esc(c.tLabel) + '<select data-f="t">' + opts(p.tl, st.t, 'Choose one') + '</select></label>';
        if (p.sp.extras) html += '<label>' + esc(c.eLabel) + '<select data-f="e">' + opts(p.sp.extras, st.e, 'Choose one') + '</select></label>';
      }
      html += '</div>';
      var ready = p.sp && p.co && (!(p.tl && c.tLabel) || p.tm) && (!p.sp.extras || p.ex);
      html += '<div class="m1-act"><button type="button" class="btn primary" data-check ' + (ready ? '' : 'disabled') + '>Check my choices</button><button type="button" class="btn ghost" data-reset>Start this request again</button></div>' +
        '<div class="m1-out" id="m1-out" aria-live="polite">' + (keepOut || '') + '</div>';
      d.innerHTML = html;
    }

    function verdict(p) {
      var c = p.c, items = [['Specimen', p.sp], [c.cLabel, p.co]];
      if (p.tm) items.push([c.tLabel, p.tm]);
      if (p.ex) items.push([c.eLabel, p.ex]);
      var worst = 2; items.forEach(function (it) { if (it[1].g < worst) worst = it[1].g; });
      var v = VERDICT[worst], sims = items.filter(function (it) { return it[1].s; });
      var html = '<p class="m1-verdict">' + esc(v.head) + '</p><ul class="m1-list">' + items.map(function (it) {
        var g = it[1].g, vv = VERDICT[g];
        return '<li><span class="f">' + esc(it[0]) + '</span><span class="tag ' + vv.cls + '">' + esc(vv.tag) + '</span>' + esc(it[1].t) + '<br>' + esc(it[1].n) + '</li>';
      }).join('') + '</ul>';
      if (sims.length) html += sims.map(function (it) { return '<p class="m1-sim">' + esc(it[1].s) + '</p>'; }).join('');
      if (worst < 2) html += '<p class="m1-best"><strong>A set the rules accept without a comment:</strong> ' + bestSet(c).map(esc).join('; ') + '.</p>';
      else html += '<p class="m1-best">Nothing to flag. Try another request, or change one choice to see what it does.</p>';
      if (worst >= 1) done[c.id] = true;
      return html;
    }

    d.addEventListener('change', function (e) {
      var f = e.target.getAttribute('data-f'); if (!f) return;
      st[f] = e.target.value;
      if (f === 's') { st.c = ''; st.t = ''; st.e = ''; }
      if (f === 'c') { st.t = ''; }
      paint();
      var el = d.querySelector('[data-f="' + f + '"]'); if (el) el.focus();
    });
    d.addEventListener('click', function (e) {
      var tb = e.target.closest('[data-case]');
      if (tb) { cur = +tb.getAttribute('data-case'); st = { s: '', c: '', t: '', e: '' }; paint(); return; }
      if (e.target.closest('[data-reset]')) { st = { s: '', c: '', t: '', e: '' }; paint(); return; }
      var ck = e.target.closest('[data-check]');
      if (ck && !ck.disabled) { var html = verdict(pick()); paint(html); var o = d.querySelector('#m1-out'); if (o && o.scrollIntoView) o.scrollIntoView({ block: 'nearest' }); }
    });
    paint();
  }

  window.LESSON_WIDGETS = { specdesk: function (host) { specdesk(host); } };
})();
