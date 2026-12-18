'use strict';
// ---------- kuis & kartu: Duel Kilat, Benar/Salah, Dengar & Pilih, Pasangkan, Kartu Memori, Lengkapi Kalimat, Kartu Hafalan ----------

defGame({
  id: 'duel', name: 'Duel Kilat', tag: 'VS BOT', group: 'aksi', color: ['#f43f5e', '#9f1239'],
  desc: 'Adu cepat menjawab arti kata melawan bot. Jawaban benar tercepat menyerang lawan.',
  how: ['Pilih jawaban yang benar secepat mungkin (tombol 1–4 juga bisa)', 'Makin cepat, serangan makin kuat', 'Salah jawab = kamu terkunci di ronde itu', 'Habiskan HP bot sebelum 15 ronde'],
  start(c) {
    const BOT = [null, { n: 'Bot Santai', min: 3.4, max: 6.2, acc: .6 }, { n: 'Bot Gesit', min: 2.3, max: 4.5, acc: .76 }, { n: 'Bot Juara', min: 1.4, max: 3.1, acc: .9 }][c.diff];
    const R = 15, LIM = 9;
    c.stage.innerHTML = '<div class="duel"><div class="fighters">' +
      '<div class="ft me"><div class="av">' + mascot('#3b82f6') + '</div><div class="hpw"><b>Kamu</b><div class="hp"><i></i></div><small>100</small></div></div>' +
      '<div class="vs">VS</div>' +
      '<div class="ft bot"><div class="hpw"><b>' + BOT.n + '</b><div class="hp"><i></i></div><small>100</small></div><div class="av">' + mascot('#ef4444', { bot: true }) + '</div></div></div>' +
      '<div class="qcard"><small class="dir"></small><div class="qword"></div><div class="botst"></div></div><div class="ch"></div></div>';
    const st = c.stage, hpI = $$('.hp i', st), hpS = $$('.hpw small', st), ch = $('.ch', st), bst = $('.botst', st);
    const hp = [100, 100]; let round = 0, S = null;
    const setHp = () => hp.forEach((v, i) => { hpI[i].style.width = v + '%'; hpS[i].textContent = v; hpI[i].classList.toggle('low', v <= 30); });
    const hit = i => { const f = $$('.ft', st)[i]; f.classList.remove('hit'); void f.offsetWidth; f.classList.add('hit'); };
    c.loop(() => { if (S && !S.done) c.setTime(LIM - (c.gt - S.t0) / 1000, 3); });
    function next() {
      if (hp[0] <= 0 || hp[1] <= 0 || round >= R) return finish();
      round++; c.prog(round - 1, R); delete ch.dataset.lock;
      const w = pick(1)[0], dir = c.diff === 1 || Math.random() < .6 ? 'en' : 'id';
      const ops = options(w, 4, dir === 'en' ? 'id' : 'en'), ci = ops.indexOf(w);
      $('.dir', st).textContent = 'Ronde ' + round + ' · ' + (dir === 'en' ? 'Apa artinya?' : 'Bahasa Inggrisnya?');
      $('.qword', st).textContent = dir === 'en' ? enOf(w) : w.id;
      bst.innerHTML = '<span class="dots"><i></i><i></i><i></i></span> ' + BOT.n + ' berpikir';
      S = { w, ci, done: false, me: null, t0: c.gt };
      S.bs = c.choices(ch, ops.map(o => dir === 'en' ? o.id : enOf(o)), (i, b) => {
        if (S.done || S.me) return;
        if (i === ci) { S.me = 'ok'; b.classList.add('ok'); c.ok(w); strike(0, (c.gt - S.t0) / 1000); }
        else { S.me = 'bad'; b.classList.add('bad'); c.bad(w); ch.dataset.lock = 1; if (S.botBad) resolve(); }
      });
      const bt = rnd(BOT.min, BOT.max) * 1000, bOk = Math.random() < BOT.acc;
      S.bt = c.after(bt, () => {
        if (S.done) return;
        if (bOk) { S.bs[ci].classList.add('botpick'); strike(1, bt / 1000); }
        else { S.botBad = true; bst.textContent = BOT.n + ' salah jawab!'; if (S.me === 'bad') resolve(); }
      });
      S.to = c.after(LIM * 1000, () => { if (!S.done) resolve(); });
    }
    function strike(who, sec) {
      const dmg = Math.round(12 + Math.max(0, 8 - sec * 2));
      hp[1 - who] = Math.max(0, hp[1 - who] - dmg); setHp(); hit(1 - who);
      const r = $$('.ft', st)[1 - who].getBoundingClientRect(), sr = st.getBoundingClientRect();
      c.float('-' + dmg, r.left - sr.left + r.width / 2, r.top - sr.top + 20, who ? 'bad' : 'ok');
      if (who === 0) { c.add(dmg * 10); bst.textContent = 'Seranganmu kena ' + dmg + '!'; } else { SFX.boom(); bst.textContent = BOT.n + ' lebih cepat!'; }
      resolve();
    }
    function resolve() {
      S.done = true; ch.dataset.lock = 1; c.cancel(S.bt); c.cancel(S.to);
      S.bs[S.ci].classList.add('ok');
      if (!S.me) c.rec(S.w, false);
      c.after(1150, next);
    }
    function finish() {
      const won = hp[0] > hp[1]; if (won) c.add(500);
      c.end({ title: won ? 'Kamu menang!' : hp[0] === hp[1] ? 'Seri!' : BOT.n + ' menang', sub: 'HP akhir ' + hp[0] + ' lawan ' + hp[1] });
    }
    setHp(); next();
  }
});

