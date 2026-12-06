/* Reviewer walkthrough widgets: (1) the live list of built lessons, computed from the portal's own data;
   (2) a small review tracker that saves in this browser only and can be copied as plain text.
   Plugs into the lesson engine through window.LESSON_WIDGETS. Style prefix rv-. No patient data; nothing is sent anywhere. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var KEY = 'mpp.review.v1';
  var PRIORITY = ['F2', 'F3', 'M3', 'D1'];
  var GROUP_NAMES = { F: 'Foundations', M: 'Methods', D: 'Data to decision', S: 'Solid tumor', H: 'Hematologic', G: 'Constitutional', X: 'Other applications', L: 'Laboratory practice', K: 'Capstones' };
  var VERDICTS = [['', 'Not reviewed'], ['ok', 'Accurate as written'], ['minor', 'Needs minor changes'], ['major', 'Needs substantial changes'], ['skip', 'Skip or remove']];

  var style = document.createElement('style');
  style.textContent =
    '.mstab{width:100%;border-collapse:collapse;font-size:14px;max-width:72ch}' +
    '.mstab th,.mstab td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.mstab th{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}' +
    '.rv-sum{font:600 15px var(--font-body);margin:0 0 14px}' +
    '.rv-grp{margin:0 0 16px}.rv-grp h3{font:600 13px var(--font-body);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:0 0 8px}' +
    '.rv-chips{display:flex;flex-wrap:wrap;gap:8px}' +
    '.rv-chip{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line-strong);text-decoration:none;font:500 14px var(--font-body);color:var(--text);background:var(--surface)}' +
    '.rv-chip b{font-weight:700;margin-right:6px}.rv-chip:hover{background:var(--surface-2)}.rv-chip:focus-visible{outline:2px solid var(--focus);outline-offset:2px}' +
    '.rv-chip.todo{border-style:dashed;color:var(--muted);background:transparent;pointer-events:none}' +
    '.rv-row{border:1px solid var(--line);border-radius:var(--radius-sm);padding:12px 14px;margin:10px 0;background:var(--surface);max-width:72ch}' +
    '.rv-row h3{font:600 15px var(--font-body);margin:0 0 8px}.rv-row h3 a{color:inherit}' +
    '.rv-row label{display:block;font-size:13px;color:var(--muted);margin:8px 0 4px}' +
    '.rv-row select,.rv-row textarea{width:100%;font:15px var(--font-body);color:var(--text);background:var(--bg);border:1px solid var(--line-strong);border-radius:10px;padding:10px;min-height:44px}' +
    '.rv-row textarea{min-height:76px;resize:vertical}' +
    '.rv-row select:focus-visible,.rv-row textarea:focus-visible{outline:2px solid var(--focus);outline-offset:2px}' +
    '.rv-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:14px 0}' +
    '.rv-add{max-width:72ch;margin:14px 0}.rv-add select{width:100%;min-height:44px;font:15px var(--font-body);color:var(--text);background:var(--bg);border:1px solid var(--line-strong);border-radius:10px;padding:0 10px}';
  document.head.appendChild(style);

  function mods() { return (window.CURRICULUM && window.CURRICULUM.mods) || []; }
  function builtIds() { return (window.Proto && window.Proto.built) || []; }
  function titleOf(id) { var m = mods().filter(function (x) { return x[0] === id; })[0]; return m ? ((window.Proto.titles && window.Proto.titles[id]) || m[1]) : id; }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ignore */ } }

  function builtWidget(host) {
    var built = builtIds(), all = mods();
    var html = '<p class="rv-sum">' + built.length + ' of ' + all.length + ' modules are built and open.</p>';
    Object.keys(GROUP_NAMES).forEach(function (g) {
      var inG = all.filter(function (m) { return m[0].charAt(0) === g; });
      if (!inG.length) { return; }
      var b = inG.filter(function (m) { return built.indexOf(m[0]) > -1; });
      html += '<section class="rv-grp"><h3>' + esc(GROUP_NAMES[g]) + ' · ' + b.length + ' of ' + inG.length + '</h3><div class="rv-chips">' +
        inG.map(function (m) {
          var id = m[0];
          return built.indexOf(id) > -1
            ? '<a class="rv-chip" href="' + id.toLowerCase() + '.html"><b>' + id + '</b>' + esc(titleOf(id)) + '</a>'
            : '<span class="rv-chip todo" aria-label="' + id + ' not built yet"><b>' + id + '</b>not built</span>';
        }).join('') + '</div></section>';
    });
    host.innerHTML = html;
  }

  function trackerWidget(host) {
    var data = load(), shown = PRIORITY.slice();
    Object.keys(data).forEach(function (id) { if (shown.indexOf(id) < 0 && (data[id].v || data[id].n)) { shown.push(id); } });

    function row(id) {
      var d = data[id] || {};
      return '<div class="rv-row" data-id="' + id + '"><h3><a href="' + id.toLowerCase() + '.html">' + id + ' · ' + esc(titleOf(id)) + '</a></h3>' +
        '<label for="v-' + id + '">Verdict</label><select id="v-' + id + '" data-k="v">' +
        VERDICTS.map(function (v) { return '<option value="' + v[0] + '"' + (d.v === v[0] ? ' selected' : '') + '>' + v[1] + '</option>'; }).join('') + '</select>' +
        '<label for="n-' + id + '">What to change (optional)</label><textarea id="n-' + id + '" data-k="n">' + esc(d.n || '') + '</textarea></div>';
    }
    function render() {
      var others = builtIds().filter(function (id) { return shown.indexOf(id) < 0; });
      host.innerHTML = '<div id="rv-rows">' + shown.map(row).join('') + '</div>' +
        '<div class="rv-add"><label class="meta small" for="rv-more">Review another lesson</label><select id="rv-more"><option value="">Choose a lesson…</option>' +
        others.map(function (id) { return '<option value="' + id + '">' + id + ' · ' + esc(titleOf(id)) + '</option>'; }).join('') + '</select></div>' +
        '<div class="rv-actions"><button type="button" class="btn primary" id="rv-copy">Copy my notes</button><button type="button" class="btn ghost" id="rv-clear">Clear all notes</button><span class="meta small" id="rv-msg" role="status"></span></div>';
    }
    function notesText() {
      var lines = ['Review notes on the molecular pathology curriculum prototype', ''];
      var any = false;
      Object.keys(data).sort().forEach(function (id) {
        var d = data[id]; if (!d || (!d.v && !(d.n || '').trim())) { return; }
        any = true;
        var label = (VERDICTS.filter(function (v) { return v[0] === d.v; })[0] || ['', 'Not reviewed'])[1];
        lines.push(id + ' · ' + titleOf(id) + ': ' + label + ((d.n || '').trim() ? '\n   ' + d.n.trim().replace(/\n/g, '\n   ') : ''));
      });
      return any ? lines.join('\n') : '';
    }
    function say(t) { var m = host.querySelector('#rv-msg'); if (m) { m.textContent = t; } }

    render();
    host.addEventListener('input', function (e) {
      var row = e.target.closest('.rv-row'); if (!row) { return; }
      var id = row.getAttribute('data-id'), k = e.target.getAttribute('data-k');
      var next = Object.assign({}, data[id] || {}); next[k] = e.target.value;
      data = Object.assign({}, data); data[id] = next; save(data);
    });
    host.addEventListener('change', function (e) {
      if (e.target.id !== 'rv-more' || !e.target.value) { return; }
      shown = shown.concat([e.target.value]); render();
    });
    host.addEventListener('click', function (e) {
      if (e.target.id === 'rv-copy') {
        var t = notesText();
        if (!t) { say('Nothing to copy yet. Pick a verdict or add a note first.'); return; }
        var done = function () { say('Copied. Paste it into your reply.'); };
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, function () { say('Copy was blocked. Select the notes and copy them by hand.'); }); } else { say('Copy is not available here. Select the notes and copy them by hand.'); }
      }
      if (e.target.id === 'rv-clear') {
        if (!window.confirm('Clear all of your review notes in this browser?')) { return; }
        data = {}; save(data); shown = PRIORITY.slice(); render(); say('Notes cleared.');
      }
    });
  }

  window.LESSON_WIDGETS = Object.assign(window.LESSON_WIDGETS || {}, { built: builtWidget, tracker: trackerWidget });
})();
