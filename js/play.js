'use strict';
// ---------- play screen: intro → countdown → game → result ----------
const PLAY = { c: null, raf: 0, last: 0 };
const DIFF = ['', 'Mudah', 'Sedang', 'Sulit'];

function playEl() {
  let p = $('#play'); if (p) return p;
  p = el('div', 'play'); p.id = 'play'; p.hidden = true;
  p.innerHTML = '<div class="ptop"><button class="pbtn" data-a="quit" aria-label="Keluar">' + ic('back') + '</button>' +
    '<div class="ptitle"><b></b><small></small></div><div class="phud"></div>' +
    '<button class="pbtn" data-a="pause" aria-label="Jeda">' + ic('pause') + '</button></div>' +
    '<div class="pbar"><i></i></div><div class="pstage"></div><div class="pover" hidden></div>';
  document.body.appendChild(p);
  p.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'quit') { if (PLAY.c && PLAY.c.running) pause(true); else closePlay(); }
    if (a === 'pause') pause(!(PLAY.c && PLAY.c.paused));
  });
  return p;
}

function openGame(id, opt = {}) {
  const g = GBY(id); if (!g) return;
  SESSION = { weak: !!opt.weak };
  const p = playEl();
  p.hidden = false; p.style.setProperty('--ga', g.color[0]); p.style.setProperty('--gb', g.color[1]);
  document.body.classList.add('playing');
  $('.ptitle b', p).textContent = g.name;
  $('.ptitle small', p).textContent = (SESSION.weak ? 'Kata lemah · ' : '') + DIFF[ST.set.diff];
  history.pushState({ play: id }, '', '#' + id);
  intro(g);
}

function intro(g) {
  stopGame();
  const p = $('#play'), st = $('.pstage', p);
  st.innerHTML = ''; st.className = 'pstage s-' + g.id; $('.phud', p).innerHTML = ''; $('.pbar i', p).style.width = '0';
  $('[data-a=pause]', p).style.visibility = 'hidden';
  const ov = $('.pover', p); ov.hidden = false;
  const tts = g.tts && !TTS.ok ? '<p class="warn">Browser ini tidak punya suara (text-to-speech). Game tetap bisa dimainkan dengan petunjuk arti.</p>' : '';
  ov.innerHTML = '<div class="card intro"><div class="iart">' + gameArt(g.id) + '</div><div class="ibody"><span class="tag">' + esc(g.tag) + '</span><h2>' + esc(g.name) + '</h2><p>' + esc(g.desc) + '</p>' +
    '<ul class="how">' + g.how.map(h => '<li>' + ic('check') + '<span>' + esc(h) + '</span></li>').join('') + '</ul>' + tts +
    '<div class="seg" role="group" aria-label="Kesulitan">' + [1, 2, 3].map(d => '<button data-d="' + d + '" class="' + (ST.set.diff === d ? 'on' : '') + '">' + DIFF[d] + '</button>').join('') + '</div>' +
    '<p class="pool">' + poolBase().length + ' kata dalam pilihan' + (SESSION.weak ? ' (kata lemah)' : '') + ' · Terbaik: <b>' + (ST.best[g.id] || 0) + '</b></p>' +
    '<button class="btn big go">' + ic('play') + 'Mulai</button></div></div>';
  $$('.seg button', ov).forEach(b => b.onclick = () => { ST.set.diff = +b.dataset.d; save(); $$('.seg button', ov).forEach(x => x.classList.toggle('on', x === b)); $('.ptitle small', p).textContent = (SESSION.weak ? 'Kata lemah · ' : '') + DIFF[ST.set.diff]; });
  const go = $('.go', ov); go.onclick = () => { SFX.ac(); countdown(g); }; go.focus();
}

