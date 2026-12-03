'use strict';
// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = n => Math.floor(Math.random() * n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const DAY = 86400000;

// ---------- line icons ----------
const IC = {
  play: '<path d="M7 5v14l12-7z" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  heart: '<path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z" fill="currentColor" stroke="none"/>',
  flame: '<path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.4-2.2-5.6-3.6-7.4-.4 2-1.4 3-2.6 3.4.4-3.6-1.2-6.8-4.3-9.4.2 3.6-1.6 5.6-3.1 7.6C4.2 11.2 5 13.4 5 15.4 5 19.1 7.6 22 12 22z" fill="currentColor" stroke="none"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor" stroke="none"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor" stroke="none"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 5M22 9l-5 5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/><circle cx="15" cy="9" r="1.3" fill="currentColor"/><circle cx="9" cy="15" r="1.3" fill="currentColor"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  cards: '<rect x="3" y="6" width="12" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v13"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  hint: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  redo: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
  filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
  turtle: '<path d="M5 15a7 5 0 0 1 14 0zM19 13h2.5M4 15l-1 3M9 15l-1 3M15 15l1 3M20 15l1 3"/>',
  up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
  kbd: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0M10 9a2 2 0 0 1 4 0"/>',
  tap: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.8-2.4L4.4 15.6a1.6 1.6 0 0 1 2.4-2L9 15.5"/>',
  vs: '<path d="M4 6l4 12 4-12M20 7.5A3.5 3 0 0 0 16.5 6c-2 0-3 1-3 2.5 0 3.5 7 2 7 6 0 1.5-1.4 2.5-3.5 2.5A3.8 3.3 0 0 1 13 15"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>'
};
const ic = (n, cls = '') => '<svg class="ic ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>';

// ---------- saved state (localStorage → ikut sinkron akun Portal AMATU) ----------
const KEY = 'amatu.games';
const DEF = { v: 1, xp: 0, days: {}, streak: 0, last: '', best: {}, plays: {}, m: {}, hist: [], set: { lv: 0, topics: [], diff: 2, sound: true, rate: 0.9, voice: '', goal: 100, theme: 'dark' } };
/* ---- merge with copies from other devices (template, inlined per app) ----
   Every stored copy carries _w (its write id) and _p (the copy it was built on). A copy that arrives from another
   device is merged three-way against the copy IT was built on (kept in a small ring here), so edits made on two
   devices at the same moment are all kept; with no known common copy the merge is a union (nothing is dropped). */
function lineage(max) {
  max = max || 8;
  var ring = new Map(), own = new Set(), cur = null;
  var strip = function (o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return o; var c = Object.assign({}, o); delete c._w; delete c._p; return c; };
  var hash = function (s) { var a = 0x811c9dc5, b = 0x9747b28c; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822507); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  var wid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  var L = {
    strip: strip,
    get cur() { return cur; },
    know: function (o) { if (!o || !o._w) return; ring.delete(o._w); ring.set(o._w, JSON.stringify(strip(o))); while (ring.size > max) ring.delete(ring.keys().next().value); },
    at: function (id) { var s = id && ring.get(id); return s ? JSON.parse(s) : null; },
    // this tab's state now equals o (loaded or adopted); copies without an id get a local one
    // (an older copy without an id gets one from its content, the same on every device)
    adopt: function (o) { if (!o) return; if (!o._w) { var j = JSON.stringify(strip(o)); ring.set(cur = 'h' + hash(j), j); return; } L.know(o); cur = o._w; },
    // just before writing: o gets a new id built on the current one
    stamp: function (o) { o._p = cur; o._w = wid(); L.know(o); own.add(cur = o._w); if (own.size > 50) own.delete(own.values().next().value); return o; },
    // nothing changed since the copy this state was read from / written as
    same: function (m) { var p = cur && ring.get(cur); return p != null && JSON.stringify(strip(m)) === p; },
    // what to do with an incoming copy t, given this tab's state m: null = nothing new, 'adopt', or { base } to merge
    plan: function (m, t) {
      if (!t || (t._w && t._w === cur)) return null;
      if (t._w && ring.has(t._w)) return null;          // a copy already known here (written or merged before)
      var parent = cur && ring.get(cur), unchanged = parent != null && JSON.stringify(strip(m)) === parent;
      if (t._p != null && t._p === cur) return unchanged ? 'adopt' : { base: parent ? JSON.parse(parent) : null };
      var base = t._p != null ? L.at(t._p) : (own.has(cur) ? null : (parent ? JSON.parse(parent) : null));   // (_p null: an older app version wrote it)
      if (base) return { base: base };
      // origin unknown: take it only when this tab holds nothing of its own that it might lack, else union
      return unchanged && !own.has(cur) ? 'adopt' : { base: null };
    },
  };
  return L;
}

