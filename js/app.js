'use strict';
// ---------- beranda: daftar game, filter topik, kosakata saya, pengaturan ----------
const GROUPS = [
  { id: 'aksi', name: 'Aksi & refleks', sub: 'Cepat, seru, bikin kata nempel' },
  { id: 'teka', name: 'Teka-teki kata', sub: 'Eja, susun, dan cari kata' },
  { id: 'dengar', name: 'Dengar, eja & kalimat', sub: 'Latih telinga dan susunan kalimat' }
];
const LVN = ['Semua', 'Dasar', 'Menengah', 'Lanjutan'];
let VIEW = 'games', wq = '', wt = '';

function applyTheme() { document.documentElement.dataset.theme = ST.set.theme; const m = $('meta[name=theme-color]'); if (m) m.content = ST.set.theme === 'light' ? '#f4f6fb' : '#0b1222'; }

function topbar() {
  const lv = level(), cur = lvXp(lv), nx = lvXp(lv + 1), pct = Math.round((ST.xp - cur) / (nx - cur) * 100);
  const tx = todayXp(), goal = ST.set.goal, gp = Math.min(1, tx / goal), C = 2 * Math.PI * 15;
  return '<div class="stats">' +
    '<span class="chip st-streak" title="Hari beruntun">' + ic('flame') + '<b>' + streakNow() + '</b><small>hari</small></span>' +
    '<span class="chip st-goal" title="Target XP hari ini"><svg viewBox="0 0 36 36" class="ring"><circle cx="18" cy="18" r="15"/><circle cx="18" cy="18" r="15" class="on" style="stroke-dasharray:' + (C * gp).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg><b>' + tx + '</b><small>/' + goal + ' XP</small></span>' +
    '<span class="chip st-lv" title="' + ST.xp + ' XP total">Lv <b>' + lv + '</b><i class="lvbar"><i style="width:' + pct + '%"></i></i></span>' +
    '<span class="chip st-m" title="Kata dikuasai">' + ic('star') + '<b>' + mastered() + '</b><small>dikuasai</small></span>' +
    '<button class="chip icon" data-act="theme" aria-label="Ganti tema">' + ic(ST.set.theme === 'light' ? 'moon' : 'sun') + '</button>' +
    '<button class="chip icon" data-act="sound" aria-label="Suara">' + ic(ST.set.sound ? 'sound' : 'mute') + '</button></div>';
}

