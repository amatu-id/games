'use strict';
// ---------- game aksi (canvas/animasi): Meteor Ketik, Pecah Gelembung, Lari Gerbang, Ular Huruf ----------

function canvasIn(c) {
  const cv = el('canvas', 'gcv'); c.stage.appendChild(cv);
  const g = cv.getContext('2d'), S = { cv, g, W: 1, H: 1 };
  const fit = () => {
    const r = c.stage.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    S.W = Math.max(1, r.width); S.H = Math.max(1, r.height);
    cv.width = Math.round(S.W * d); cv.height = Math.round(S.H * d); cv.style.width = S.W + 'px'; cv.style.height = S.H + 'px';
    g.setTransform(d, 0, 0, d, 0, 0); if (S.onfit) S.onfit();
  };
  const ro = new ResizeObserver(fit); ro.observe(c.stage); fit();
  const prev = c.cleanup; c.cleanup = () => { ro.disconnect(); if (prev) prev(); };
  return S;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const FONT = 'Nunito, "Segoe UI", system-ui, sans-serif';
function particles(list, g, dt) {
  for (const p of list) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
  for (let i = list.length - 1; i >= 0; i--) if (list[i].t <= 0) list.splice(i, 1);
  for (const p of list) { g.globalAlpha = Math.max(0, p.t / p.T); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill(); }
  g.globalAlpha = 1;
}
function burst(list, x, y, col, n, sp = 260) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = rnd(sp * .25, sp); list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, t: rnd(.4, .9), T: .9, col, r: rnd(1.5, 4.2) }); } }
// little round bird used by the canvas games
function drawBird(g, x, y, s, col = '#3b82f6', t = 0, dir = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 30, 24, 6, 0, 0, 6.283); g.fill();
  g.fillStyle = col; g.beginPath(); g.arc(0, 0, 26, 0, 6.283); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(0, 10, 15, 12, 0, 0, 6.283); g.fill();
  const wf = Math.sin(t * 14) * .5;
  g.fillStyle = col; g.save(); g.translate(-24, 2); g.rotate(-.4 + wf); g.beginPath(); g.ellipse(0, 0, 7, 13, 0, 0, 6.283); g.fill(); g.restore();
  g.save(); g.translate(24, 2); g.rotate(.4 - wf); g.beginPath(); g.ellipse(0, 0, 7, 13, 0, 0, 6.283); g.fill(); g.restore();
  for (const ex of [-9, 9]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, -7, 8, 0, 6.283); g.fill(); g.fillStyle = '#0f172a'; g.beginPath(); g.arc(ex + dir * 2, -6, 4, 0, 6.283); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + dir * 2 + 1.4, -7.6, 1.4, 0, 6.283); g.fill(); }
  g.fillStyle = '#f59e0b'; g.beginPath(); g.moveTo(-5, 1); g.lineTo(5, 1); g.lineTo(0, 8); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.moveTo(-6, -24); g.quadraticCurveTo(0, -38, 4, -25); g.fill();
  g.restore();
}

