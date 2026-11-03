'use strict';
// ---------- teka-teki kata: Tebak Kata, Susun Huruf, Balon Ejaan, Cari Kata, Dikte Lebah, Susun Kalimat ----------

// on-screen QWERTY; onKey('a'..'z' | 'enter' | 'back')
function keyboard(box, onKey, enter = true) {
  const rows = ['qwertyuiop', 'asdfghjkl', (enter ? '>' : '') + 'zxcvbnm<'];
  box.className = 'kb'; box.innerHTML = rows.map(r => '<div class="kr">' + [...r].map(k =>
    k === '>' ? '<button data-k="enter" class="wide">OK</button>' : k === '<' ? '<button data-k="back" class="wide">' + ic('back') + '</button>' : '<button data-k="' + k + '">' + k + '</button>').join('') + '</div>').join('');
  box.onpointerdown = e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; e.preventDefault(); onKey(b.dataset.k); };
  const rank = { none: 0, miss: 1, near: 2, hit: 3 };
  return {
    mark(k, s) { const b = $('[data-k="' + k + '"]', box); if (!b) return; const old = b.dataset.s || 'none'; if (rank[s] > rank[old]) { b.dataset.s = s; } },
    disable(k) { const b = $('[data-k="' + k + '"]', box); if (b) b.disabled = true; },
    reset() { $$('[data-k]', box).forEach(b => { delete b.dataset.s; b.disabled = false; }); }
  };
}
const kbKey = e => e.key === 'Enter' ? 'enter' : e.key === 'Backspace' ? 'back' : /^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey ? e.key.toLowerCase() : null;

defGame({
  id: 'tebak', name: 'Tebak Kata', tag: '6 TEBAKAN', group: 'teka', color: ['#3b82f6', '#1e40af'],
  desc: 'Tebak kata bahasa Inggris dari artinya dalam 6 kali coba. Warna huruf memberi petunjuk.',
  how: ['Ketik tebakan sepanjang kotak, lalu OK / Enter', 'Hijau = huruf & posisi tepat', 'Kuning = huruf ada tapi posisinya lain', 'Abu-abu = huruf tidak ada di kata'],
  start(c) {
    const L = [0, 4, 5, 6][c.diff], ROUNDS = 5;
    let words = pick(ROUNDS, w => w.alpha && w.en.length === L);
    if (words.length < ROUNDS) words = pick(ROUNDS, w => w.alpha && w.en.length === 5);
    let r = 0, w, row, guess, over, rows, kb;
    c.stage.innerHTML = '<div class="wd"><p class="wdh"></p><div class="wdg"></div><div class="kbx"></div></div>';
    const st = c.stage, grid = $('.wdg', st);
    kb = keyboard($('.kbx', st), k => input(k));
    c.key(e => { const k = kbKey(e); if (k) { e.preventDefault(); input(k); } });
    function next() {
      if (r >= words.length) return c.end();
      w = words[r++]; row = 0; guess = ''; over = false; kb.reset(); c.prog(r - 1, words.length);
      const n = w.en.length;
      grid.style.setProperty('--n', n);
      grid.innerHTML = Array.from({ length: 6 }, () => '<div class="wr">' + '<i></i>'.repeat(n) + '</div>').join('');
      rows = $$('.wr', grid); hint();
      if (c.diff === 1) { guess = w.en[0]; paint(); }
    }
    function hint() {
      const n = w.en.length, show = c.diff < 3 || row >= 2;
      $('.wdh', st).innerHTML = 'Kata ' + r + '/' + words.length + ' · ' + n + ' huruf' + (show ? ' · artinya <b>' + esc(w.id) + '</b>' : ' · arti muncul setelah 2 tebakan') + (c.diff === 1 ? ' · diawali huruf <b>' + w.en[0].toUpperCase() + '</b>' : '');
    }
    function paint() { $$('i', rows[row]).forEach((t, i) => { t.textContent = guess[i] || ''; t.classList.toggle('f', !!guess[i]); }); }
    function input(k) {
      if (over) return;
      const n = w.en.length;
      if (k === 'back') { guess = guess.slice(0, -1); paint(); return; }
      if (k === 'enter') {
        if (guess.length < n) { rows[row].classList.remove('shake'); void rows[row].offsetWidth; rows[row].classList.add('shake'); return; }
        return submit();
      }
      if (guess.length < n) { guess += k; SFX.click(); paint(); }
    }
    function submit() {
      const ans = w.en, n = ans.length, res = Array(n).fill('miss'), left = {};
      for (let i = 0; i < n; i++) { if (guess[i] === ans[i]) res[i] = 'hit'; else left[ans[i]] = (left[ans[i]] || 0) + 1; }
      for (let i = 0; i < n; i++) if (res[i] !== 'hit' && left[guess[i]] > 0) { res[i] = 'near'; left[guess[i]]--; }
      $$('i', rows[row]).forEach((t, i) => { setTimeout(() => { t.dataset.s = res[i]; t.classList.add('flip'); kb.mark(guess[i], res[i]); }, i * 110); });
      const won = guess === ans; row++;
      over = true;
      setTimeout(() => {
        if (won) { c.ok(w, (7 - row) * 40 + 20); rows[row - 1].classList.add('win'); say(ans); c.after(1500, next); }
        else if (row >= 6) { c.bad(w); $('.wdh', st).innerHTML = 'Jawabannya <b>' + esc(ans.toUpperCase()) + '</b> = ' + esc(w.id); say(ans); c.after(2200, next); }
        else { over = false; guess = c.diff === 1 ? ans[0] : ''; hint(); paint(); }
      }, n * 110 + 250);
    }
    next();
  }
});