defGame({
  id: 'bs', name: 'Benar atau Salah', tag: 'CEPAT', group: 'aksi', color: ['#22c55e', '#15803d'],
  desc: 'Pasangan kata muncul bertubi-tubi. Putuskan benar atau salah sebelum waktu habis.',
  how: ['Lihat kata Inggris dan artinya', 'Tekan Benar (→) atau Salah (←)', 'Benar beruntun = pengali skor sampai ×5', 'Salah memotong waktu 3 detik'],
  start(c) {
    const T = [0, 75, 60, 45][c.diff]; let time = T, cur = null, n = 0;
    c.stage.innerHTML = '<div class="tf"><div class="mult"></div><div class="tfcard"><div class="en"></div><div class="eq">=</div><div class="id"></div></div>' +
      '<div class="tfbtns"><button class="btn no">' + ic('x') + 'Salah<kbd>←</kbd></button><button class="btn yes">' + ic('check') + 'Benar<kbd>→</kbd></button></div><div class="tfnote"></div></div>';
    const st = c.stage, card = $('.tfcard', st), note = $('.tfnote', st);
    function next() {
      const w = pick(1)[0], truth = Math.random() < .5;
      const shown = truth ? w : options(w, 3, 'id').find(o => o !== w);
      cur = { w, truth, shown, t: c.gt };
      $('.en', st).textContent = enOf(w); $('.id', st).textContent = shown.id;
      card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
    }
    function answer(v) {
      if (!cur || c.ended) return;
      const right = v === cur.truth, { w, truth } = cur;
      if (right) {
        const mult = Math.min(5, 1 + Math.floor(c.combo / 3));
        if (truth) c.ok(w); else c.ok(null);
        c.add(10 * mult); c.flash('ok'); note.innerHTML = '';
      } else {
        c.bad(w); time -= 3; c.flash('bad');
        note.innerHTML = ic('x') + '<b>' + esc(enOf(w)) + '</b> = ' + esc(w.id);
      }
      const m = Math.min(5, 1 + Math.floor(c.combo / 3));
      $('.mult', st).innerHTML = c.combo >= 3 ? ic('bolt') + '×' + m + ' · ' + c.combo + ' beruntun' : '';
      n++; next();
    }
    $('.no', st).onclick = () => answer(false); $('.yes', st).onclick = () => answer(true);
    c.key(e => {
      if (/^(ArrowLeft|s|f)$/i.test(e.key)) { e.preventDefault(); answer(false); }
      if (/^(ArrowRight|b|j)$/i.test(e.key)) { e.preventDefault(); answer(true); }
    });
    c.loop(dt => { time -= dt; c.setTime(time); c.prog(T - time, T); if (time <= 0 && !c.ended) c.end({ sub: n + ' pasangan dijawab' }); });
    next();
  }
});