function filters() {
  const s = ST.set, tops = TOPICS.filter(t => !s.lv || t.lv === s.lv);
  SESSION.weak = false; const n = poolBase().length;
  return '<div class="filters"><div class="frow"><div class="seg lvseg">' + LVN.map((l, i) => '<button data-lv="' + i + '" class="' + (s.lv === i ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' +
    '<span class="poolc">' + ic('book') + '<b>' + n + '</b> kata dalam pilihan</span>' +
    (s.topics.length ? '<button class="link" data-act="alltopics">Semua topik</button>' : '') + '</div>' +
    '<div class="topics">' + tops.map(t => '<button data-t="' + t.id + '" class="tp' + (s.topics.includes(t.id) ? ' on' : '') + '"><span>' + esc(t.name) + '</span><small>' + t.list.length + '</small></button>').join('') + '</div></div>';
}

function card(g) {
  const best = ST.best[g.id] || 0, plays = ST.plays[g.id] || 0;
  return '<article class="gcard" style="--ga:' + g.color[0] + ';--gb:' + g.color[1] + '" data-g="' + g.id + '"><div class="gart">' + gameArt(g.id) + '<span class="gtag">' + esc(g.tag) + '</span>' + (plays === 0 ? '<span class="gnew">BARU</span>' : '') + '</div>' +
    '<div class="gbody"><h3>' + esc(g.name) + '</h3><p>' + esc(g.desc) + '</p><div class="gmeta">' + (best ? ic('trophy') + 'Terbaik ' + best : 'Belum dimainkan') + (g.tts && !TTS.ok ? ' · tanpa suara' : '') + '</div>' +
    '<button class="btn gplay" data-play="' + g.id + '">MAIN SEKARANG' + ic('arrow') + '</button></div></article>';
}

function homeView() {
  const due = dueWords().length, weak = weakWords().length;
  const daily = GAMES[(new Date().getDate() * 7 + new Date().getMonth()) % GAMES.length];
  let h = '<section class="hero"><div class="hl"><div class="hicon">' + ic('grid') + '</div><div><h1>Game Belajar Bahasa Inggris</h1><p>Main sebentar setiap hari, kosakata menempel lebih lama. ' + WORDS.length + ' kata · ' + TOPICS.length + ' topik · ' + GAMES.length + ' game.</p></div></div>' +
    '<div class="hacts"><button class="btn" data-act="random">' + ic('dice') + 'Main acak</button>' +
    '<button class="btn alt" data-play="hafalan">' + ic('cards') + 'Hafalan' + (due ? ' <span class="cnt">' + due + '</span>' : '') + '</button>' +
    '<button class="btn alt" data-act="weak" ' + (weak < 8 ? 'disabled title="Butuh minimal 8 kata yang sering salah"' : '') + '>' + ic('target') + 'Kata lemah' + (weak ? ' <span class="cnt">' + weak + '</span>' : '') + '</button></div>' +
    '<div class="daily" style="--ga:' + daily.color[0] + ';--gb:' + daily.color[1] + '"><small>Tantangan hari ini</small><b>' + esc(daily.name) + '</b><button class="link" data-play="' + daily.id + '">Main ' + ic('arrow') + '</button></div></section>';
  h += filters();
  for (const gr of GROUPS) {
    const gs = GAMES.filter(g => g.group === gr.id);
    h += '<section class="grp"><div class="gh"><h2>' + esc(gr.name) + '</h2><span class="badge">' + gs.length + '</span><small>' + esc(gr.sub) + '</small></div><div class="ggrid">' + gs.map(card).join('') + '</div></section>';
  }
  const hist = ST.hist.slice(0, 8);
  const ranks = GAMES.filter(g => ST.best[g.id]).sort((a, b) => ST.best[b.id] - ST.best[a.id]).slice(0, 8);
  h += '<section class="two"><div class="panel"><h2>Aktivitas terbaru</h2>' + (hist.length ? '<ul class="hist">' + hist.map(x => { const g = GBY(x.g); return g ? '<li><i style="--ga:' + g.color[0] + ';--gb:' + g.color[1] + '"></i><div><b>' + esc(g.name) + '</b><small>' + ago(x.t) + ' · ' + x.acc + '% tepat · ' + x.n + ' soal</small></div><span>' + x.s + '<small>+' + x.xp + ' XP</small></span></li>' : ''; }).join('') + '</ul>' : '<p class="empty">Belum ada permainan. Pilih game di atas untuk mulai!</p>') + '</div>' +
    '<div class="panel"><h2>Skor terbaikmu</h2>' + (ranks.length ? '<ol class="rank">' + ranks.map((g, i) => '<li><span class="no">' + (i + 1) + '</span><b>' + esc(g.name) + '</b><span>' + ST.best[g.id] + '</span></li>').join('') + '</ol>' : '<p class="empty">Skor tertinggi tiap game akan muncul di sini.</p>') +
    '<h2 class="mt">7 hari terakhir</h2>' + week() + '</div></section>';
  return h;
}

function week() {
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(Date.now() - (6 - i) * DAY); return { k: today(d), l: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][d.getDay()] }; });
  const mx = Math.max(ST.set.goal, ...days.map(d => ST.days[d.k] || 0));
  return '<div class="week">' + days.map(d => { const v = ST.days[d.k] || 0; return '<div class="wk' + (v >= ST.set.goal ? ' met' : '') + '"><i style="height:' + Math.max(4, v / mx * 100) + '%"></i><small>' + d.l + '</small><b>' + (v || '') + '</b></div>'; }).join('') + '</div>';
}

function ago(t) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'baru saja'; if (s < 3600) return Math.floor(s / 60) + ' menit lalu'; if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
  return Math.floor(s / 86400) + ' hari lalu';
}