defGame({
  id: 'susun', name: 'Susun Huruf', tag: 'ACAK', group: 'teka', color: ['#eab308', '#a16207'],
  desc: 'Huruf-huruf diacak. Susun kembali menjadi kata bahasa Inggris yang benar sebelum waktu habis.',
  how: ['Ketuk huruf (atau ketik di keyboard) untuk mengisi kotak', 'Ketuk kotak terisi untuk mengembalikan huruf', 'Petunjuk menaruh huruf yang benar (poin berkurang)', 'Dua kali salah, jawaban dibuka'],
  start(c) {
    const len = [null, [3, 6], [4, 8], [5, 11]][c.diff], LIM = [0, 40, 30, 24][c.diff], R = 10;
    const words = pick(R, w => w.alpha && w.en.length >= len[0] && w.en.length <= len[1]);
    let r = 0, w, tiles, slots, tries, hints, left, busy;
    c.stage.innerHTML = '<div class="scr"><p class="scm"></p><div class="slots"></div><div class="tiles"></div><div class="scb"><button class="btn ghost hintb">' + ic('hint') + 'Petunjuk</button><button class="btn ghost clr">' + ic('back') + 'Hapus</button><button class="btn ghost skip">Lewati</button></div></div>';
    const st = c.stage, S = $('.slots', st), T = $('.tiles', st);
    $('.hintb', st).onclick = () => hint(); $('.clr', st).onclick = () => { clear(); }; $('.skip', st).onclick = () => reveal();
    c.key(e => { const k = kbKey(e); if (!k || busy) return; e.preventDefault(); if (k === 'back') { const f = slots.filter(s => s.t).pop(); if (f) unplace(f); } else if (k !== 'enter') { const t = tiles.find(t => !t.used && t.ch === k); if (t) place(t); } });
    c.loop(dt => { if (!w || busy) return; left -= dt; c.setTime(left, 8); if (left <= 0) reveal(); });
    function next() {
      if (r >= words.length) return c.end();
      w = words[r++]; tries = 0; hints = 0; left = LIM; busy = false; c.prog(r - 1, words.length);
      $('.scm', st).innerHTML = 'Kata ' + r + '/' + words.length + ' · artinya <b>' + esc(w.id) + '</b> <button class="link spk">' + ic('sound') + '</button>';
      $('.scm .spk', st).onclick = () => say(w.en);
      let letters = [...w.en];
      if (c.diff === 3) letters.push(...shuffle([...'eatsrnoil'].filter(x => !w.en.includes(x))).slice(0, 2));
      let mix; do { mix = shuffle(letters); } while (mix.join('') === letters.join('') && w.en.length > 1 && new Set(letters).size > 1);
      S.innerHTML = ''; T.innerHTML = '';
      slots = [...w.en].map((_, i) => { const s = el('button', 'slot'); s.i = i; s.onclick = () => { if (s.t && !busy) unplace(s); }; S.appendChild(s); return s; });
      tiles = mix.map(ch => { const t = el('button', 'tile', ch); t.ch = ch; t.onclick = () => { if (!t.used && !busy) place(t); }; T.appendChild(t); return t; });
    }
    function place(t) {
      const s = slots.find(s => !s.t); if (!s) return;
      s.t = t; t.used = true; t.classList.add('used'); s.textContent = t.ch; s.classList.add('f'); SFX.click();
      if (slots.every(s => s.t)) check();
    }
    function unplace(s) { s.t.used = false; s.t.classList.remove('used'); s.t = null; s.textContent = ''; s.classList.remove('f', 'h'); }
    function clear() { slots.forEach(s => { if (s.t && !s.classList.contains('h')) unplace(s); }); }
    function check() {
      const got = slots.map(s => s.t.ch).join('');
      if (got === w.en) { busy = true; S.classList.add('win'); c.ok(w, Math.max(10, 15 * w.en.length + Math.ceil(left) * 2 - hints * 15)); say(w.en); c.after(1100, () => { S.classList.remove('win'); next(); }); return; }
      tries++; S.classList.remove('shake'); void S.offsetWidth; S.classList.add('shake'); SFX.bad();
      if (tries >= 2) reveal(); else c.after(450, clear);
    }
    function hint() {
      if (busy) return;
      slots.forEach(s => { if (s.t && !s.classList.contains('h')) unplace(s); });
      const s = slots.find(s => !s.classList.contains('h')); if (!s) return;
      const t = tiles.find(t => !t.used && t.ch === w.en[s.i]); if (!t) return;
      hints++; s.t = t; t.used = true; t.classList.add('used'); s.textContent = t.ch; s.classList.add('f', 'h');
      if (slots.every(s => s.t)) check();
    }
    function reveal() {
      if (busy) return; busy = true; c.bad(w);
      slots.forEach((s, i) => { s.textContent = w.en[i]; s.classList.add('f', 'rv'); });
      say(w.en); c.after(1700, () => { slots.forEach(s => s.classList.remove('rv')); next(); });
    }
    next();
  }
});