defGame({
  id: 'dengar', name: 'Dengar & Pilih', tag: 'SUARA', group: 'dengar', tts: true, color: ['#06b6d4', '#0e7490'],
  desc: 'Dengarkan pelafalan kata bahasa Inggris, lalu pilih kata atau artinya yang tepat.',
  how: ['Kata diucapkan otomatis — tekan speaker untuk ulang', 'Tombol kura-kura = ucapan pelan', 'Pilih jawaban (tombol angka juga bisa)', 'Makin cepat makin besar poinnya'],
  start(c) {
    const R = 12; let r = 0;
    c.stage.innerHTML = '<div class="listen"><div class="spk"><button class="spkbtn">' + ic('sound') + '</button><button class="slow" title="Pelan">' + ic('turtle') + '</button></div><p class="lq"></p><div class="ch"></div><p class="lmean"></p></div>';
    const st = c.stage, ch = $('.ch', st); let cur;
    const speak = slow => { if (cur) { if (TTS.ok) say(enOf(cur.w), slow ? .55 : undefined); const b = $('.spkbtn', st); b.classList.remove('ringing'); void b.offsetWidth; b.classList.add('ringing'); } };
    $('.spkbtn', st).onclick = () => speak(); $('.slow', st).onclick = () => speak(true);
    function next() {
      if (r >= R) return c.end();
      r++; c.prog(r - 1, R); delete ch.dataset.lock; $('.lmean', st).textContent = '';
      const w = pick(1, x => x.alpha)[0];
      const spell = c.diff === 3 || (c.diff === 2 && r % 2 === 0) || !TTS.ok;
      const ops = spell ? lookalikes(w, c.diff === 3 ? 6 : 4) : options(w, 4, 'id');
      cur = { w, t: c.gt };
      $('.lq', st).innerHTML = !TTS.ok ? 'Pilih ejaan yang benar untuk: <b>' + esc(w.id) + '</b>' : spell ? 'Kata mana yang kamu dengar?' : 'Apa arti kata yang kamu dengar?';
      const ci = ops.indexOf(w);
      c.choices(ch, ops.map(o => spell ? enOf(o) : o.id), (i, b, bs) => {
        ch.dataset.lock = 1;
        if (i === ci) { b.classList.add('ok'); c.ok(w, Math.max(30, Math.round(110 - (c.gt - cur.t) / 100))); }
        else { b.classList.add('bad'); bs[ci].classList.add('ok'); c.bad(w); }
        $('.lmean', st).innerHTML = '<b>' + esc(enOf(w)) + '</b> = ' + esc(w.id);
        c.after(1300, next);
      }, { cls: spell && ops.length > 4 ? 'six' : '' });
      setTimeout(() => speak(), 250);
    }
    c.onResume = () => speak();
    next();
  }
});