function countdown(g) {
  const ov = $('#play .pover'); let n = 3;
  const step = () => {
    if (!ov.isConnected || $('#play').hidden) return;
    if (n === 0) { ov.hidden = true; ov.innerHTML = ''; startGame(g); return; }
    ov.innerHTML = '<div class="count">' + n + '</div>'; SFX.tone(n === 1 ? 880 : 660, .08, 'triangle', .12); n--; PLAY.cd = setTimeout(step, 520);
  };
  step();
}

function makeCtx(g) {
  const p = $('#play'), stage = $('.pstage', p), hud = $('.phud', p);
  hud.innerHTML = '<span class="chip sc">' + ic('star') + '<b>0</b></span><span class="chip lv" hidden></span><span class="chip tm" hidden>' + ic('clock') + '<b></b></span>';
  const c = {
    g, diff: ST.set.diff, stage, score: 0, lives: 0, maxLives: 0, log: new Map(), notes: [], gt: 0, tasks: [], loops: [], keyFn: null, running: true, paused: false, ended: false, combo: 0,
    setScore(n) { c.score = Math.max(0, Math.round(n)); $('.sc b', hud).textContent = c.score; },
    add(n) { c.setScore(c.score + n); const s = $('.sc', hud); s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); },
    setLives(n, max) { c.lives = n; if (max) c.maxLives = max; const l = $('.lv', hud); l.hidden = false; l.innerHTML = Array.from({ length: c.maxLives }, (_, i) => '<i class="' + (i < n ? 'on' : '') + '">' + ic('heart') + '</i>').join(''); },
    hurt() { c.setLives(c.lives - 1); const l = $('.lv', hud); l.classList.remove('hit'); void l.offsetWidth; l.classList.add('hit'); c.flash('bad'); return c.lives; },
    setTime(sec, warn = 10) { const t = $('.tm', hud); t.hidden = false; const s = Math.max(0, Math.ceil(sec)); $('b', t).textContent = s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s + ' dtk'; t.classList.toggle('low', s <= warn); },
    prog(i, n) { $('.pbar i', p).style.width = clamp(i / n * 100, 0, 100) + '%'; },
    rec(w, ok) {
      const e = c.log.get(w.en) || { w, ok: 0, bad: 0 }; ok ? e.ok++ : e.bad++; c.log.set(w.en, e); grade(w, ok);
    },
    ok(w, pts = 0) { if (w) c.rec(w, true); c.combo++; if (pts) c.add(pts); SFX.ok(); },
    bad(w) { if (w) c.rec(w, false); c.combo = 0; SFX.bad(); },
    note(text, ok) { c.notes.push({ text, ok }); },
    after(ms, fn) { const t = { at: c.gt + ms, fn }; c.tasks.push(t); return t; },
    cancel(t) { c.tasks = c.tasks.filter(x => x !== t); },
    loop(fn) { c.loops.push(fn); return fn; },
    unloop(fn) { c.loops = c.loops.filter(x => x !== fn); },
    key(fn) { c.keyFn = fn; },
    flash(kind) { stage.classList.remove('fl-ok', 'fl-bad'); void stage.offsetWidth; stage.classList.add('fl-' + kind); },
    float(text, x, y, cls = '') {
      const f = el('div', 'float ' + cls, esc(text)); const r = stage.getBoundingClientRect();
      f.style.left = (x == null ? r.width / 2 : x) + 'px'; f.style.top = (y == null ? r.height / 2 : y) + 'px'; stage.appendChild(f); setTimeout(() => f.remove(), 1000);
    },
    // multiple choice buttons; returns a promise-like handler via cb(index, button)
    choices(box, labels, cb, opt = {}) {
      box.innerHTML = ''; box.className = 'choices' + (opt.cls ? ' ' + opt.cls : '');
      const bs = labels.map((l, i) => { const b = el('button', 'choice', '<kbd>' + (i + 1) + '</kbd><span>' + esc(l) + '</span>'); b.onclick = () => { if (!box.dataset.lock) cb(i, b, bs); }; box.appendChild(b); return b; });
      c.key(e => { const n = +e.key; if (n >= 1 && n <= bs.length && !box.dataset.lock) { e.preventDefault(); cb(n - 1, bs[n - 1], bs); } else if (opt.onKey) opt.onKey(e); });
      return bs;
    },
    end(extra = {}) { if (c.ended) return; c.ended = true; c.running = false; setTimeout(() => result(c, extra), extra.delay == null ? 650 : extra.delay); }
  };
  return c;
}