defGame({
  id: 'meteor', name: 'Meteor Ketik', tag: 'KETIK', group: 'aksi', color: ['#6366f1', '#312e81'],
  desc: 'Meteor membawa kata bahasa Inggris beserta artinya. Ketik kata Inggrisnya untuk menembaknya sebelum menghantam kota.',
  how: ['Baca arti (putih) dan kata Inggrisnya (kuning) di setiap meteor', 'Ketik kata Inggrisnya — meteor meledak otomatis', 'Hafalkan pasangan kata dan artinya sambil mengetik', 'Jangan biarkan meteor menyentuh tanah'],
  start(c) {
    const S = canvasIn(c), g = S.g;
    const bar = el('div', 'typebar', '<input autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="Ketik kata bahasa Inggris…">'); c.stage.appendChild(bar);
    const inp = $('input', bar);
    const FALL = [0, 15, 11.5, 8.5][c.diff], MAXA = [0, 2, 3, 4][c.diff], N = 20, LV = [0, 5, 4, 3][c.diff];
    c.setLives(LV, LV);
    const queue = pick(N, w => w.alpha && w.en.length >= 3 && w.en.length <= 10);
    let ms = [], parts = [], beams = [], spawnIn = .4, gap = [0, 3.4, 2.7, 2.1][c.diff], resolved = 0, spawned = 0, shake = 0, ang = -Math.PI / 2, tt = 0, city = [];
    const stars = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + .3, p: Math.random() * 6 }));
    const groundY = () => S.H - 64;
    S.onfit = () => { city = []; let x = -10; while (x < S.W + 20) { const w = rnd(30, 70), h = rnd(26, 80); city.push({ x, w, h, win: Array.from({ length: 12 }, () => Math.random() < .45) }); x += w + rnd(2, 8); } };
    S.onfit();
    const ENF = '800 18px ui-monospace, Menlo, monospace';
    function spawn() {
      const w = queue[spawned++]; g.font = '800 15px ' + FONT;
      let tw = g.measureText(w.id).width; g.font = ENF; tw = Math.max(tw, g.measureText(enOf(w)).width);
      const half = Math.max(52, tw / 2 + 14);
      ms.push({ w, x: rnd(half + 6, Math.max(half + 7, S.W - half - 6)), y: -40, r: rnd(24, 32), vy: (groundY() + 40) / (FALL * rnd(.92, 1.08)) * (1 + spawned * .012), rot: Math.random() * 6, vr: rnd(-1.2, 1.2), half });
    }
    const typed = () => inp.value.trim().toLowerCase();
    inp.addEventListener('input', () => { const m = ms.find(m => m.w.en === typed()); if (m) kill(m); });
    inp.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return; e.preventDefault();
      const v = typed(); if (!v) return; const m = ms.find(m => m.w.en === v);
      if (m) kill(m); else { bar.classList.remove('shake'); void bar.offsetWidth; bar.classList.add('shake'); SFX.tone(200, .08, 'square', .05); inp.select(); }
    });
    c.onResume = () => inp.focus(); setTimeout(() => inp.focus(), 50);
    function kill(m) {
      ms = ms.filter(x => x !== m); const cx = S.W / 2, cy = groundY() + 6;
      ang = Math.atan2(m.y - cy, m.x - cx); beams.push({ x1: cx + Math.cos(ang) * 34, y1: cy + Math.sin(ang) * 34, x2: m.x, y2: m.y, t: .2 });
      SFX.laser(); SFX.boom(); burst(parts, m.x, m.y, '#fbbf24', 26); burst(parts, m.x, m.y, '#f97316', 16);
      const pts = 10 * m.w.en.length + Math.round(Math.max(0, 1 - m.y / groundY()) * 50);
      c.ok(m.w, pts); c.float('+' + pts, m.x, m.y - 24, 'ok'); inp.value = '';
      done();
    }
    function crash(m) {
      ms = ms.filter(x => x !== m); shake = .45; SFX.boom(); burst(parts, m.x, groundY(), '#fb923c', 40, 320);
      c.bad(m.w); c.float(enOf(m.w) + ' = ' + m.w.id, clamp(m.x, 100, S.W - 100), groundY() - 60, 'bad');
      if (c.hurt() <= 0) return c.end({ delay: 1000, sub: resolved + 1 + ' meteor' });
      done();
    }
    function done() { resolved++; c.prog(resolved, N); if (resolved >= queue.length) c.end({ delay: 700 }); }
    c.loop(dt => {
      tt += dt; spawnIn -= dt;
      if (spawned < queue.length && (ms.length === 0 || (spawnIn <= 0 && ms.length < MAXA))) { spawn(); spawnIn = gap; gap = Math.max(1.15, gap * .97); }
      for (const m of ms) { m.y += m.vy * dt; m.rot += m.vr * dt; }
      for (const m of ms.slice()) if (m.y + m.r >= groundY() && !c.ended) crash(m);
      shake = Math.max(0, shake - dt);
      // ---- draw ----
      const W = S.W, H = S.H;
      g.save(); if (shake > 0) g.translate(rnd(-6, 6) * shake * 2, rnd(-6, 6) * shake * 2);
      const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#070726'); sky.addColorStop(.6, '#1e1b4b'); sky.addColorStop(1, '#4c1d95');
      g.fillStyle = sky; g.fillRect(-20, -20, W + 40, H + 40);
      for (const s of stars) { g.globalAlpha = .35 + .65 * Math.abs(Math.sin(tt * 1.4 + s.p)); g.fillStyle = '#fff'; g.beginPath(); g.arc(s.x * W, s.y * (H - 90), s.r, 0, 6.283); g.fill(); }
      g.globalAlpha = 1;
      const pl = g.createRadialGradient(W * .84, H * .2, 4, W * .86, H * .22, 70); pl.addColorStop(0, '#f0abfc'); pl.addColorStop(1, '#7c3aed');
      g.fillStyle = pl; g.beginPath(); g.arc(W * .86, H * .22, 46, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(244,208,254,.5)'; g.lineWidth = 3; g.beginPath(); g.ellipse(W * .86, H * .22, 78, 16, -.35, 0, 6.283); g.stroke();
      const gy = groundY();
      for (const b of city) { g.fillStyle = '#1e1446'; g.fillRect(b.x, gy - b.h, b.w, b.h + 2); g.fillStyle = '#fde68a';
        let k = 0; for (let yy = gy - b.h + 8; yy < gy - 8; yy += 14) for (let xx = b.x + 6; xx < b.x + b.w - 8; xx += 12) { if (b.win[k++ % 12]) g.fillRect(xx, yy, 5, 6); } }
      g.fillStyle = '#2e1065'; g.fillRect(-20, gy, W + 40, H - gy + 20);
      g.fillStyle = '#7c3aed'; g.fillRect(-20, gy, W + 40, 3);
      // cannon
      const cx = W / 2, cy = gy + 6;
      g.save(); g.translate(cx, cy); g.rotate(ang + Math.PI / 2); g.fillStyle = '#94a3b8'; rr(g, -7, -40, 14, 34, 5); g.fill(); g.fillStyle = '#38bdf8'; g.fillRect(-7, -42, 14, 5); g.restore();
      g.fillStyle = '#cbd5e1'; g.beginPath(); g.arc(cx, cy, 20, Math.PI, 0); g.fill(); g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(cx, cy - 4, 6, 0, 6.283); g.fill();
      const v = typed();
      for (const m of ms) {
        const tail = g.createLinearGradient(m.x, m.y - m.r - 70, m.x, m.y);
        tail.addColorStop(0, 'rgba(251,146,60,0)'); tail.addColorStop(1, 'rgba(251,146,60,.75)');
        g.fillStyle = tail; g.beginPath(); g.moveTo(m.x - m.r * .8, m.y); g.lineTo(m.x, m.y - m.r - 80); g.lineTo(m.x + m.r * .8, m.y); g.fill();
        const rock = g.createRadialGradient(m.x - m.r * .3, m.y - m.r * .3, 2, m.x, m.y, m.r); rock.addColorStop(0, '#d6b38a'); rock.addColorStop(1, '#7c4a24');
        g.fillStyle = rock; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 6.283); g.fill();
        g.fillStyle = 'rgba(60,30,10,.35)'; for (let k = 0; k < 3; k++) { const a = m.rot + k * 2.1; g.beginPath(); g.arc(m.x + Math.cos(a) * m.r * .45, m.y + Math.sin(a) * m.r * .45, m.r * .18, 0, 6.283); g.fill(); }
        const hit = v && m.w.en.startsWith(v);
        const lw = m.half * 2, ly = m.y + m.r + 6;
        g.fillStyle = hit ? 'rgba(14,165,233,.92)' : 'rgba(15,23,42,.82)'; rr(g, m.x - lw / 2, ly, lw, 48, 10); g.fill();
        if (hit) { g.strokeStyle = '#7dd3fc'; g.lineWidth = 2; g.stroke(); }
        g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 15px ' + FONT; g.fillText(m.w.id, m.x, ly + 18);
        g.fillStyle = '#fcd34d'; g.font = ENF; g.fillText(enOf(m.w), m.x, ly + 38);
      }
      for (const b of beams) { b.t -= dt; g.strokeStyle = 'rgba(125,211,252,' + Math.max(0, b.t * 5) + ')'; g.lineWidth = 6; g.beginPath(); g.moveTo(b.x1, b.y1); g.lineTo(b.x2, b.y2); g.stroke(); g.strokeStyle = 'rgba(255,255,255,' + Math.max(0, b.t * 5) + ')'; g.lineWidth = 2; g.stroke(); }
      beams = beams.filter(b => b.t > 0);
      particles(parts, g, dt);
      g.restore();
    });
  }
});