defGame({
  id: 'pasang', name: 'Pasangkan Kata', tag: 'SENTUH', group: 'teka', color: ['#14b8a6', '#0f766e'],
  desc: 'Ketuk kata bahasa Inggris lalu artinya untuk membersihkan papan secepat mungkin.',
  how: ['Ketuk satu kata di kolom kiri dan artinya di kolom kanan', 'Pasangan benar hilang dari papan', 'Salah pasang mengurangi poin', '4 papan — selesaikan secepatnya'],
  start(c) {
    const ROUNDS = 4, N = [0, 4, 5, 6][c.diff]; let round = 0, sel = null, left = 0, t0 = 0, done = 0;
    c.stage.innerHTML = '<div class="pair"><div class="pcol L"></div><div class="pcol R"></div></div>';
    const st = c.stage, L = $('.L', st), Rc = $('.R', st);
    c.loop(() => c.setTime((c.gt - t0) / 1000, -1));
    function board() {
      if (round >= ROUNDS) { c.add(Math.max(0, 400 - Math.round(c.gt / 1000) * 3)); return c.end({ sub: 'Selesai dalam ' + Math.round(c.gt / 1000) + ' detik' }); }
      round++; const ws = pick(N); left = ws.length; sel = null;
      L.innerHTML = ''; Rc.innerHTML = '';
      shuffle(ws).forEach(w => L.appendChild(tile(w, 'en')));
      shuffle(ws).forEach(w => Rc.appendChild(tile(w, 'id')));
    }
    function tile(w, side) {
      const b = el('button', 'ptile ' + side, esc(side === 'en' ? enOf(w) : w.id)); b.w = w; b.side = side;
      b.onclick = () => tap(b); return b;
    }
    function tap(b) {
      if (b.classList.contains('gone') || b.classList.contains('bad')) return;
      SFX.click();
      if (!sel || sel.side === b.side) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); if (b.side === 'en') say(enOf(b.w)); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.w === b.w) {
        a.classList.add('gone'); b.classList.add('gone'); c.ok(a.w, 60); done++; c.prog(done, ROUNDS * N);
        if (--left === 0) c.after(450, board);
      } else {
        const en = a.side === 'en' ? a : b; c.bad(en.w); c.setScore(c.score - 15);
        [a, b].forEach(x => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 500); });
      }
    }
    board();
  }
});

defGame({
  id: 'memori', name: 'Kartu Memori', tag: 'INGATAN', group: 'teka', color: ['#8b5cf6', '#5b21b6'],
  desc: 'Balik kartu dan temukan pasangan kata Inggris dengan artinya. Latih ingatan sekaligus kosakata.',
  how: ['Ketuk dua kartu untuk membaliknya', 'Kartu biru = Inggris, kartu jingga = Indonesia', 'Pasangan cocok tetap terbuka', 'Selesaikan dengan langkah sesedikit mungkin'],
  start(c) {
    const N = [0, 6, 8, 10][c.diff]; let open = [], lock = false, moves = 0, found = 0;
    const ws = pick(N), miss = new Map();
    const cards = shuffle(ws.flatMap(w => [{ w, s: 'en' }, { w, s: 'id' }]));
    c.stage.innerHTML = '<div class="mem c' + (N * 2 <= 12 ? 4 : N * 2 <= 16 ? 4 : 5) + '"></div><p class="memst"></p>';
    const g = $('.mem', c.stage), info = $('.memst', c.stage);
    const upd = () => info.textContent = moves + ' langkah · ' + found + '/' + N + ' pasangan';
    cards.forEach(cd => {
      const long = (cd.s === 'en' ? enOf(cd.w) : cd.w.id).split(' ').some(t => t.length > 11);
      const b = el('button', 'mcard ' + cd.s + (long ? ' long' : ''), '<div class="mi"><div class="mf front">' + ic('star') + '</div><div class="mf back"><span>' + esc(cd.s === 'en' ? enOf(cd.w) : cd.w.id) + '</span></div></div>');
      b.cd = cd; b.onclick = () => flip(b); g.appendChild(b);
    });
    c.loop(() => c.setTime(c.gt / 1000, -1));
    function flip(b) {
      if (lock || b.classList.contains('up')) return;
      b.classList.add('up'); SFX.click(); if (b.cd.s === 'en') say(enOf(b.cd.w)); open.push(b);
      if (open.length < 2) return;
      moves++; const [a, d] = open; open = [];
      if (a.cd.w === d.cd.w) {
        found++; c.ok(a.cd.w, 100); [a, d].forEach(x => x.classList.add('done')); c.prog(found, N);
        if (found === N) { c.add(Math.max(0, (N * 3 - moves) * 20) + Math.max(0, 200 - Math.round(c.gt / 1000) * 2)); c.end({ sub: moves + ' langkah, ' + Math.round(c.gt / 1000) + ' detik' }); }
      } else {
        lock = true;
        [a, d].forEach(x => { const k = x.cd.w.en, m = (miss.get(k) || 0) + 1; miss.set(k, m); if (m === 3) c.rec(x.cd.w, false); });
        c.after(850, () => { a.classList.remove('up'); d.classList.remove('up'); lock = false; });
      }
      upd();
    }
    upd();
  }
});