function startGame(g) {
  stopGame();
  const p = $('#play'); $('.pstage', p).innerHTML = ''; $('[data-a=pause]', p).style.visibility = '';
  const c = PLAY.c = makeCtx(g);
  PLAY.last = performance.now();
  const tick = now => {
    if (PLAY.c !== c) return;
    const dt = Math.min(50, now - PLAY.last); PLAY.last = now;
    if (!c.paused && !c.endedHard) {
      c.gt += dt;
      if (c.tasks.length) { const due = c.tasks.filter(t => t.at <= c.gt); if (due.length) { c.tasks = c.tasks.filter(t => t.at > c.gt); due.forEach(t => { try { t.fn(); } catch (e) { console.error(e); } }); } }
      for (const f of c.loops.slice()) { try { f(dt / 1000); } catch (e) { console.error(e); } }
    }
    PLAY.raf = requestAnimationFrame(tick);
  };
  PLAY.raf = requestAnimationFrame(tick);
  try { g.start(c); } catch (e) { console.error(e); c.stage.innerHTML = '<p class="err">Game gagal dimuat: ' + esc(e.message) + '</p>'; }
}

function stopGame() {
  clearTimeout(PLAY.cd); cancelAnimationFrame(PLAY.raf);
  const c = PLAY.c; if (c) { c.running = false; c.endedHard = true; if (c.cleanup) try { c.cleanup(); } catch { } }
  PLAY.c = null; if (TTS.ok) try { speechSynthesis.cancel(); } catch { }
}

function pause(on) {
  const c = PLAY.c; if (!c || !c.running) return;
  c.paused = on; const ov = $('#play .pover');
  if (!on) { ov.hidden = true; ov.innerHTML = ''; PLAY.last = performance.now(); if (c.onResume) c.onResume(); return; }
  ov.hidden = false;
  ov.innerHTML = '<div class="card menu"><h2>Jeda</h2><p>Skor sekarang <b>' + c.score + '</b></p><button class="btn big" data-m="go">' + ic('play') + 'Lanjut</button><button class="btn ghost" data-m="re">' + ic('redo') + 'Ulang dari awal</button><button class="btn ghost" data-m="out">' + ic('back') + 'Keluar ke menu</button></div>';
  $$('[data-m]', ov).forEach(b => b.onclick = () => { const m = b.dataset.m; if (m === 'go') pause(false); if (m === 're') { ov.hidden = true; startGame(c.g); } if (m === 'out') closePlay(); });
  $('[data-m=go]', ov).focus();
}

function closePlay(fromPop) {
  stopGame();
  const p = $('#play'); if (!p || p.hidden) return;
  p.hidden = true; document.body.classList.remove('playing');
  if (!fromPop && history.state && history.state.play) history.back();
  if (window.renderHome) renderHome();
}
addEventListener('popstate', () => { const p = $('#play'); if (p && !p.hidden) closePlay(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && PLAY.c && PLAY.c.running && !PLAY.c.paused) pause(true); });
document.addEventListener('keydown', e => {
  const p = $('#play'); if (!p || p.hidden) return;
  const c = PLAY.c;
  if (e.key === 'Escape') { e.preventDefault(); if (c && c.running) pause(!c.paused); else if (!c) closePlay(); return; }
  if (!c) { if (e.key === 'Enter') { const b = $('.pover .go, .pover [data-r=again]', p); if (b) { e.preventDefault(); b.click(); } } return; }
  if (c.paused || !c.running) { if (!c.running && e.key === 'Enter') { const b = $('.pover [data-r=again]', p); if (b) { e.preventDefault(); b.click(); } } return; }
  const inField = /INPUT|TEXTAREA/.test(e.target.tagName);
  if (c.keyFn && (!inField || c.keyInField)) c.keyFn(e);
});