defGame({
  id: 'gelembung', name: 'Pecah Gelembung', tag: 'SENTUH', group: 'aksi', color: ['#0ea5e9', '#0369a1'],
  desc: 'Gelembung berisi kata Inggris naik dari dasar laut. Pecahkan yang artinya sesuai sebelum lolos ke permukaan.',
  how: ['Lihat arti kata di bagian atas', 'Ketuk gelembung dengan kata bahasa Inggris yang tepat', 'Salah ketuk mengurangi nyawa', 'Gelembung yang benar jangan sampai lolos'],
  start(c) {
    const N = 15, SPD = [0, 52, 72, 96][c.diff], GAP = [0, 1.1, .9, .72][c.diff], MAXB = [0, 6, 7, 8][c.diff], LV = [0, 5, 4, 3][c.diff];
    c.setLives(LV, LV);
    c.stage.innerHTML = '<div class="bub"><div class="rays"></div><div class="bprompt"><small>Pecahkan gelembung yang artinya</small><b></b></div><div class="bfield"></div>' +
      '<svg class="weed" viewBox="0 0 400 90" preserveAspectRatio="none"><path d="M20 90C10 60 34 50 22 20M60 90c8-30-14-40 0-70M330 90c-10-30 16-46 2-76M372 90c6-24-10-34 4-58" stroke="#065f46" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0 90c60-22 120-22 200-8s150 10 200-6v14z" fill="#0c4a6e"/></svg></div>';
    const st = c.stage, field = $('.bfield', st), targets = pick(N);
    let ti = 0, T = null, dpool = [], bs = [], spawnIn = .2, sinceT = 9, tBad = false;
    function newTarget() {
      if (ti >= targets.length) return c.end();
      T = targets[ti++]; tBad = false; sinceT = 9; c.prog(ti - 1, targets.length);
      const p = $('.bprompt', st); p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); $('b', p).textContent = T.id;
      dpool = options(T, 7, 'en').filter(x => x !== T).concat(pick(3, x => x !== T));
    }
    function spawn(isT) {
      const w = isT ? T : dpool[ri(dpool.length)], W = field.clientWidth, H = field.clientHeight;
      const d = clamp(58 + enOf(w).length * 6.5, 72, 124);
      const b = el('button', 'bb', '<span>' + esc(enOf(w)) + '</span>'); b.style.width = b.style.height = d + 'px';
      const o = { b, w, d, x: rnd(d / 2 + 6, Math.max(d / 2 + 7, W - d / 2 - 6)), y: H + d / 2, ph: Math.random() * 6, sp: SPD * rnd(.85, 1.2) * (1 + ti * .02) };
      b.onpointerdown = e => { e.preventDefault(); tap(o); };
      field.appendChild(b); bs.push(o); if (isT) sinceT = 0;
    }
    function pop(o, kind) { o.dead = true; o.b.classList.add('pop', kind); setTimeout(() => o.b.remove(), 420); bs = bs.filter(x => x !== o); }
    function at(o) { const r = o.b.getBoundingClientRect(), s = st.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top]; }
    function tap(o) {
      if (o.dead || c.ended || c.paused) return;
      if (o.w === T) { pop(o, 'ok'); SFX.pop(); const p = 20 + Math.min(c.combo, 10) * 5; c.ok(T, p); const [x, y] = at(o); c.float('+' + p, x, y, 'ok'); newTarget(); }
      else {
        pop(o, 'bad'); c.bad(null); if (!tBad) { c.rec(T, false); tBad = true; }
        const [x, y] = at(o); c.float(enOf(o.w) + ' = ' + o.w.id, x, y, 'bad');
        if (c.hurt() <= 0) c.end({ delay: 900 });
      }
    }
    c.loop(dt => {
      if (!T) return;
      spawnIn -= dt; sinceT += dt;
      const hasT = bs.some(o => o.w === T);
      if ((spawnIn <= 0 && bs.length < MAXB) || (!hasT && sinceT > 2.4)) { spawn(!hasT && (sinceT > 1.1 || Math.random() < .45)); spawnIn = GAP * rnd(.8, 1.2); }
      for (const o of bs.slice()) {
        o.y -= o.sp * dt;
        const x = o.x + Math.sin(c.gt / 600 + o.ph) * 12;
        o.b.style.transform = 'translate(' + (x - o.d / 2) + 'px,' + (o.y - o.d / 2) + 'px)';
        if (o.y < -o.d / 2) {
          o.b.remove(); bs = bs.filter(x => x !== o);
          if (o.w === T && !c.ended) {
            if (!tBad) { c.rec(T, false); tBad = true; } c.bad(null);
            c.float('Lolos! ' + enOf(T) + ' = ' + T.id, field.clientWidth / 2, 90, 'bad');
            if (c.hurt() <= 0) return c.end({ delay: 900 });
            newTarget();
          }
        }
      }
    });
    newTarget();
  }
});