const STOP = new Set('the a an is are am was were be been to of in on at and or my your his her its our their i you he she it we they this that these those for with very every has have had do does did not can will would should must from by as so but if then than too also'.split(' '));
defGame({
  id: 'lengkapi', name: 'Lengkapi Kalimat', tag: 'KALIMAT', group: 'dengar', color: ['#f59e0b', '#b45309'],
  desc: 'Isi bagian kosong dalam kalimat bahasa Inggris dengan kata yang tepat.',
  how: ['Baca kalimat dan artinya', 'Pilih kata untuk bagian yang kosong', 'Kalimat lengkap dibacakan setelah menjawab', '10 kalimat per permainan'],
  start(c) {
    const lv = ST.set.lv || c.diff, R = 10;
    const pool = shuffle(SENTENCES[lv]).map(s => { const [en, id] = s.split('|'); const toks = en.split(' ');
      const cand = toks.map((t, i) => [i, t.replace(/[^A-Za-z]/g, '').toLowerCase()]).filter(([, k]) => k.length >= 3 && !STOP.has(k) && BY_EN.has(k) && BY_EN.get(k).alpha);
      return cand.length ? { en, id, toks, cand } : null; }).filter(Boolean).slice(0, R);
    let r = 0;
    c.stage.innerHTML = '<div class="cloze"><p class="csent"></p><p class="cid"></p><div class="ch"></div></div>';
    const st = c.stage, ch = $('.ch', st);
    function next() {
      if (r >= pool.length) return c.end();
      const s = pool[r++]; c.prog(r - 1, pool.length); delete ch.dataset.lock;
      const [ti, key] = s.cand[ri(s.cand.length)], w = BY_EN.get(key);
      const show = blank => s.toks.map((t, i) => i === ti ? (blank ? '<span class="blank">' + '&nbsp;'.repeat(Math.max(6, key.length + 2)) + '</span>' : '<span class="fill">' + esc(t) + '</span>') : esc(t)).join(' ');
      $('.csent', st).innerHTML = show(true);
      $('.cid', st).innerHTML = c.diff === 3 ? '<button class="link showid">' + ic('hint') + 'Lihat arti kalimat</button>' : esc(s.id);
      const sb = $('.showid', st); if (sb) sb.onclick = () => { $('.cid', st).textContent = s.id; };
      const ops = options(w, c.diff === 3 ? 6 : 4, 'en', x => x.alpha), ci = ops.indexOf(w);
      c.choices(ch, ops.map(o => enOf(o)), (i, b, bs) => {
        ch.dataset.lock = 1;
        if (i === ci) { b.classList.add('ok'); c.ok(w, 100); } else { b.classList.add('bad'); bs[ci].classList.add('ok'); c.bad(w); }
        $('.csent', st).innerHTML = show(false); $('.cid', st).textContent = s.id; say(s.en);
        c.after(Math.max(1800, s.en.length * 70), next);
      }, { cls: ops.length > 4 ? 'six' : '' });
    }
    next();
  }
});

