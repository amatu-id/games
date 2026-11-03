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
let ST;
try { ST = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { ST = {}; }
ST = Object.assign(JSON.parse(JSON.stringify(DEF)), ST); ST.set = Object.assign({}, DEF.set, ST.set);
let saveT = 0;
function save(now) {
  clearTimeout(saveT);
  const f = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch { } };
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