defGame({
  id: 'balon', name: 'Balon Ejaan', tag: 'EJAAN', group: 'teka', color: ['#ec4899', '#9d174d'],
  desc: 'Tebak huruf-huruf kata bahasa Inggris. Setiap huruf salah meletuskan satu balon — jangan sampai jatuh!',
  how: ['Lihat arti kata dan jumlah hurufnya', 'Tebak huruf satu per satu', 'Huruf salah = satu balon meletus', 'Selamatkan si burung di 8 kata'],
  start(c) {
    const len = [null, [3, 6], [4, 8], [5, 12]][c.diff], NB = [0, 7, 6, 5][c.diff], R = 8;
    const words = pick(R, w => w.alpha && w.en.length >= len[0] && w.en.length <= len[1]);
    const COLS = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6'];
    let r = 0, w, got, bal, busy, kb;
    c.stage.innerHTML = '<div class="bl"><div class="blsky"><svg class="blsvg" viewBox="0 0 300 260"></svg></div><p class="blm"></p><div class="blw"></div><div class="kbx"></div></div>';
    const st = c.stage, svg = $('.blsvg', st);
    kb = keyboard($('.kbx', st), k => guess(k), false);
    c.key(e => { const k = kbKey(e); if (k && k.length === 1) { e.preventDefault(); guess(k); } });
    function draw() {
      const cx = 150, by = 175;
      let s = '<g class="ropes">';
      const pos = Array.from({ length: NB }, (_, i) => { const a = Math.PI * (0.18 + 0.64 * (NB === 1 ? .5 : i / (NB - 1))); return [cx - Math.cos(a) * 95, 92 - Math.sin(a) * 52 + (i % 2) * 14]; });
      pos.forEach((p, i) => { if (bal[i]) s += '<path d="M' + cx + ' ' + (by - 22) + ' Q' + ((cx + p[0]) / 2) + ' ' + (by - 60) + ' ' + p[0] + ' ' + (p[1] + 28) + '" stroke="#cbd5e1" stroke-width="1.4" fill="none"/>'; });
      s += '</g>';
      pos.forEach((p, i) => { const col = COLS[i % COLS.length];
        s += '<g class="bal' + (bal[i] ? '' : ' popped') + '" style="transform-origin:' + p[0] + 'px ' + p[1] + 'px"><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="21" ry="26" fill="' + col + '"/><ellipse cx="' + (p[0] - 7) + '" cy="' + (p[1] - 9) + '" rx="5" ry="8" fill="#fff" opacity=".35"/><path d="M' + (p[0] - 4) + ' ' + (p[1] + 27) + 'h8l-4 5z" fill="' + col + '"/></g>'; });
      s += '<g class="bird" transform="translate(' + (cx - 30) + ' ' + (by - 30) + ')">' + mascotG('#3b82f6', 60) + '</g>';
      svg.innerHTML = s;
    }
    function slots() { $('.blw', st).innerHTML = [...w.en].map(ch => '<i class="' + (got.has(ch) ? 'f' : '') + '">' + (got.has(ch) ? ch : '') + '</i>').join(''); }
    function next() {
      if (r >= words.length) return c.end();
      w = words[r++]; got = new Set(); bal = Array(NB).fill(true); busy = false; kb.reset(); c.prog(r - 1, words.length);
      $('.blm', st).innerHTML = 'Kata ' + r + '/' + words.length + ' · artinya <b>' + esc(w.id) + '</b> · ' + w.en.length + ' huruf';
      svg.classList.remove('fall', 'fly'); draw(); slots();
      if (c.diff === 1) { got.add(w.en[0]); kb.mark(w.en[0], 'hit'); kb.disable(w.en[0]); slots(); }
    }
    function guess(k) {
      if (busy || got.has(k)) return;
      const b = $('[data-k="' + k + '"]', st); if (b && b.disabled) return;
      kb.disable(k);
      if (w.en.includes(k)) {
        got.add(k); kb.mark(k, 'hit'); SFX.pop(); slots();
        if ([...w.en].every(ch => got.has(ch))) {
          busy = true; const n = bal.filter(Boolean).length; c.ok(w, n * 20 + w.en.length * 5); say(w.en);
          svg.classList.add('fly'); $('.blw', st).classList.add('win'); c.after(1500, () => { $('.blw', st).classList.remove('win'); next(); });
        }
      } else {
        kb.mark(k, 'miss'); const i = bal.lastIndexOf(true); bal[i] = false; SFX.boom(); draw();
        if (!bal.some(Boolean)) {
          busy = true; c.bad(w); svg.classList.add('fall'); w.en.split('').forEach(ch => got.add(ch)); slots(); $('.blw', st).classList.add('lose'); say(w.en);
          c.after(1900, () => { $('.blw', st).classList.remove('lose'); next(); });
        }
      }
    }
    next();
  }
});