const normST = o => { const r = Object.assign(JSON.parse(JSON.stringify(DEF)), o || {}); r.set = Object.assign({}, DEF.set, r.set); return r; };
let ST, BASE_S = null;
try { BASE_S = localStorage.getItem(KEY); ST = JSON.parse(BASE_S) || {}; } catch { ST = {}; }
ST = normST(ST);
const LIN = lineage();
LIN.adopt(ST);

// three-way merge of two copies (b = the copy both were built on, or null when unknown: then nothing is dropped).
// Counters add both sides' gains, best = higher, words = more practised, history = union; settings changed on both
// sides keep this tab's.
const J_ = v => JSON.stringify(v);
function mergeMap(b, m, t, pick) {
  const B = b || {}; m = m || {}; t = t || {};
  const o = {};
  for (const k of new Set([...Object.keys(B), ...Object.keys(m), ...Object.keys(t)])) {
    const bv = b ? B[k] : undefined, mv = m[k], tv = t[k];
    const v = J_(mv) === J_(tv) ? mv : b && J_(bv) === J_(mv) ? tv : b && J_(bv) === J_(tv) ? mv : mv === undefined ? tv : tv === undefined ? mv : pick(bv, mv, tv);
    if (v !== undefined) o[k] = v;
  }
  return o;
}
const addNum = (b, m, t) => (typeof b === 'number' ? Math.max(0, (t || 0) + (m || 0) - b) : Math.max(m || 0, t || 0));
function mergeST(b, m, t) {
  b = b ? normST(LIN.strip(b)) : null; m = normST(LIN.strip(m)); t = normST(LIN.strip(t));
  const r = JSON.parse(J_(m));
  r.xp = addNum(b && b.xp, m.xp, t.xp);
  r.days = mergeMap(b && b.days, m.days, t.days, addNum);
  const dk = Object.keys(r.days).sort(); while (dk.length > 60) delete r.days[dk.shift()];
  r.plays = mergeMap(b && b.plays, m.plays, t.plays, addNum);
  r.best = mergeMap(b && b.best, m.best, t.best, (x, y, z) => Math.max(y, z));
  r.m = mergeMap(b && b.m, m.m, t.m, (x, y, z) => ((z[1] > y[1] || (z[1] === y[1] && z[3] > y[3])) ? z : y));
  r.set = mergeMap(b && b.set, m.set, t.set, (x, y) => y);
  const id = h => h.t + '|' + h.g, have = new Set(), gone = new Set();
  if (b) { const bh = new Set(b.hist.map(id)); for (const L of [m.hist, t.hist]) { const s = new Set(L.map(id)); for (const k of bh) if (!s.has(k)) gone.add(k); } }
  r.hist = [...m.hist, ...t.hist].filter(h => { const k = id(h); if (gone.has(k) || have.has(k)) return false; have.add(k); return true; }).sort((x, y) => y.t - x.t).slice(0, 40);
  if ((t.last || '') > (m.last || '')) { r.last = t.last; r.streak = t.streak; }
  else if (t.last === m.last) r.streak = Math.max(m.streak || 0, t.streak || 0);
  return r;
}
function setST(n) { for (const k of Object.keys(ST)) if (!(k in n)) delete ST[k]; Object.assign(ST, n); }
// a copy stored by another device/tab: fold it into ST (unsaved progress here is kept). true = ST changed.
function remoteST(raw) {
  if (!raw || raw === BASE_S) return false;
  let t; try { t = normST(JSON.parse(raw)); } catch { return false; }
  BASE_S = raw;
  const plan = LIN.plan(ST, t);
  if (!plan) return false;
  if (plan === 'adopt') { setST(t); LIN.adopt(t); return true; }
  setST(mergeST(plan.base, ST, t)); LIN.adopt(t);
  save();
  return true;
}
let saveT = 0;
function save(now) {
  clearTimeout(saveT);
  const f = () => {
    try {
      const cur = localStorage.getItem(KEY);
      if (cur && cur !== BASE_S) remoteST(cur);
      if (LIN.same(ST)) return;                      // nothing new to write
      LIN.stamp(ST);
      const s = J_(ST);
      localStorage.setItem(KEY, s); BASE_S = s;
    } catch { }
  };
  if (now) f(); else saveT = setTimeout(f, 300);
}
addEventListener('pagehide', () => save(true));

