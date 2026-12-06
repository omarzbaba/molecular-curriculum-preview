/* H2 widgets: BCR::ABL1 monitoring chart and ABL1 mutation picker.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Invented teaching values only; no patient data. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:64ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.mon{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface)}' +
    '.mon-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px}' +
    '.mon-sliders{display:grid;gap:6px 18px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin:12px 0}' +
    '.mon-sliders label{display:grid;gap:0;font-size:13px;color:var(--muted)}' +
    '.mon-sliders label b{color:var(--text);font:600 14px var(--font-mono);font-variant-numeric:tabular-nums}' +
    '.mon-read{display:grid;gap:8px;margin:12px 0;padding:0;list-style:none}' +
    '.mon-read li{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px;font-size:15px}' +
    '.mon-read .tag{font-weight:600;font-size:13px;padding:2px 10px;border-radius:999px;border:1px solid var(--line-strong)}' +
    '.mon-read .tag.good{color:var(--good)}.mon-read .tag.warn{color:var(--warn)}.mon-read .tag.bad{color:var(--text);border-color:var(--text);border-width:2px}' +
    '.mon-lvl{font:600 22px var(--font-display);margin:6px 0 2px}' +
    '.mon svg .mile{fill:var(--bg);stroke:var(--text);stroke-width:1.5}' +
    '.mon svg .lab{fill:var(--muted);font:11px var(--font-body)}' +
    '.pick{border:1px solid var(--line);border-radius:var(--radius);padding:18px;background:var(--surface);margin-bottom:18px}' +
    '.pick select{min-height:44px;font:600 15px var(--font-body);padding:0 12px;border-radius:10px;border:1px solid var(--line-strong);background:var(--bg);color:var(--text);max-width:100%}' +
    '.pick-out{margin-top:12px;font-size:15px}.pick-out ul{margin:8px 0 0;padding-left:20px}';
  document.head.appendChild(style);

  /* ---------- monitoring chart ---------- */
  var TIMES = [3, 6, 12, 18, 24];
  var MS = { 3: { fav: 10, warn: 10 }, 6: { fav: 1, warn: 10 }, 12: { fav: 0.1, warn: 1 } };
  var PRESETS = {
    track: { label: 'On track', v: [8, 0.8, 0.07, 0.03, 0.008] },
    slow: { label: 'Slow start', v: [14, 4, 0.6, 0.15, 0.04] },
    rising: { label: 'Rising again', v: [6, 0.7, 0.05, 0.02, 0.2] }
  };
  var lg = function (p) { return Math.log(p) / Math.LN10; };
  function fmt(p) { return p >= 10 ? p.toFixed(0) : p >= 1 ? p.toFixed(1) : p >= 0.1 ? p.toFixed(2) : p >= 0.01 ? p.toFixed(3) : p.toFixed(4); }

  /* Milestone label per the 2025 ELN table. Returns { cls, text }. */
  function judge(t, p) {
    var m = MS[t]; if (!m) return null;
    if (p <= m.fav) return { cls: 'good', text: '✓ Favorable' };
    if (t === 3) return { cls: 'warn', text: '▲ Warning (unfavorable only if confirmed within 1 to 3 months)' };
    if (p <= m.warn) return { cls: 'warn', text: '▲ Warning' };
    return { cls: 'bad', text: '▲▲ Unfavorable' + (t === 12 && p <= 10 ? ' (1 to 10%: see the ELN text for other considerations)' : '') };
  }
  function level(p) {
    if (p <= 0.01) return 'MR4 or deeper (deep molecular response), provided the control-gene count is adequate';
    if (p <= 0.1) return 'MR3, major molecular response';
    if (p <= 1) return 'MR2';
    return 'Above MR2 (more than 1% IS)';
  }

  function monitor(host) {
    var vals = PRESETS.track.v.slice().map(lg);
    var W = 640, H = 290, X0 = 64, X1 = 612, Y0 = 18, Y1 = 250, TOP = 2, BOT = -4;
    var X = function (m) { return X0 + m / 24 * (X1 - X0); };
    var Y = function (v) { return Y0 + (TOP - v) / (TOP - BOT) * (Y1 - Y0); };
    host.innerHTML = '<div class="mon"><div class="mon-top"><span class="seg" role="group" aria-label="Example patterns">' +
      Object.keys(PRESETS).map(function (k) { return '<button type="button" data-p="' + k + '" aria-pressed="' + (k === 'track') + '">' + PRESETS[k].label + '</button>'; }).join('') + '</span></div>' +
      '<div class="sim-fig"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="" style="width:100%;height:auto"><g id="mo-g"></g></svg></div>' +
      '<div class="mon-sliders">' + TIMES.map(function (t, i) {
        return '<label>Month ' + t + ': <b id="mo-v' + i + '"></b><input type="range" id="mo-s' + i + '" min="-4" max="2" step="0.05" value="' + vals[i] + '" aria-label="BCR::ABL1 percent IS at month ' + t + ', on a log scale"></label>';
      }).join('') + '</div>' +
      '<ul class="mon-read" id="mo-read" aria-live="polite"></ul>' +
      '<p class="mon-lvl" id="mo-lvl"></p><p class="cyc-msg" id="mo-note"></p></div>';
    var $ = function (s) { return host.querySelector(s); };

    function draw() {
      var pts = [{ m: 0, v: 2 }].concat(TIMES.map(function (t, i) { return { m: t, v: vals[i] }; }));
      var g = '', k;
      for (k = TOP; k >= BOT; k--) {
        g += '<line class="grid" x1="' + X0 + '" x2="' + X1 + '" y1="' + Y(k) + '" y2="' + Y(k) + '"/><text class="tick" x="' + (X0 - 8) + '" y="' + (Y(k) + 4) + '" text-anchor="end">' + fmt(Math.pow(10, k)) + '%</text>';
      }
      [[0, 'MR2 ≤1%'], [-1, 'MR3 ≤0.1%'], [-2, 'MR4 ≤0.01%']].forEach(function (l) {
        g += '<line class="thr" x1="' + X0 + '" x2="' + X1 + '" y1="' + Y(l[0]) + '" y2="' + Y(l[0]) + '"/><text class="thr-t" x="' + (X1 - 4) + '" y="' + (Y(l[0]) - 5) + '" text-anchor="end">' + l[1] + '</text>';
      });
      [0, 3, 6, 12, 18, 24].forEach(function (m) { g += '<text class="tick" x="' + X(m) + '" y="272" text-anchor="middle">' + m + '</text>'; });
      g += '<text class="lab" x="' + ((X0 + X1) / 2) + '" y="287" text-anchor="middle">months on treatment</text>';
      [[3, 1], [6, 0], [12, -1]].forEach(function (s) {
        var x = X(s[0]), y = Y(s[1]);
        g += '<polygon class="mile" points="' + x + ',' + (y - 7) + ' ' + (x + 7) + ',' + y + ' ' + x + ',' + (y + 7) + ' ' + (x - 7) + ',' + y + '"/>';
      });
      g += '<path class="curve one" d="' + pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p.m).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join('') + '"/>';
      pts.forEach(function (p) { g += '<circle class="ctdot" cx="' + X(p.m).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="4.5"/>'; });
      $('#mo-g').innerHTML = g;
      $('svg', host).setAttribute('aria-label', 'BCR::ABL1 percent on the International Scale on a log axis, from 100 percent at start to ' + fmt(Math.pow(10, vals[4])) + ' percent at month 24. Diamonds mark the 3, 6 and 12 month milestones.');
    }
    function readout() {
      TIMES.forEach(function (t, i) { $('#mo-v' + i).textContent = fmt(Math.pow(10, vals[i])) + '%'; });
      var html = '';
      [3, 6, 12].forEach(function (t) {
        var p = Math.pow(10, vals[TIMES.indexOf(t)]), j = judge(t, p);
        html += '<li><strong>Month ' + t + '</strong> ' + fmt(p) + '% IS <span class="tag ' + j.cls + '">' + esc(j.text) + '</span></li>';
      });
      for (var i = 1; i < vals.length; i++) {
        if (vals[i] > vals[i - 1] + 0.001) { html += '<li><strong>Rising</strong> value at month ' + TIMES[i] + ' is higher than at month ' + TIMES[i - 1] + '. The ELN recommendations advise more frequent monitoring when levels rise, and an unexplained rise (no dose change or non-adherence) should trigger cytogenetic analysis, kinase-domain mutation testing and consideration of a TKI switch. A single estimate alone should not drive a switch.</li>'; break; }
      }
      $('#mo-read').innerHTML = html;
      var last = Math.pow(10, vals[4]);
      $('#mo-lvl').textContent = 'Month 24: ' + level(last);
      $('#mo-note').textContent = 'MR2 (shorthand for the ≤1% row, equivalent to complete cytogenetic remission), MR3 and MR4 are 2, 3 and 4 logs below the standardized baseline of 100% IS. This chart is an idealized teaching example.';
    }
    function refresh() { draw(); readout(); }
    TIMES.forEach(function (t, i) { $('#mo-s' + i).addEventListener('input', function (e) { vals[i] = +e.target.value; $$p(); refresh(); }); });
    function $$p() { Array.prototype.forEach.call(host.querySelectorAll('[data-p]'), function (b) { b.setAttribute('aria-pressed', 'false'); }); }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]'); if (!b) return;
      vals = PRESETS[b.getAttribute('data-p')].v.map(lg);
      TIMES.forEach(function (t, i) { $('#mo-s' + i).value = vals[i]; });
      $$p(); b.setAttribute('aria-pressed', 'true'); refresh();
    });
    refresh();
  }

  /* ---------- mutation picker: ELN 2025 Table 5, as read on 5 December 2026 ---------- */
  var MUT = [
    { id: 'M244V', tkis: ['Nilotinib', 'Dasatinib', 'Bosutinib', 'Ponatinib'] },
    { id: 'Y253H', tkis: ['Dasatinib', 'Bosutinib', 'Ponatinib', 'Asciminib'] },
    { id: 'E255K/V', tkis: ['Dasatinib', 'Ponatinib', 'Asciminib'] },
    { id: 'V299L', tkis: ['Nilotinib', 'Ponatinib', 'Asciminib'] },
    { id: 'T315I', tkis: ['Ponatinib', 'Asciminib'] },
    { id: 'F317L/V/I/C or T315A', tkis: ['Nilotinib', 'Bosutinib', 'Ponatinib', 'Asciminib'] },
    { id: 'F359V/I/C', tkis: ['Dasatinib', 'Ponatinib'] },
    { id: 'A337V/T, L340Q, A344P, A433D, G463D/S, P465S/Q, V468F, F497L, I502L/N, V506L/M (myristoyl-pocket region)', tkis: ['Any ATP-competitive TKI. These mutations confer resistance to asciminib.'] },
    { id: 'A mutation that is not in the list', tkis: null }
  ];
  function mutpick(host) {
    var d = document.createElement('div'); d.className = 'pick';
    d.innerHTML = '<label for="mp-sel"><strong>Pick an ABL1 mutation</strong></label><p><select id="mp-sel">' +
      '<option value="">Choose one</option>' + MUT.map(function (m, i) { return '<option value="' + i + '">' + esc(m.id) + '</option>'; }).join('') + '</select></p>' +
      '<div class="pick-out" id="mp-out" aria-live="polite">The list shows the drugs the 2025 ELN table recommends when the mutation is present.</div>';
    host.appendChild(d);
    d.querySelector('#mp-sel').addEventListener('change', function (e) {
      var out = d.querySelector('#mp-out'), m = MUT[e.target.value];
      if (!m) { out.textContent = 'The list shows the drugs the 2025 ELN table recommends when the mutation is present.'; return; }
      out.innerHTML = m.tkis ? '<strong>' + esc(m.id) + '</strong>: recommended in the ELN 2025 table' + '<ul>' + m.tkis.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' :
        'This lesson has no entry for it. Use the current ELN table, the reporting laboratory\'s comment and local expertise.';
    });
  }

  window.LESSON_WIDGETS = { monitor: function (host) { monitor(host); }, mutpick: function (host) { mutpick(host); } };
})();