defGame({
  id: 'cari', name: 'Cari Kata', tag: 'PUZZLE', group: 'teka', color: ['#10b981', '#047857'],
  desc: 'Temukan kata-kata bahasa Inggris yang tersembunyi di kotak huruf berdasarkan artinya.',
  how: ['Geser dari huruf pertama sampai huruf terakhir', 'Atau ketuk huruf awal lalu huruf akhir', 'Kata bisa mendatar, menurun' + ', atau diagonal', 'Daftar arti ada di samping kotak'],
  start(c) {
    const N = [0, 9, 10, 12][c.diff], K = [0, 6, 7, 9][c.diff];
    const DIRS = c.diff === 1 ? [[0, 1], [1, 0]] : c.diff === 2 ? [[0, 1], [1, 0], [1, 1], [-1, 1]] : [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
    const G = Array.from({ length: N }, () => Array(N).fill(''));
    const cand = pick(K * 3, w => w.alpha && w.en.length >= 3 && w.en.length <= N - 1).sort((a, b) => b.en.length - a.en.length);
    const placed = [];
    for (const w of cand) {
      if (placed.length >= K) break;
      if (placed.some(p => p.w.id === w.id)) continue;
      const s = w.en.toUpperCase();
      for (let t = 0; t < 120; t++) {
        const [dr, dc] = DIRS[ri(DIRS.length)], r0 = ri(N), c0 = ri(N), r1 = r0 + dr * (s.length - 1), c1 = c0 + dc * (s.length - 1);
        if (r1 < 0 || r1 >= N || c1 < 0 || c1 >= N) continue;
        let ok = true; for (let i = 0; i < s.length; i++) { const v = G[r0 + dr * i][c0 + dc * i]; if (v && v !== s[i]) { ok = false; break; } }
        if (!ok) continue;
        for (let i = 0; i < s.length; i++) G[r0 + dr * i][c0 + dc * i] = s[i];
        placed.push({ w, r0, c0, r1, c1, found: false }); break;
      }
    }
    const AB = 'ABCDEFGHIJKLMNOPRSTUWEAIO';
    for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) if (!G[r][q]) G[r][q] = AB[ri(AB.length)];
    c.stage.innerHTML = '<div class="ws"><div class="wsg" style="--n:' + N + '"></div><div class="wsl"><h4>Temukan ' + placed.length + ' kata</h4><ol></ol><button class="btn ghost give">Menyerah</button></div></div>';
    const st = c.stage, grid = $('.wsg', st), list = $('ol', st);
    const cells = [];
    for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) { const d = el('div', 'wc', G[r][q]); d.r = r; d.q = q; grid.appendChild(d); cells.push(d); }
    const cell = (r, q) => cells[r * N + q];
    placed.sort((a, b) => a.w.id.localeCompare(b.w.id));
    list.innerHTML = placed.map((p, i) => '<li data-i="' + i + '"><span>' + esc(p.w.id) + '</span><small>' + p.w.en.length + ' huruf</small></li>').join('');
    const HUE = [210, 150, 40, 330, 270, 15, 185, 95, 300];
    let a = null, line = [], anchor = null, foundN = 0;
    const at = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.classList.contains('wc') ? t : null; };
    function lineTo(b) {
      const dr = b.r - a.r, dq = b.q - a.q;
      if (!(dr === 0 || dq === 0 || Math.abs(dr) === Math.abs(dq))) return;
      const n = Math.max(Math.abs(dr), Math.abs(dq)), sr = Math.sign(dr), sq = Math.sign(dq);
      line.forEach(x => x.classList.remove('sel')); line = [];
      for (let i = 0; i <= n; i++) line.push(cell(a.r + sr * i, a.q + sq * i));
      line.forEach(x => x.classList.add('sel'));
    }
    function finish() {
      line.forEach(x => x.classList.remove('sel'));
      if (line.length > 1) {
        const s = line[0], e = line[line.length - 1];
        const p = placed.find(p => !p.found && ((p.r0 === s.r && p.c0 === s.q && p.r1 === e.r && p.c1 === e.q) || (p.r1 === s.r && p.c1 === s.q && p.r0 === e.r && p.c0 === e.q)));
        if (p) mark(p, true);
        else { grid.classList.remove('shake'); void grid.offsetWidth; grid.classList.add('shake'); SFX.tone(260, .08, 'triangle', .06); }
      }
      line = []; a = null;
    }
    function mark(p, ok) {
      p.found = true; const i = placed.indexOf(p), h = HUE[i % HUE.length];
      const n = Math.max(Math.abs(p.r1 - p.r0), Math.abs(p.c1 - p.c0)), sr = Math.sign(p.r1 - p.r0), sq = Math.sign(p.c1 - p.c0);
      for (let k = 0; k <= n; k++) { const x = cell(p.r0 + sr * k, p.c0 + sq * k); x.classList.add('f'); x.style.setProperty('--h', h); }
      const li = $('li[data-i="' + i + '"]', list); li.classList.add(ok ? 'ok' : 'gave'); li.innerHTML = '<span>' + esc(p.w.id) + '</span><b>' + esc(p.w.en) + '</b>';
      if (ok) { foundN++; c.ok(p.w, 50 + p.w.en.length * 5); say(p.w.en); c.prog(foundN, placed.length); } else c.bad(p.w);
      if (placed.every(p => p.found)) { if (foundN === placed.length) c.add(Math.max(0, 300 - Math.round(c.gt / 1000))); c.end({ sub: foundN + ' dari ' + placed.length + ' kata ditemukan' }); }
    }
    grid.addEventListener('pointerdown', e => {
      const t = at(e); if (!t || c.ended) return; e.preventDefault();
      grid.setPointerCapture(e.pointerId);
      if (anchor && anchor !== t) { a = anchor; anchor.classList.remove('anc'); anchor = null; lineTo(t); finish(); return; }
      a = t; line = [t]; t.classList.add('sel'); t.down = true;
    });
    grid.addEventListener('pointermove', e => { if (!a) return; const t = at(e); if (t) lineTo(t); });
    grid.addEventListener('pointerup', () => {
      if (!a) return;
      if (line.length <= 1) { line.forEach(x => x.classList.remove('sel')); if (anchor) anchor.classList.remove('anc'); anchor = a; a.classList.add('anc'); a = null; line = []; return; }
      if (anchor) { anchor.classList.remove('anc'); anchor = null; }
      finish();
    });
    $('.give', st).onclick = () => { placed.filter(p => !p.found).forEach(p => mark(p, false)); };
    c.loop(() => c.setTime(c.gt / 1000, -1));
  }
});