defGame({
  id: 'lari', name: 'Lari Gerbang', tag: 'REFLEKS', group: 'aksi', color: ['#d946ef', '#86198f'],
  desc: 'Si burung berlari di jalan tiga jalur. Pindah jalur dan masuk ke gerbang dengan kata bahasa Inggris yang benar.',
  how: ['Lihat arti kata di atas layar', 'Pindah jalur dengan ← → atau ketuk sisi layar', 'Masuk ke gerbang yang benar', 'Makin jauh, larinya makin cepat'],
  start(c) {
    const S = canvasIn(c), g = S.g, N = 20;
    const pr = el('div', 'lprompt', '<small>Masuk gerbang yang artinya</small><b></b>'); c.stage.appendChild(pr);
    c.setLives(3, 3);
    const words = pick(N);
    let lane = 1, px = 1, gate = null, gi = 0, v = [0, .2, .26, .32][c.diff], phase = 0, parts = [], spawnT = .6, tt = 0, deco = [], decoT = 0;
    const PD = .04;
    const sOf = d => (1 / (1 + 9 * Math.max(-.05, d)) - .1) / .9;
    const geo = () => ({ hz: S.H * .3, yb: S.H, cx: S.W / 2, RW: Math.min(S.W * .5, 560) });
    const yOf = (d, G) => G.hz + (G.yb - G.hz) * sOf(d);
    const half = (d, G) => G.RW * (.05 + .95 * sOf(d));
    const laneX = (l, d, G) => G.cx + (l - 1) * half(d, G) * 2 / 3;
    function newGate() {
      if (gi >= words.length) return c.end();
      const w = words[gi++], ops = options(w, 3, 'en');
      gate = { w, ops, ci: ops.indexOf(w), d: 1, done: false, res: null }; c.prog(gi - 1, words.length);
      $('b', pr).textContent = w.id; pr.classList.remove('pop'); void pr.offsetWidth; pr.classList.add('pop');
    }
    function resolve() {
      gate.done = true; const G = geo(), x = laneX(lane, PD, G), y = yOf(PD, G) - 40;
      if (lane === gate.ci) { gate.res = 'ok'; c.ok(gate.w, 30 + Math.round(v * 100)); burst(parts, x, y, '#4ade80', 30); v = Math.min(v + .011, .6); say(enOf(gate.w)); }
      else { gate.res = 'bad'; c.bad(gate.w); burst(parts, x, y, '#f87171', 30); c.float(enOf(gate.w) + ' = ' + gate.w.id, S.W / 2, S.H * .42, 'bad'); if (c.hurt() <= 0) c.end({ delay: 1000 }); }
    }
    const move = d => { lane = clamp(lane + d, 0, 2); SFX.click(); };
    c.key(e => { if (/^(ArrowLeft|a)$/i.test(e.key)) { e.preventDefault(); move(-1); } if (/^(ArrowRight|d)$/i.test(e.key)) { e.preventDefault(); move(1); } });
    S.cv.addEventListener('pointerdown', e => { const r = S.cv.getBoundingClientRect(), x = e.clientX - r.left; lane = x < r.width / 3 ? 0 : x < r.width * 2 / 3 ? 1 : 2; SFX.click(); });
    c.loop(dt => {
      tt += dt; phase = (phase + dt * v * 6) % 1; px += (lane - px) * Math.min(1, dt * 14);
      if (!gate) { spawnT -= dt; if (spawnT <= 0) newGate(); }
      else { gate.d -= v * dt; if (!gate.done && gate.d <= PD) resolve(); if (gate.d < -.06) { gate = null; spawnT = .3; } }
      decoT -= dt; if (decoT <= 0) { deco.push({ d: 1, side: -1, k: ri(3) }, { d: 1, side: 1, k: ri(3) }); decoT = .9 / (v * 4); }
      for (const o of deco) o.d -= v * dt; deco = deco.filter(o => o.d > -.05);
      // ---- draw ----
      const G = geo(), W = S.W, H = S.H;
      const sky = g.createLinearGradient(0, 0, 0, G.hz); sky.addColorStop(0, '#60a5fa'); sky.addColorStop(1, '#e0e7ff');
      g.fillStyle = sky; g.fillRect(0, 0, W, G.hz + 2);
      g.fillStyle = '#fef9c3'; g.beginPath(); g.arc(W * .8, G.hz * .45, 26, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; for (const [cx0, cy, s] of [[.18, .3, 1], [.5, .2, .8], [.72, .6, .7]]) { const x = ((cx0 + tt * .006) % 1.2) * W - 40; g.beginPath(); g.arc(x, G.hz * cy, 16 * s, 0, 6.283); g.arc(x + 18 * s, G.hz * cy - 6 * s, 20 * s, 0, 6.283); g.arc(x + 40 * s, G.hz * cy, 15 * s, 0, 6.283); g.fill(); }
      g.fillStyle = '#a78bfa'; g.beginPath(); g.moveTo(0, G.hz); for (let x = 0; x <= W; x += 40) g.lineTo(x, G.hz - 18 - Math.sin(x * .02) * 14 - Math.sin(x * .007) * 10); g.lineTo(W, G.hz); g.fill();
      const K = 26;
      for (let k = 0; k < K; k++) {
        const d1 = k / K, d2 = (k + 1) / K, y1 = yOf(d1, G), y2 = yOf(d2, G), band = Math.floor(d1 * 13 + phase * 2) % 2;
        g.fillStyle = band ? '#4ade80' : '#22c55e'; g.fillRect(0, y2, W, y1 - y2 + 1);
        g.fillStyle = band ? '#6366f1' : '#4f46e5';
        g.beginPath(); g.moveTo(G.cx - half(d1, G), y1); g.lineTo(G.cx + half(d1, G), y1); g.lineTo(G.cx + half(d2, G), y2); g.lineTo(G.cx - half(d2, G), y2); g.fill();
        if (band) { g.fillStyle = 'rgba(255,255,255,.75)'; for (const l of [.5, 1.5]) { const xa = G.cx + (l - 1) * half(d1, G) * 2 / 3, xb = G.cx + (l - 1) * half(d2, G) * 2 / 3, wa = 3 * sOf(d1) + .5, wb = 3 * sOf(d2) + .5; g.beginPath(); g.moveTo(xa - wa, y1); g.lineTo(xa + wa, y1); g.lineTo(xb + wb, y2); g.lineTo(xb - wb, y2); g.fill(); } }
        g.fillStyle = band ? '#fbbf24' : '#f97316';
        for (const sd of [-1, 1]) { const xa = G.cx + sd * half(d1, G), xb = G.cx + sd * half(d2, G); g.beginPath(); g.moveTo(xa, y1); g.lineTo(xa + sd * 8 * sOf(d1), y1); g.lineTo(xb + sd * 8 * sOf(d2), y2); g.lineTo(xb, y2); g.fill(); }
      }
      for (const o of deco.slice().sort((a, b) => b.d - a.d)) {
        const s = sOf(o.d), x = G.cx + o.side * (half(o.d, G) + 40 * s + 30 * s * o.k), y = yOf(o.d, G);
        g.fillStyle = '#7c2d12'; g.fillRect(x - 4 * s, y - 50 * s, 8 * s, 50 * s);
        g.fillStyle = ['#15803d', '#16a34a', '#0f766e'][o.k]; g.beginPath(); g.arc(x, y - 62 * s, 26 * s, 0, 6.283); g.fill();
      }
      const drawGate = () => {
        if (!gate) return;
        const d = Math.max(gate.d, -.04), s = sOf(d), y = yOf(d, G), hw = half(d, G), lw = hw * 2 / 3, ph = 64 * s + 6, top = y - 110 * s - ph;
        g.globalAlpha = gate.d < PD ? Math.max(0, 1 + (gate.d - PD) * 14) : 1;
        g.fillStyle = '#334155'; for (let k = 0; k <= 3; k++) { const x = G.cx - hw + k * lw; g.fillRect(x - 3 * s - 1, top, 6 * s + 2, y - top); }
        for (let l = 0; l < 3; l++) {
          const x = G.cx - hw + l * lw + lw * .06, w = lw * .88;
          let col = ['#2563eb', '#9333ea', '#db2777'][l];
          if (gate.done) col = l === gate.ci ? '#16a34a' : (l === lane && gate.res === 'bad') ? '#dc2626' : '#475569';
          g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, x + 3 * s, top + 4 * s, w, ph, 10 * s + 2); g.fill();
          g.fillStyle = col; rr(g, x, top, w, ph, 10 * s + 2); g.fill();
          // frasa (mis. "purchase order") ditulis dua baris supaya muat di gerbang
          const lines = enOf(gate.ops[l]).split(' '), fit = () => Math.max(...lines.map(t => g.measureText(t).width)) <= w * .9;
          let fs = Math.max(8, Math.min(30 * s, ph * .8 / lines.length)); g.font = '900 ' + fs + 'px ' + FONT;
          while (fs > 5 && !fit()) { fs -= .5; g.font = '900 ' + fs + 'px ' + FONT; }
          g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
          lines.forEach((t, k) => g.fillText(t, x + w / 2, top + ph / 2 + 1 + (k - (lines.length - 1) / 2) * fs * 1.1)); g.textBaseline = 'alphabetic';
        }
        g.globalAlpha = 1;
      };
      if (gate && gate.d > PD) drawGate();
      const bs = sOf(PD) * 1.25, bx = laneX(px, PD, G), by = yOf(PD, G) - 34 * bs - Math.abs(Math.sin(tt * 9)) * 8 * bs;
      drawBird(g, bx, by, bs, '#3b82f6', tt, (lane - px) * 2);
      if (gate && gate.d <= PD) drawGate();
      particles(parts, g, dt);
    });
  }
});