function result(c, extra) {
  if (PLAY.c !== c) return;
  const g = c.g, list = [...c.log.values()];
  const nOk = list.reduce((s, e) => s + e.ok, 0), nBad = list.reduce((s, e) => s + e.bad, 0) + c.notes.filter(n => !n.ok).length;
  const nOkAll = nOk + c.notes.filter(n => n.ok).length, tot = nOkAll + nBad;
  const acc = tot ? nOkAll / tot : 0;
  const xp = Math.min(200, nOkAll * 5 + Math.round(c.score / 40) + (tot ? 10 : 0));
  const prevBest = ST.best[g.id] || 0, rec = c.score > prevBest;
  if (rec) ST.best[g.id] = c.score;
  ST.plays[g.id] = (ST.plays[g.id] || 0) + 1;
  ST.hist.unshift({ g: g.id, s: c.score, xp, acc: Math.round(acc * 100), n: tot, t: Date.now() }); ST.hist = ST.hist.slice(0, 40);
  addXp(xp); save(true);
  const stars = acc >= .9 ? 3 : acc >= .7 ? 2 : acc >= .4 ? 1 : 0;
  const title = extra.title || (stars === 3 ? 'Luar biasa!' : stars === 2 ? 'Bagus sekali!' : stars === 1 ? 'Lumayan!' : 'Terus berlatih!');
  if (stars >= 2) SFX.win(); else SFX.lose();
  const words = list.sort((a, b) => (b.bad > 0) - (a.bad > 0));
  const ov = $('#play .pover'); ov.hidden = false;
  ov.innerHTML = '<div class="card res"><div class="stars">' + [1, 2, 3].map(i => '<i class="' + (i <= stars ? 'on' : '') + '">' + ic('star') + '</i>').join('') + '</div>' +
    '<h2>' + esc(title) + '</h2>' + (extra.sub ? '<p class="sub">' + esc(extra.sub) + '</p>' : '') +
    (rec && c.score > 0 ? '<span class="rec">' + ic('trophy') + 'Skor tertinggi baru</span>' : '') +
    '<div class="rstats"><div><b>' + c.score + '</b><span>Skor</span></div><div><b>' + Math.round(acc * 100) + '%</b><span>Ketepatan</span></div><div><b>+' + xp + '</b><span>XP</span></div><div><b>' + Math.max(prevBest, c.score) + '</b><span>Terbaik</span></div></div>' +
    (words.length ? '<h3>Kata yang dilatih</h3><div class="rwords">' + words.map(e => '<button class="rw ' + (e.bad ? 'bad' : 'ok') + '" data-say="' + esc(enOf(e.w)) + '">' + ic(e.bad ? 'x' : 'check') + '<b>' + esc(enOf(e.w)) + '</b><span>' + esc(e.w.id) + '</span></button>').join('') + '</div>' : '') +
    (c.notes.length ? '<h3>Kalimat</h3><div class="rnotes">' + c.notes.map(n => '<button class="rn ' + (n.ok ? 'ok' : 'bad') + '" data-say="' + esc(n.text) + '">' + ic(n.ok ? 'check' : 'x') + '<span>' + esc(n.text) + '</span></button>').join('') + '</div>' : '') +
    '<div class="racts"><button class="btn big" data-r="again">' + ic('redo') + 'Main lagi</button><button class="btn ghost" data-r="menu">' + ic('grid') + 'Game lain</button></div></div>';
  $$('[data-say]', ov).forEach(b => b.onclick = () => say(b.dataset.say));
  $('[data-r=again]', ov).onclick = () => { ov.hidden = true; startGame(g); };
  $('[data-r=menu]', ov).onclick = () => closePlay();
  $('[data-r=again]', ov).focus();
  $('#play .pbar i').style.width = '100%';
}