defGame({
  id: 'dikte', name: 'Dikte Lebah', tag: 'SUARA', group: 'dengar', tts: true, color: ['#f59e0b', '#c2410c'],
  desc: 'Dengarkan pelafalan, lalu ketik kata bahasa Inggris dengan ejaan yang sempurna.',
  how: ['Kata diucapkan — tekan speaker untuk ulang', 'Ketik ejaannya lalu Enter', 'Petunjuk arti boleh dibuka (poin berkurang)', '10 kata per permainan'],
  start(c) {
    const len = [null, [3, 6], [4, 9], [6, 14]][c.diff], R = 10;
    const words = pick(R, w => w.alpha && w.en.length >= len[0] && w.en.length <= len[1]);
    let r = 0, w, hinted, done;
    c.keyInField = true;
    c.stage.innerHTML = '<div class="bee"><div class="spk"><button class="spkbtn">' + ic('sound') + '</button><button class="slow" title="Pelan">' + ic('turtle') + '</button></div>' +
      '<p class="beeh"></p><div class="beeb"></div><form class="beef"><input class="beei" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Ketik ejaannya…"><button class="btn">' + ic('check') + 'Periksa</button></form><p class="beer"></p></div>';
    const st = c.stage, inp = $('.beei', st);
    const speak = slow => { if (TTS.ok) say(w.en, slow ? .5 : undefined); const b = $('.spkbtn', st); b.classList.remove('ringing'); void b.offsetWidth; b.classList.add('ringing'); };
    $('.spkbtn', st).onclick = () => { speak(); inp.focus(); }; $('.slow', st).onclick = () => { speak(true); inp.focus(); };
    inp.addEventListener('input', () => { const v = inp.value.toLowerCase().replace(/[^a-z]/g, ''); boxes(v); });
    $('.beef', st).onsubmit = e => { e.preventDefault(); if (done) return next(); check(); };
    c.onResume = () => inp.focus();
    function boxes(v, cls) { $('.beeb', st).innerHTML = c.diff === 3 && !cls ? '' : [...w.en].map((ch, i) => '<i class="' + (cls ? (v[i] === ch ? 'ok' : 'bad') : v[i] ? 'f' : '') + '">' + esc(cls ? ch : v[i] || '') + '</i>').join(''); }
    function hint(force) {
      const showMean = !TTS.ok || c.diff === 1 || force;
      $('.beeh', st).innerHTML = 'Kata ' + r + '/' + words.length + (showMean ? ' · artinya <b>' + esc(w.id) + '</b>' : ' · <button type="button" class="link hb">' + ic('hint') + 'Lihat arti</button>');
      const hb = $('.hb', st); if (hb) hb.onclick = () => { hinted = true; hint(true); inp.focus(); };
    }
    function next() {
      if (r >= words.length) return c.end();
      w = words[r++]; hinted = false; done = false; c.prog(r - 1, words.length);
      inp.value = ''; inp.disabled = false; $('.beer', st).innerHTML = ''; hint(); boxes('');
      inp.focus(); setTimeout(() => speak(), 200);
    }
    function check() {
      const v = inp.value.trim().toLowerCase(); if (!v) return;
      done = true;
      if (v === w.en) { c.ok(w, Math.max(20, 60 + w.en.length * 5 - (hinted ? 25 : 0))); boxes(v, 1); $('.beer', st).innerHTML = '<span class="good">' + ic('check') + 'Tepat!</span> ' + esc(w.en) + ' = ' + esc(w.id); }
      else { c.bad(w); boxes(v, 1); $('.beer', st).innerHTML = '<span class="nope">' + ic('x') + 'Kamu menulis “' + esc(v) + '”</span> Yang benar <b>' + esc(w.en) + '</b> = ' + esc(w.id); speak(); }
      $('.beer', st).insertAdjacentHTML('beforeend', '<small>Enter untuk lanjut</small>');
      const tok = r; c.after(v === w.en ? 1300 : 2600, () => { if (done && tok === r) next(); });
    }
    next();
  }
});