defGame({
  id: 'hafalan', name: 'Kartu Hafalan', tag: 'ULANG BERKALA', group: 'dengar', color: ['#6366f1', '#3730a3'],
  desc: 'Kartu kilas dengan pengulangan berjarak: kata yang sering lupa muncul lagi lebih cepat.',
  how: ['Ingat arti kata, lalu balik kartu (Spasi)', 'Nilai dirimu: Lupa, Ragu, Ingat, atau Mudah (1–4)', 'Kata “Lupa” diulang lagi di sesi ini', 'Jadwal ulang otomatis: 1, 2, 4, 8, 16 hari'],
  start(c) {
    const base = poolBase();
    let q = base.filter(isDue).sort((a, b) => box(a.en) - box(b.en)).slice(0, 15);
    if (q.length < 15) q = q.concat(pick(15 - q.length, w => box(w.en) < 0 && !q.includes(w)));
    if (q.length < 15) q = q.concat(pick(15 - q.length, w => !q.includes(w)));
    q = q.slice(0, 15);
    const total = q.length, again = new Set(); let idx = 0, cur = null, flipped = false, doneN = 0;
    c.stage.innerHTML = '<div class="flash"><p class="fq"></p><button class="fcard"><div class="fi"><div class="ff front"></div><div class="ff back"></div></div></button>' +
      '<div class="frate" hidden><button data-q="1" class="r1">Lupa<kbd>1</kbd></button><button data-q="2" class="r2">Ragu<kbd>2</kbd></button><button data-q="3" class="r3">Ingat<kbd>3</kbd></button><button data-q="4" class="r4">Mudah<kbd>4</kbd></button></div>' +
      '<p class="fhint">Ketuk kartu atau tekan Spasi untuk membalik</p></div>';
    const st = c.stage, card = $('.fcard', st), rate = $('.frate', st);
    function next() {
      if (!q.length) return c.end({ title: 'Sesi hafalan selesai', sub: doneN + ' kartu diulang' });
      cur = q.shift(); flipped = false; card.classList.remove('up'); rate.hidden = true; $('.fhint', st).hidden = false;
      const en2id = c.diff === 1 || (c.diff === 2 && idx % 2 === 0); idx++;
      const b = box(cur.en);
      $('.fq', st).textContent = (b < 0 ? 'Kata baru' : 'Kotak ' + b + ' dari 5') + ' · ' + (total - q.length) + '/' + total;
      $('.front', st).innerHTML = en2id ? '<b>' + esc(enOf(cur)) + '</b><small>' + esc(TOPIC[cur.t].name) + '</small>' : '<b>' + esc(cur.id) + '</b><small>Bahasa Inggrisnya?</small>';
      $('.back', st).innerHTML = '<b>' + esc(enOf(cur)) + '</b><span>' + esc(cur.id) + '</span><button class="spk2">' + ic('sound') + '</button>';
      $('.back .spk2', st).onclick = e => { e.stopPropagation(); say(enOf(cur)); };
      if (en2id) say(enOf(cur));
      c.prog(total - q.length - 1, total);
    }
    function flip() { if (flipped) return; flipped = true; card.classList.add('up'); rate.hidden = false; $('.fhint', st).hidden = true; SFX.click(); say(enOf(cur)); }
    function rateIt(g) {
      if (!flipped) return;
      const r = ST.m[cur.en] || [0, 0, 0, 0]; r[1]++; if (g >= 3) r[2]++;
      r[0] = g === 1 ? 0 : g === 2 ? Math.max(0, r[0] - 1) : g === 3 ? Math.min(5, r[0] + 1) : Math.min(5, r[0] + 2);
      r[3] = Date.now(); ST.m[cur.en] = r; save();
      const e = c.log.get(cur.en) || { w: cur, ok: 0, bad: 0 }; g >= 3 ? e.ok++ : e.bad++; c.log.set(cur.en, e);
      if (g === 1 && !again.has(cur.en)) { again.add(cur.en); q.splice(Math.min(q.length, 3), 0, cur); }
      if (g >= 3) { SFX.ok(); c.add(g === 4 ? 15 : 10); } else SFX.tone(330, .1, 'triangle', .08);
      doneN++; next();
    }
    card.onclick = flip;
    $$('.frate button', st).forEach(b => b.onclick = () => rateIt(+b.dataset.q));
    c.key(e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } else if (/^[1-4]$/.test(e.key)) rateIt(+e.key); });
    next();
  }
});