function wordsView() {
  const cnt = [0, 0, 0, 0, 0, 0], seen = Object.keys(ST.m).length;
  for (const r of Object.values(ST.m)) cnt[r[0]]++;
  const LB = ['Baru dilihat', 'Kenal', 'Mulai ingat', 'Ingat', 'Dikuasai', 'Hafal'];
  let list = WORDS.filter(w => (!wt || w.t === wt || (wt === '_weak' && weakWords().includes(w)) || (wt === '_seen' && ST.m[w.en])) && (!wq || w.en.includes(wq) || w.id.toLowerCase().includes(wq)));
  const total = list.length; list = list.slice(0, 400);
  return '<section class="wv"><div class="wvh"><h1>Kosakata saya</h1><p>' + seen + ' dari ' + WORDS.length + ' kata sudah pernah dilatih · ' + mastered() + ' dikuasai · ' + dueWords().length + ' jatuh tempo diulang</p></div>' +
    '<div class="mbars">' + cnt.map((n, i) => '<div class="mb b' + i + '"><b>' + n + '</b><small>' + LB[i] + '</small><i style="width:' + (seen ? n / seen * 100 : 0) + '%"></i></div>').join('') + '</div>' +
    '<div class="wvf"><label class="search">' + ic('search') + '<input id="wq" placeholder="Cari kata Inggris atau arti…" value="' + esc(wq) + '"></label><select id="wt"><option value="">Semua topik</option><option value="_seen"' + (wt === '_seen' ? ' selected' : '') + '>Pernah dilatih</option><option value="_weak"' + (wt === '_weak' ? ' selected' : '') + '>Kata lemah</option>' +
    [1, 2, 3].map(l => '<optgroup label="' + LVN[l] + '">' + TOPICS.filter(t => t.lv === l).map(t => '<option value="' + t.id + '"' + (wt === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>').join('') + '</optgroup>').join('') + '</select></div>' +
    '<div class="wlist">' + list.map(w => { const r = ST.m[w.en], b = r ? r[0] : -1; return '<div class="wi"><button class="spk" data-say="' + esc(enOf(w)) + '" aria-label="Ucapkan">' + ic('sound') + '</button><div class="wt"><b>' + esc(enOf(w)) + '</b><span>' + esc(w.id) + '</span></div><small class="wtp">' + esc(TOPIC[w.t].name) + '</small><span class="dots" title="' + (r ? LB[b] + ' · ' + r[2] + '/' + r[1] + ' benar' : 'Belum dilatih') + '">' + [1, 2, 3, 4, 5].map(i => '<i class="' + (b >= i ? 'on' : '') + '"></i>').join('') + '</span></div>'; }).join('') + '</div>' +
    (total > list.length ? '<p class="empty">Menampilkan 400 dari ' + total + ' kata — persempit dengan pencarian atau topik.</p>' : '') + (!total ? '<p class="empty">Tidak ada kata yang cocok.</p>' : '') + '</section>';
}

function setView() {
  const s = ST.set, voices = TTS.voices;
  return '<section class="sv"><h1>Pengaturan</h1>' +
    '<div class="panel"><div class="srow"><div><b>Efek suara</b><small>Bunyi benar, salah, ledakan</small></div><button class="tog' + (s.sound ? ' on' : '') + '" data-set="sound"><i></i></button></div>' +
    '<div class="srow"><div><b>Tema</b><small>Gelap atau terang</small></div><div class="seg">' + ['dark', 'light'].map(t => '<button data-theme="' + t + '" class="' + (s.theme === t ? 'on' : '') + '">' + (t === 'dark' ? 'Gelap' : 'Terang') + '</button>').join('') + '</div></div>' +
    '<div class="srow"><div><b>Kesulitan bawaan</b><small>Bisa diganti juga sebelum tiap game</small></div><div class="seg">' + [1, 2, 3].map(d => '<button data-diff="' + d + '" class="' + (s.diff === d ? 'on' : '') + '">' + DIFF[d] + '</button>').join('') + '</div></div>' +
    '<div class="srow"><div><b>Target XP harian</b><small>Untuk hitungan hari beruntun</small></div><div class="seg">' + [50, 100, 200, 300].map(g => '<button data-goal="' + g + '" class="' + (s.goal === g ? 'on' : '') + '">' + g + '</button>').join('') + '</div></div></div>' +
    '<div class="panel"><div class="srow"><div><b>Suara pengucapan</b><small>' + (TTS.ok ? voices.length + ' suara bahasa Inggris di perangkat ini' : 'Browser ini tidak mendukung text-to-speech') + '</small></div>' +
    (TTS.ok ? '<select id="voice"><option value="">Otomatis</option>' + voices.map(v => '<option' + (v.name === s.voice ? ' selected' : '') + '>' + esc(v.name) + '</option>').join('') + '</select>' : '') + '</div>' +
    (TTS.ok ? '<div class="srow"><div><b>Kecepatan bicara</b><small id="ratev">' + s.rate.toFixed(2) + '×</small></div><input type="range" id="rate" min="0.5" max="1.2" step="0.05" value="' + s.rate + '"></div><div class="srow"><div><b>Coba suara</b><small>“Practice makes perfect.”</small></div><button class="btn alt" data-act="testvoice">' + ic('sound') + 'Putar</button></div>' : '') + '</div>' +
    '<div class="panel"><div class="srow"><div><b>Progres</b><small>' + ST.xp + ' XP · ' + Object.keys(ST.m).length + ' kata dilatih · tersimpan di akun Portal AMATU</small></div><button class="btn danger" data-act="reset">Hapus progres</button></div></div></section>';
}

function renderHome() {
  applyTheme();
  $('#top').innerHTML = topbar();
  $$('.nav [data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === VIEW));
  const m = $('#view');
  m.innerHTML = VIEW === 'words' ? wordsView() : VIEW === 'settings' ? setView() : homeView();
  if (VIEW === 'words') {
    const q = $('#wq'); q.oninput = () => { wq = q.value.trim().toLowerCase(); const p = q.selectionStart; renderHome(); const n = $('#wq'); n.focus(); n.setSelectionRange(p, p); };
    $('#wt').onchange = e => { wt = e.target.value; renderHome(); };
  }
  if (VIEW === 'settings' && TTS.ok) {
    const v = $('#voice'); if (v) v.onchange = () => { ST.set.voice = v.value; save(); say('Hello! Nice to meet you.'); };
    const r = $('#rate'); if (r) r.oninput = () => { ST.set.rate = +r.value; $('#ratev').textContent = ST.set.rate.toFixed(2) + '×'; save(); };
  }
}
window.renderHome = renderHome;

document.addEventListener('click', e => {
  const t = e.target;
  const pl = t.closest('[data-play]'); if (pl) { SFX.ac(); openGame(pl.dataset.play); return; }
  const gc = t.closest('.gcard'); if (gc && !t.closest('button')) { SFX.ac(); openGame(gc.dataset.g); return; }
  const v = t.closest('[data-view]'); if (v) { VIEW = v.dataset.view; renderHome(); $('#main').scrollTop = 0; return; }
  const sp = t.closest('#view [data-say]'); if (sp) { say(sp.dataset.say); return; }
  const lv = t.closest('[data-lv]'); if (lv) { ST.set.lv = +lv.dataset.lv; ST.set.topics = ST.set.topics.filter(id => !ST.set.lv || TOPIC[id].lv === ST.set.lv); save(); renderHome(); return; }
  const tp = t.closest('[data-t]'); if (tp) { const id = tp.dataset.t, a = ST.set.topics; ST.set.topics = a.includes(id) ? a.filter(x => x !== id) : a.concat(id); save(); renderHome(); return; }
  const th = t.closest('[data-theme]'); if (th) { ST.set.theme = th.dataset.theme; save(); renderHome(); return; }
  const df = t.closest('[data-diff]'); if (df) { ST.set.diff = +df.dataset.diff; save(); renderHome(); return; }
  const gl = t.closest('[data-goal]'); if (gl) { ST.set.goal = +gl.dataset.goal; save(); renderHome(); return; }
  const sb = t.closest('[data-set=sound]'); if (sb) { ST.set.sound = !ST.set.sound; save(); renderHome(); return; }
  const a = t.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act;
  if (act === 'theme') { ST.set.theme = ST.set.theme === 'light' ? 'dark' : 'light'; save(); renderHome(); }
  if (act === 'sound') { ST.set.sound = !ST.set.sound; save(); renderHome(); if (ST.set.sound) SFX.ok(); }
  if (act === 'alltopics') { ST.set.topics = []; save(); renderHome(); }
  if (act === 'random') { const g = GAMES[ri(GAMES.length)]; openGame(g.id); }
  if (act === 'weak') { const ws = ['bs', 'pasang', 'dengar', 'susun', 'tebak', 'gelembung']; openGame(ws[ri(ws.length)], { weak: true }); }
  if (act === 'testvoice') say('Practice makes perfect.');
  if (act === 'reset' && confirm('Hapus semua progres game (XP, skor, dan hafalan kata)?')) { const set = ST.set; ST = JSON.parse(JSON.stringify(DEF)); ST.set = set; save(true); renderHome(); }
});

// game straight from the URL hash (#meteor) — handy for sharing one game
function boot() {
  renderHome();
  const id = location.hash.slice(1); if (id && GBY(id)) { history.replaceState(null, '', location.pathname + location.search); openGame(id); }
  if (TTS.ok) setTimeout(() => { TTS.load(); if (VIEW === 'settings') renderHome(); }, 800);
  if (window.visualViewport) {
    const vv = visualViewport, fit = () => { const p = $('#play'); if (p) { p.style.height = vv.height + 'px'; p.style.top = vv.offsetTop + 'px'; } };
    vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit);
  }
}
addEventListener('storage', e => { if (e.key === KEY && e.newValue && !PLAY.c) { try { ST = Object.assign(JSON.parse(JSON.stringify(DEF)), JSON.parse(e.newValue)); ST.set = Object.assign({}, DEF.set, ST.set); renderHome(); } catch { } } });
boot();
