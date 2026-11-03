'use strict';
// ---------- ilustrasi: maskot burung bulat + gambar sampul tiap game (SVG 320×180) ----------
function mascotG(col = '#3b82f6', size = 100, o = {}) {
  const s = size / 100;
  return '<g transform="scale(' + s + ')">' +
    '<ellipse cx="50" cy="94" rx="30" ry="5" fill="#000" opacity=".18"/>' +
    '<path d="M38 12 Q46 -2 52 12" fill="' + col + '"/>' +
    '<circle cx="50" cy="52" r="40" fill="' + col + '"/>' +
    '<ellipse cx="50" cy="68" rx="24" ry="19" fill="#fff" opacity=".92"/>' +
    '<ellipse cx="12" cy="56" rx="9" ry="17" fill="' + col + '" transform="rotate(20 12 56)"/><ellipse cx="88" cy="56" rx="9" ry="17" fill="' + col + '" transform="rotate(-20 88 56)"/>' +
    '<circle cx="36" cy="42" r="12" fill="#fff"/><circle cx="64" cy="42" r="12" fill="#fff"/>' +
    '<circle cx="' + (o.bot ? 33 : 38) + '" cy="43" r="6" fill="#0f172a"/><circle cx="' + (o.bot ? 61 : 66) + '" cy="43" r="6" fill="#0f172a"/>' +
    '<circle cx="' + (o.bot ? 35 : 40) + '" cy="41" r="2" fill="#fff"/><circle cx="' + (o.bot ? 63 : 68) + '" cy="41" r="2" fill="#fff"/>' +
    (o.bot ? '<path d="M24 28l22 6M76 28l-22 6" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/><rect x="44" y="0" width="12" height="9" rx="2" fill="#94a3b8"/><circle cx="50" cy="-2" r="4" fill="#fbbf24"/>' : '') +
    '<path d="M43 54h14l-7 10z" fill="#f59e0b"/>' +
    (o.hp ? '<path d="M14 30a36 36 0 0 1 72 0" fill="none" stroke="#1e293b" stroke-width="6"/><rect x="6" y="28" width="14" height="20" rx="6" fill="#1e293b"/><rect x="80" y="28" width="14" height="20" rx="6" fill="#1e293b"/>' : '') +
    '</g>';
}
function mascot(col, o = {}) { return '<svg viewBox="-4 -8 108 108" aria-hidden="true">' + mascotG(col, 100, o) + '</svg>'; }