// mastery: m[en] = [box 0..5, seen, correct, lastTs]
const INTERVAL = [0, 1, 2, 4, 8, 16].map(d => d * DAY);
const mo = en => ST.m[en];
const box = en => (ST.m[en] ? ST.m[en][0] : -1);
const isDue = w => { const r = ST.m[w.en]; return r && Date.now() - r[3] >= INTERVAL[r[0]] && r[0] < 5; };
function grade(w, ok) {
  const r = ST.m[w.en] || [0, 0, 0, 0];
  r[1]++; if (ok) { r[2]++; r[0] = Math.min(5, r[0] + 1); } else r[0] = Math.max(0, r[0] - 2);
  r[3] = Date.now(); ST.m[w.en] = r; save();
}
const mastered = () => Object.values(ST.m).filter(r => r[0] >= 4).length;
const weakWords = () => WORDS.filter(w => { const r = ST.m[w.en]; return r && (r[0] <= 1 || r[2] / r[1] < 0.6); });
const dueWords = () => WORDS.filter(isDue);
const level = () => Math.floor(Math.sqrt(ST.xp / 60)) + 1;
const lvXp = l => (l - 1) * (l - 1) * 60;
function addXp(n) {
  if (n <= 0) return;
  const d = today(), y = today(new Date(Date.now() - DAY));
  if (ST.last !== d) { ST.streak = ST.last === y ? ST.streak + 1 : 1; ST.last = d; }
  ST.xp += n; ST.days[d] = (ST.days[d] || 0) + n;
  const keys = Object.keys(ST.days).sort(); while (keys.length > 60) delete ST.days[keys.shift()];
  save();
}
const todayXp = () => ST.days[today()] || 0;
const streakNow = () => (ST.last === today() || ST.last === today(new Date(Date.now() - DAY))) ? ST.streak : 0;