defGame({
  id: 'kalimat', name: 'Susun Kalimat', tag: 'KALIMAT', group: 'dengar', color: ['#a855f7', '#6b21a8'],
  desc: 'Susun potongan kata menjadi kalimat bahasa Inggris yang benar sesuai artinya.',
  how: ['Baca arti kalimat dalam bahasa Indonesia', 'Ketuk kata sesuai urutan yang benar', 'Ketuk kata di jawaban untuk mengembalikannya', 'Mode Sulit menambah kata pengecoh'],
  start(c) {
    const lv = ST.set.lv || c.diff, R = 8;
    const list = shuffle(SENTENCES[lv]).slice(0, R).map(s => { const [en, id] = s.split('|'); return { en, id }; });
    let r = 0, s, toks, ans, tries, busy;
    c.stage.innerHTML = '<div class="sb"><p class="sbh"></p><p class="sbid"></p><div class="sba"></div><div class="sbt"></div><div class="scb"><button class="btn ghost lis">' + ic('sound') + 'Dengar</button><button class="btn ghost clr">' + ic('back') + 'Hapus</button><button class="btn chk">' + ic('check') + 'Periksa</button></div><p class="sbr"></p></div>';
    const st = c.stage, A = $('.sba', st), T = $('.sbt', st);
    $('.clr', st).onclick = () => { if (!busy) { ans = []; draw(); } };
    $('.chk', st).onclick = () => check();
    $('.lis', st).onclick = () => { say(s.en, .85); if (c.diff > 1) c.setScore(c.score - 5); };
    c.key(e => { if (e.key === 'Enter') { e.preventDefault(); check(); } if (e.key === 'Backspace') { e.preventDefault(); ans.pop(); draw(); } });
    function next() {
      if (r >= list.length) return c.end();
      s = list[r++]; tries = 0; busy = false; ans = []; c.prog(r - 1, list.length);
      toks = s.en.replace(/[.!?]$/, '').split(' ').map((t, i) => ({ t, i }));
      let extra = [];
      if (c.diff === 3) extra = pick(2, w => w.alpha && !toks.some(x => x.t.toLowerCase() === w.en)).map((w, k) => ({ t: w.en, i: 100 + k, x: true }));
      let mix; do { mix = shuffle(toks.concat(extra)); } while (toks.length > 2 && mix.map(m => m.t).join(' ') === toks.map(m => m.t).join(' '));
      s.mix = mix;
      $('.sbh', st).textContent = 'Kalimat ' + r + '/' + list.length; $('.sbid', st).textContent = s.id; $('.sbr', st).innerHTML = '';
      draw();
    }
    function draw() {
      A.innerHTML = ans.length ? '' : '<span class="ph">Ketuk kata di bawah sesuai urutan</span>';
      ans.forEach((k, j) => { const b = el('button', 'tok', esc(k.t)); b.onclick = () => { if (busy) return; ans.splice(j, 1); SFX.click(); draw(); }; A.appendChild(b); });
      T.innerHTML = '';
      s.mix.forEach(k => { const b = el('button', 'tok' + (ans.includes(k) ? ' used' : ''), esc(k.t)); b.onclick = () => { if (busy || ans.includes(k)) return; ans.push(k); SFX.click(); draw(); }; T.appendChild(b); });
      $('.chk', st).disabled = ans.length < toks.length;
    }
    function check() {
      if (busy || ans.length < toks.length) return;
      const got = ans.map(k => k.t.toLowerCase()).join(' '), want = toks.map(k => k.t.toLowerCase()).join(' ');
      if (got === want) {
        busy = true; c.note(s.en, true); c.ok(null, 20 * toks.length - tries * 20); A.classList.add('win'); say(s.en);
        $('.sbr', st).innerHTML = '<span class="good">' + ic('check') + 'Benar!</span> ' + esc(s.en);
        c.after(Math.max(1600, s.en.length * 65), () => { A.classList.remove('win'); next(); });
        return;
      }
      tries++; SFX.bad();
      $$('.tok', A).forEach((b, j) => b.classList.toggle('bad', !ans[j] || ans[j].t.toLowerCase() !== (toks[j] && toks[j].t.toLowerCase())));
      if (tries >= 2) {
        busy = true; c.note(s.en, false); c.combo = 0; $('.sbr', st).innerHTML = '<span class="nope">' + ic('x') + 'Jawaban:</span> ' + esc(s.en); say(s.en);
        c.after(Math.max(2600, s.en.length * 80), next);
      } else $('.sbr', st).innerHTML = '<span class="nope">Belum tepat — kata merah salah posisi. Coba lagi.</span>';
    }
    next();
  }
});