defGame({
  id: 'ular', name: 'Ular Huruf', tag: 'ARAH', group: 'aksi', color: ['#84cc16', '#3f6212'],
  desc: 'Gerakkan ular untuk memakan huruf sesuai urutan ejaan kata bahasa Inggris. Huruf salah = nyawa berkurang.',
  how: ['Lihat arti kata dan ejaan yang sudah terkumpul', 'Gerakkan ular dengan tombol panah / WASD atau geser layar', 'Makan huruf berikutnya sesuai urutan ejaan', 'Jangan menabrak dinding atau badanmu sendiri'],
  start(c) {
    const S = canvasIn(c), g = S.g, R = 8, STEP = [0, .2, .155, .12][c.diff];
    const top = el('div', 'sprompt'); c.stage.appendChild(top);
    const pad = el('div', 'dpad', ['up', 'left', 'right', 'down'].map(d => '<button data-d="' + d + '">' + ic(d) + '</button>').join('')); c.stage.appendChild(pad);
    c.setLives(3, 3);
    const len = [null, [3, 5], [3, 7], [4, 8]][c.diff];
    const words = pick(R, w => w.alpha && w.en.length >= len[0] && w.en.length <= len[1]);
    const r0 = c.stage.getBoundingClientRect(), padH = getComputedStyle(pad).display === 'none' ? 0 : 150;
    const COLS = clamp(Math.floor((r0.width - 16) / 36), 10, 22), ROWS = clamp(Math.floor((r0.height - 100 - padH) / 36), 8, 15);
    let cell = 30, ox = 0, oy = 0;
    S.onfit = () => { const ph = getComputedStyle(pad).display === 'none' ? 0 : 150; cell = Math.max(14, Math.floor(Math.min((S.W - 16) / COLS, (S.H - 96 - ph) / ROWS))); ox = Math.round((S.W - cell * COLS) / 2); oy = 88; };
    S.onfit();
    let snake, dir, qd, acc = 0, grow = 0, items = [], wi = 0, w = null, idx = 0, miss = 0, badRec = false, wait = true, freeze = 0, parts = [], tt = 0;
    const reset = () => { const y = Math.floor(ROWS / 2); snake = [{ x: 4, y }, { x: 3, y }, { x: 2, y }]; dir = { x: 1, y: 0 }; qd = []; wait = true; };
    const occ = (x, y) => snake.some(s => s.x === x && s.y === y) || items.some(i => i.x === x && i.y === y);
    function free() { for (let t = 0; t < 400; t++) { const x = ri(COLS), y = ri(ROWS); if (!occ(x, y) && Math.abs(x - snake[0].x) + Math.abs(y - snake[0].y) > 2) return { x, y }; } return { x: 0, y: 0 }; }
    function decoys(n) { const rest = w.en.slice(idx); return shuffle([...'abcdefghiklmnoprstuwy'].filter(ch => !rest.includes(ch))).slice(0, n); }
    function layout() {
      items = [];
      const letters = c.diff === 1 ? [w.en[idx]] : [...w.en.slice(idx)];
      letters.concat(decoys(c.diff === 3 ? 3 : 2)).forEach(ch => { const p = free(); items.push({ x: p.x, y: p.y, ch }); });
    }
    function prompt() { top.innerHTML = '<small>Kata ' + wi + '/' + words.length + ' · ' + esc(w.id) + '</small><b>' + [...w.en].map((ch, i) => '<i class="' + (i < idx ? 'f' : i === idx ? 'n' : '') + '">' + (i < idx ? ch : '') + '</i>').join('') + '</b>' + (wait ? '<em>Tekan arah untuk mulai</em>' : ''); }
    function newWord() { if (wi >= words.length) return c.end(); w = words[wi++]; idx = 0; miss = 0; badRec = false; layout(); prompt(); c.prog(wi - 1, words.length); }
    function turn(x, y) {
      if (c.ended) return;
      const last = qd.length ? qd[qd.length - 1] : dir;
      if (wait) { if (!(x === -dir.x && y === -dir.y)) { dir = { x, y }; } wait = false; prompt(); return; }
      if (x === -last.x && y === -last.y || (x === last.x && y === last.y)) return;
      if (qd.length < 3) qd.push({ x, y });
    }
    const K = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
    c.key(e => { const k = K[e.key] || K[e.key.toLowerCase()]; if (k) { e.preventDefault(); turn(k[0], k[1]); } });
    pad.addEventListener('pointerdown', e => { const b = e.target.closest('[data-d]'); if (!b) return; e.preventDefault(); const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[b.dataset.d]; turn(D[0], D[1]); });
    let sw = null;
    S.cv.addEventListener('pointerdown', e => { sw = [e.clientX, e.clientY]; });
    S.cv.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw[0], dy = e.clientY - sw[1]; sw = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy)); });
    function crash() { SFX.boom(); burst(parts, ox + snake[0].x * cell + cell / 2, oy + snake[0].y * cell + cell / 2, '#fbbf24', 26); if (c.hurt() <= 0) return c.end({ delay: 900 }); reset(); prompt(); }
    function step() {
      if (qd.length) dir = qd.shift();
      const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (h.x < 0 || h.y < 0 || h.x >= COLS || h.y >= ROWS || snake.slice(0, -1).some(s => s.x === h.x && s.y === h.y)) return crash();
      snake.unshift(h); if (grow > 0) grow--; else snake.pop();
      const it = items.find(i => i.x === h.x && i.y === h.y); if (!it) return;
      const cx = ox + h.x * cell + cell / 2, cy = oy + h.y * cell + cell / 2;
      if (it.ch === w.en[idx]) {
        idx++; grow++; items = items.filter(i => i !== it); SFX.pop(); c.add(10); burst(parts, cx, cy, '#a3e635', 14, 160);
        if (idx >= w.en.length) { c.ok(w, 20 * w.en.length); say(w.en); c.float(w.en + ' = ' + w.id, S.W / 2, oy + 40, 'ok'); items = []; freeze = .7; c.after(700, newWord); }
        else if (c.diff === 1) layout();
        prompt();
      } else {
        miss++; c.bad(null); if (miss >= 2 && !badRec) { c.rec(w, false); badRec = true; }
        burst(parts, cx, cy, '#f87171', 16, 160); c.float('Huruf berikutnya bukan ' + it.ch.toUpperCase(), cx, cy - 20, 'bad');
        const p = free(); it.x = p.x; it.y = p.y;
        if (c.hurt() <= 0) c.end({ delay: 900 });
      }
    }
    c.loop(dt => {
      tt += dt;
      if (!wait && w && !c.ended) { if (freeze > 0) freeze -= dt; else { acc += dt; while (acc >= STEP) { acc -= STEP; step(); if (wait || c.ended) { acc = 0; break; } } } }
      // ---- draw ----
      g.fillStyle = '#14532d'; g.fillRect(0, 0, S.W, S.H);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { g.fillStyle = (x + y) % 2 ? '#65a30d' : '#4d7c0f'; g.fillRect(ox + x * cell, oy + y * cell, cell, cell); }
      g.strokeStyle = '#a3e635'; g.lineWidth = 3; g.strokeRect(ox - 1.5, oy - 1.5, cell * COLS + 3, cell * ROWS + 3);
      for (const it of items) {
        const x = ox + it.x * cell, y = oy + it.y * cell, b = Math.sin(tt * 4 + it.x) * 1.5;
        g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, x + 3, y + 5, cell - 6, cell - 6, 7); g.fill();
        g.fillStyle = '#fffbeb'; rr(g, x + 3, y + 3 + b, cell - 6, cell - 6, 7); g.fill();
        g.fillStyle = '#1e293b'; g.font = '900 ' + Math.round(cell * .56) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.ch.toUpperCase(), x + cell / 2, y + cell / 2 + b + 1); g.textBaseline = 'alphabetic';
      }
      snake.forEach((s, i) => {
        const x = ox + s.x * cell + cell / 2, y = oy + s.y * cell + cell / 2, r = cell * (i === 0 ? .48 : .42 - Math.min(.12, i * .006));
        g.fillStyle = i === 0 ? '#2563eb' : i % 2 ? '#3b82f6' : '#60a5fa'; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
        if (i === 0) { for (const k of [-1, 1]) { const ex = x + dir.x * r * .35 + (dir.y ? k * r * .45 : 0), ey = y + dir.y * r * .35 + (dir.x ? k * r * .45 : 0); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, r * .3, 0, 6.283); g.fill(); g.fillStyle = '#0f172a'; g.beginPath(); g.arc(ex + dir.x * r * .1, ey + dir.y * r * .1, r * .15, 0, 6.283); g.fill(); } }
      });
      particles(parts, g, dt);
    });
    reset(); newWord();
  }
});