// ---------- word pool & picking ----------
let SESSION = { weak: false };
function poolBase() {
  if (SESSION.weak) { const w = weakWords(); if (w.length >= 8) return w; }
  const s = ST.set;
  let p = WORDS.filter(w => (!s.lv || w.lv === s.lv) && (!s.topics.length || s.topics.includes(w.t)));
  return p.length >= 8 ? p : WORDS.filter(w => !s.lv || w.lv === s.lv);
}
let recent = [];
// weighted sample: words you know less come up more often
function pick(n, f) {
  let p = poolBase().filter(f || (() => true));
  if (p.length < n) p = WORDS.filter(f || (() => true));
  const wt = w => { const b = box(w.en); let x = b < 0 ? 3 : [6, 5, 3, 2, 1, .5][b]; if (recent.includes(w.en)) x *= 0.08; return x; };
  const out = [], items = p.map(w => ({ w, k: Math.pow(Math.random(), 1 / wt(w)) }));
  items.sort((a, b) => b.k - a.k);
  for (const it of items) { if (out.length >= n) break; if (!out.some(o => o.id === it.w.id)) out.push(it.w); }
  for (const it of items) { if (out.length >= n) break; if (!out.includes(it.w)) out.push(it.w); }
  recent = recent.concat(out.map(w => w.en)).slice(-40);
  return out;
}
// n options for w (incl. w) with unique labels; same topic first, they look alike
function options(w, n, field = 'id', f) {
  const lab = x => (field === 'en' ? DISPLAY(x) : x.id).toLowerCase();
  const seen = new Set([lab(w)]), out = [w];
  const same = shuffle(TOPIC[w.t].list.filter(x => x !== w && (!f || f(x))));
  const other = shuffle(WORDS.filter(x => x.t !== w.t && x.lv === w.lv && (!f || f(x)))).slice(0, 60);
  for (const x of same.concat(other)) { if (out.length >= n) break; const l = lab(x); if (!seen.has(l)) { seen.add(l); out.push(x); } }
  return shuffle(out);
}
// lookalike English spellings (same first letter / length) for listening & spelling games
function lookalikes(w, n) {
  const sc = x => (x.en[0] === w.en[0] ? 3 : 0) + (Math.abs(x.en.length - w.en.length) <= 1 ? 2 : 0) + (x.en.slice(-2) === w.en.slice(-2) ? 1 : 0) + Math.random() * 1.5;
  const c = WORDS.filter(x => x !== w && x.alpha).map(x => [x, sc(x)]).sort((a, b) => b[1] - a[1]).slice(0, n - 1).map(a => a[0]);
  return shuffle([w].concat(c));
}
const enOf = w => DISPLAY(w);

// ---------- sound ----------
const SFX = {
  ctx: null,
  ac() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; },
  tone(f, d = .12, type = 'sine', vol = .16, f2, delay = 0) {
    if (!ST.set.sound) return; const c = this.ac(); if (!c) return;
    const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.02);
  },
  noise(d = .25, vol = .2, lp = 1200) {
    if (!ST.set.sound) return; const c = this.ac(); if (!c) return;
    const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
    const s = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter();
    fl.type = 'lowpass'; fl.frequency.value = lp; s.buffer = b; g.gain.value = vol; s.connect(fl).connect(g).connect(c.destination); s.start();
  },
  ok() { this.tone(660, .09, 'triangle', .14); this.tone(990, .14, 'triangle', .14, null, .08); },
  bad() { this.tone(220, .22, 'sawtooth', .07, 140); },
  pop() { this.tone(500, .07, 'sine', .18, 1200); },
  click() { this.tone(880, .03, 'square', .04); },
  boom() { this.noise(.35, .28, 900); },
  laser() { this.tone(1400, .12, 'square', .05, 300); },
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .18, 'triangle', .13, null, i * .1)); },
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, .22, 'triangle', .11, null, i * .14)); },
  tick() { this.tone(1200, .025, 'square', .03); }
};

// ---------- text to speech ----------
const TTS = {
  ok: 'speechSynthesis' in window,
  voices: [],
  load() { if (!this.ok) return; this.voices = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang)); },
  voice() {
    const v = this.voices; if (!v.length) this.load();
    return this.voices.find(x => x.name === ST.set.voice) || this.voices.find(x => /en[-_]US/i.test(x.lang) && /Samantha|Google US|Aria|Jenny|Ava|Allison/i.test(x.name)) || this.voices.find(x => /en[-_]US/i.test(x.lang)) || this.voices[0];
  },
  say(text, rate) {
    if (!this.ok) return; try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); const v = this.voice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
      u.rate = rate || ST.set.rate; speechSynthesis.speak(u);
    } catch { }
  }
};
if (TTS.ok) { TTS.load(); speechSynthesis.onvoiceschanged = () => TTS.load(); }
const say = (t, r) => TTS.say(t, r);

// ---------- game registry ----------
const GAMES = [];
const defGame = g => GAMES.push(g);
const GBY = id => GAMES.find(g => g.id === id);