const A_ = {
  sky(id, a, b) { return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs><rect width="320" height="180" fill="url(#' + id + ')"/>'; },
  bird(x, y, s, col, o) { return '<g transform="translate(' + x + ' ' + y + ')">' + mascotG(col, s, o) + '</g>'; },
  stars(n, seed = 1, col = '#fff') { let s = '', r = seed; const R = () => (r = (r * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) s += '<circle cx="' + (R() * 320).toFixed(1) + '" cy="' + (R() * 120).toFixed(1) + '" r="' + (R() * 1.4 + .4).toFixed(2) + '" fill="' + col + '" opacity="' + (R() * .6 + .4).toFixed(2) + '"/>'; return s; },
  tile(x, y, ch, bg = '#fff', fg = '#1e293b', w = 30, rot = 0) { return '<g transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + (y + w / 2) + ')"><rect x="' + x + '" y="' + (y + 3) + '" width="' + w + '" height="' + w + '" rx="7" fill="#000" opacity=".22"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" rx="7" fill="' + bg + '"/><text x="' + (x + w / 2) + '" y="' + (y + w * .7) + '" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="' + (w * .58) + '" fill="' + fg + '">' + ch + '</text></g>'; },
  pill(x, y, w, h, bg, txt, fs = 13, fg = '#fff') { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '" fill="' + bg + '"/><text x="' + (x + w / 2) + '" y="' + (y + h / 2 + fs * .36) + '" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="' + fs + '" fill="' + fg + '">' + txt + '</text>'; },
  bubble(x, y, r, txt) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#bae6fd" fill-opacity=".28" stroke="#e0f2fe" stroke-width="2"/><ellipse cx="' + (x - r * .4) + '" cy="' + (y - r * .45) + '" rx="' + r * .22 + '" ry="' + r * .14 + '" fill="#fff" opacity=".8" transform="rotate(-30 ' + (x - r * .4) + ' ' + (y - r * .45) + ')"/>' + (txt ? '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="' + Math.round(r * .42) + '" fill="#fff">' + txt + '</text>' : ''); }
};

const ARTS = {
  duel: () => A_.sky('gd1', '#7f1d1d', '#ef4444') +
    '<path d="M160 0 196 180H124z" fill="#fff" opacity=".08"/><path d="M0 150h320v30H0z" fill="#450a0a" opacity=".5"/>' +
    A_.bird(22, 62, 96, '#3b82f6') + A_.bird(202, 62, 96, '#f97316', { bot: true }) +
    '<text x="160" y="104" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="46" fill="#fde047" stroke="#7f1d1d" stroke-width="6" paint-order="stroke" font-style="italic">VS</text>' +
    '<path d="M150 22l12 20-8 2 10 22-22-28 9-2z" fill="#fde047"/>' + A_.pill(28, 26, 86, 12, '#22c55e', '') + A_.pill(206, 26, 86, 12, '#22c55e', '') + '<rect x="206" y="26" width="38" height="12" rx="6" fill="#7f1d1d" opacity=".7"/>',
  bs: () => A_.sky('gb1', '#14532d', '#22c55e') +
    '<rect x="60" y="34" width="200" height="86" rx="18" fill="#fff"/><text x="160" y="72" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="26" fill="#15803d">apple</text><text x="160" y="104" text-anchor="middle" font-family="Nunito,Arial" font-weight="800" font-size="20" fill="#475569">= apel ?</text>' +
    '<rect x="66" y="132" width="86" height="32" rx="12" fill="#ef4444"/><path d="M100 140l16 16M116 140l-16 16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="168" y="132" width="86" height="32" rx="12" fill="#16a34a" stroke="#bbf7d0" stroke-width="3"/><path d="M198 148l8 8 16-16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>' + A_.bird(258, 84, 56, '#3b82f6'),
  dengar: () => A_.sky('gl1', '#164e63', '#06b6d4') +
    '<circle cx="110" cy="92" r="44" fill="#fff" opacity=".14"/><circle cx="110" cy="92" r="62" fill="#fff" opacity=".08"/>' + A_.bird(62, 44, 96, '#3b82f6', { hp: true }) +
    '<path d="M176 70c10 8 10 36 0 44M190 58c18 14 18 54 0 68M204 46c26 20 26 72 0 92" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>' +
    A_.pill(222, 54, 78, 24, '#fff', 'river', 13, '#0e7490') + A_.pill(232, 88, 70, 24, '#0e7490', 'liver', 13) + A_.pill(222, 122, 78, 24, '#0e7490', 'driver', 13),
  pasang: () => A_.sky('gp1', '#134e4a', '#14b8a6') +
    [['dog', 'anjing', 34], ['tree', 'pohon', 82], ['rain', 'hujan', 130]].map(([a, b, y], i) => A_.pill(30, y, 100, 30, i === 1 ? '#fde047' : '#fff', a, 15, '#0f766e') + A_.pill(190, y + (i === 2 ? -96 : i === 0 ? 48 : 48), 100, 30, '#0f766e', b, 15)).join('') +
    '<path d="M130 97C160 97 160 145 190 145" stroke="#fde047" stroke-width="4" fill="none" stroke-dasharray="6 5" stroke-linecap="round"/>',
  memori: () => A_.sky('gm1', '#2e1065', '#8b5cf6') +
    [0, 1, 2, 3].map(i => { const x = 34 + i * 66, y = 32 + (i % 2) * 10, up = i === 1 || i === 2; return '<rect x="' + x + '" y="' + (y + 4) + '" width="54" height="72" rx="10" fill="#000" opacity=".25"/><rect x="' + x + '" y="' + y + '" width="54" height="72" rx="10" fill="' + (up ? (i === 1 ? '#3b82f6' : '#f97316') : '#c4b5fd') + '"/>' + (up ? '<text x="' + (x + 27) + '" y="' + (y + 42) + '" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="13" fill="#fff">' + (i === 1 ? 'moon' : 'bulan') + '</text>' : '<path d="M' + (x + 27) + ' ' + (y + 24) + 'l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#7c3aed"/>'); }).join('') +
    [0, 1, 2, 3].map(i => '<rect x="' + (34 + i * 66) + '" y="118" width="54" height="50" rx="10" fill="#a78bfa" opacity=".7"/>').join(''),
  lengkapi: () => A_.sky('gc1', '#78350f', '#f59e0b') +
    '<rect x="22" y="30" width="276" height="62" rx="16" fill="#fff"/><text x="40" y="68" font-family="Nunito,Arial" font-weight="800" font-size="19" fill="#334155">I drink</text><rect x="118" y="46" width="78" height="30" rx="8" fill="#fef3c7" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="5 4"/><text x="206" y="68" font-family="Nunito,Arial" font-weight="800" font-size="19" fill="#334155">today.</text>' +
    A_.pill(26, 116, 82, 30, '#fff', 'coffee', 15, '#b45309') + A_.pill(118, 116, 82, 30, '#b45309', 'chair', 15) + A_.pill(210, 116, 82, 30, '#b45309', 'slowly', 15),
  hafalan: () => A_.sky('gh1', '#1e1b4b', '#6366f1') +
    '<rect x="92" y="40" width="136" height="96" rx="16" fill="#818cf8" transform="rotate(-8 160 88)"/><rect x="92" y="40" width="136" height="96" rx="16" fill="#a5b4fc" transform="rotate(4 160 88)"/>' +
    '<rect x="92" y="38" width="136" height="96" rx="16" fill="#fff"/><text x="160" y="84" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="24" fill="#3730a3">brave</text><text x="160" y="110" text-anchor="middle" font-family="Nunito,Arial" font-weight="700" font-size="15" fill="#64748b">berani</text>' +
    A_.pill(40, 148, 56, 20, '#ef4444', 'Lupa', 11) + A_.pill(104, 148, 56, 20, '#f59e0b', 'Ragu', 11) + A_.pill(168, 148, 56, 20, '#22c55e', 'Ingat', 11) + A_.pill(232, 148, 56, 20, '#3b82f6', 'Mudah', 11),
  tebak: () => A_.sky('gt1', '#172554', '#3b82f6') +
    [['W', 'miss'], ['O', 'near'], ['R', 'hit'], ['L', 'miss'], ['D', 'hit']].map(([ch, s], i) => A_.tile(48 + i * 46, 30, ch, s === 'hit' ? '#16a34a' : s === 'near' ? '#eab308' : '#475569', '#fff', 40)).join('') +
    'CLEAR'.split('').map((ch, i) => A_.tile(48 + i * 46, 80, ch, i === 2 || i === 4 ? '#16a34a' : '#1e3a8a', '#fff', 40)).join('') +
    [0, 1, 2, 3, 4].map(i => '<rect x="' + (48 + i * 46) + '" y="130" width="40" height="40" rx="7" fill="#1e3a8a" opacity=".6"/>').join(''),
  susun: () => A_.sky('gs1', '#713f12', '#eab308') +
    [0, 1, 2, 3, 4].map(i => '<rect x="' + (62 + i * 40) + '" y="30" width="34" height="38" rx="8" fill="#fff" opacity=".35"/>').join('') + A_.tile(62, 30, 'H', '#fff', '#a16207', 34) + A_.tile(102, 30, 'A', '#fff', '#a16207', 34) +
    [['P', -12], ['Y', 8], ['P', -6]].map(([ch, r], i) => A_.tile(84 + i * 52, 104, ch, '#fde047', '#713f12', 40, r)).join('') + A_.bird(238, 96, 62, '#3b82f6'),
  balon: () => A_.sky('gn1', '#831843', '#f472b6') +
    ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'].map((c0, i) => { const x = 104 + i * 28, y = 44 + (i % 2) * 14; return '<path d="M160 120Q' + ((x + 160) / 2) + ' 100 ' + x + ' ' + (y + 26) + '" stroke="#fce7f3" stroke-width="1.4" fill="none"/><ellipse cx="' + x + '" cy="' + y + '" rx="17" ry="22" fill="' + c0 + '"/><ellipse cx="' + (x - 6) + '" cy="' + (y - 8) + '" rx="4" ry="7" fill="#fff" opacity=".4"/>'; }).join('') +
    A_.bird(132, 112, 56, '#3b82f6') + '<path d="M262 36l8-8M270 44l10 0M262 52l8 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
    ['_', 'E', '_', '_'].map((ch, i) => '<rect x="' + (22 + i * 22) + '" y="146" width="18" height="22" rx="4" fill="#fff" opacity=".9"/><text x="' + (31 + i * 22) + '" y="163" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="14" fill="#9d174d">' + (ch === '_' ? '' : ch) + '</text>').join(''),
  cari: () => A_.sky('gw1', '#064e3b', '#10b981') +
    '<rect x="56" y="18" width="208" height="148" rx="14" fill="#ecfdf5"/>' +
    'GTREEKSBOOKRAMILKPOUZCATN'.split('').map((ch, i) => { const r = Math.floor(i / 5), q = i % 5; return '<text x="' + (84 + q * 38) + '" y="' + (46 + r * 28) + '" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="17" fill="#065f46">' + ch + '</text>'; }).join('') +
    '<rect x="102" y="26" width="132" height="26" rx="13" fill="#f59e0b" opacity=".45"/><rect x="66" y="82" width="30" height="80" rx="15" fill="#3b82f6" opacity=".35"/>',
  dikte: () => A_.sky('gk1', '#7c2d12', '#f59e0b') +
    '<path d="M0 150c60-20 110 10 170-6s110-20 150 0v36H0z" fill="#facc15" opacity=".35"/>' + A_.bird(40, 50, 92, '#3b82f6', { hp: true }) +
    '<g transform="translate(206 38)"><ellipse cx="34" cy="36" rx="30" ry="24" fill="#fde047"/><path d="M14 22h40M10 36h48M14 50h40" stroke="#1c1917" stroke-width="7"/><ellipse cx="22" cy="10" rx="16" ry="11" fill="#fff" opacity=".8"/><ellipse cx="46" cy="10" rx="16" ry="11" fill="#fff" opacity=".8"/><circle cx="62" cy="34" r="5" fill="#1c1917"/></g>' +
    ['b', 'e', 'e', '_'].map((ch, i) => A_.tile(150 + i * 38, 118, ch, '#fff', '#c2410c', 32)).join(''),
  kalimat: () => A_.sky('gk2', '#3b0764', '#a855f7') +
    '<path d="M0 104h320v16H0z" fill="#6b21a8"/><path d="M14 120l-6 60M40 120l-6 60M280 120l6 60M306 120l6 60" stroke="#581c87" stroke-width="6"/>' +
    [['She', '#fff', -4], ['likes', '#fde047', 3], ['tea', '#fff', -2]].map(([t, c0, r], i) => '<g transform="rotate(' + r + ' ' + (60 + i * 92) + ' 90)"><rect x="' + (22 + i * 92) + '" y="72" width="80" height="34" rx="8" fill="#000" opacity=".25" transform="translate(0 4)"/><rect x="' + (22 + i * 92) + '" y="72" width="80" height="34" rx="8" fill="' + c0 + '"/><text x="' + (62 + i * 92) + '" y="95" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="17" fill="#581c87">' + t + '</text></g>').join('') +
    A_.bird(232, 18, 52, '#3b82f6') + A_.pill(40, 140, 120, 26, '#7e22ce', 'Dia suka teh', 13),
  meteor: () => A_.sky('gm2', '#0b0b2e', '#4c1d95') + A_.stars(40, 7) +
    '<circle cx="266" cy="40" r="22" fill="#e879f9"/><ellipse cx="266" cy="40" rx="38" ry="8" fill="none" stroke="#f5d0fe" stroke-width="2.5" transform="rotate(-20 266 40)"/>' +
    [[86, 52, 'kucing'], [190, 30, 'bintang']].map(([x, y, t]) => '<path d="M' + (x - 14) + ' ' + y + 'L' + x + ' ' + (y - 46) + 'L' + (x + 14) + ' ' + y + 'z" fill="#fb923c" opacity=".55"/><circle cx="' + x + '" cy="' + y + '" r="16" fill="#a16207"/><circle cx="' + (x - 4) + '" cy="' + (y - 4) + '" r="4" fill="#78350f"/>' + A_.pill(x - 36, y + 20, 72, 20, '#0f172a', t, 11)).join('') +
    '<path d="M0 150h22v-24h18v24h14v-38h22v38h16v-20h20v20h120v-30h20v30h18v-18h18v18h32v30H0z" fill="#1e1446"/>' +
    '<path d="M160 160L188 36" stroke="#7dd3fc" stroke-width="4"/><path d="M146 162a14 14 0 0 1 28 0z" fill="#cbd5e1"/>',
  gelembung: () => A_.sky('gg1', '#0c4a6e', '#0ea5e9') +
    '<path d="M60 0l-30 180M130 0l-10 180M230 0l20 180" stroke="#fff" stroke-width="22" opacity=".06"/>' +
    A_.bubble(64, 62, 30, 'sea') + A_.bubble(250, 52, 34, 'fish') + A_.bubble(192, 120, 26, 'crab') + A_.bubble(120, 132, 18, '') + A_.bubble(286, 128, 14, '') +
    A_.bird(112, 46, 70, '#3b82f6') + '<path d="M0 166c40-14 80-14 120-4s100 10 200-6v24H0z" fill="#075985"/><path d="M20 180c-6-26 12-30 2-58M300 180c8-22-8-30 2-50" stroke="#065f46" stroke-width="7" fill="none" stroke-linecap="round"/>',
  lari: () => A_.sky('gr1', '#60a5fa', '#e0e7ff') + '<circle cx="262" cy="26" r="14" fill="#fef9c3"/>' +
    '<path d="M0 60h320v120H0z" fill="#4ade80"/><path d="M146 60h28l116 120H30z" fill="#6366f1"/><path d="M155 60l-38 120M165 60l38 120" stroke="#fff" stroke-width="2.5" stroke-dasharray="10 9" opacity=".8"/>' +
    '<rect x="96" y="70" width="128" height="4" fill="#334155"/>' + A_.pill(98, 76, 40, 16, '#2563eb', 'run', 10) + A_.pill(140, 76, 40, 16, '#9333ea', 'sit', 10) + A_.pill(182, 76, 40, 16, '#db2777', 'eat', 10) +
    A_.bird(124, 110, 72, '#3b82f6') + '<circle cx="34" cy="96" r="18" fill="#15803d"/><rect x="31" y="110" width="6" height="18" fill="#7c2d12"/><circle cx="292" cy="100" r="20" fill="#16a34a"/><rect x="289" y="116" width="6" height="18" fill="#7c2d12"/>',
  ular: () => A_.sky('gu1', '#365314', '#65a30d') +
    Array.from({ length: 40 }, (_, i) => { const x = (i % 10) * 32, y = Math.floor(i / 10) * 32 + 20; return (i + Math.floor(i / 10)) % 2 ? '<rect x="' + x + '" y="' + y + '" width="32" height="32" fill="#4d7c0f" opacity=".6"/>' : ''; }).join('') +
    '<path d="M40 132h96v-64h64" stroke="#3b82f6" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="200" cy="68" r="16" fill="#2563eb"/><circle cx="206" cy="62" r="5" fill="#fff"/><circle cx="206" cy="74" r="5" fill="#fff"/><circle cx="208" cy="62" r="2.4" fill="#0f172a"/><circle cx="208" cy="74" r="2.4" fill="#0f172a"/>' +
    A_.tile(236, 54, 'O', '#fffbeb', '#1e293b', 28) + A_.tile(170, 120, 'X', '#fffbeb', '#1e293b', 28) + A_.tile(272, 116, 'G', '#fffbeb', '#1e293b', 28)
};
function gameArt(id) { return '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + (ARTS[id] ? ARTS[id]() : '') + '</svg>'; }
