// İstanbul Zaman Müzesi — 3B mekân
// Ölçüler "BİTİRME ZEMİN KAT PLANI.pdf" üzerinden alınmıştır: 17 aks, aks aralığı 6,53 m,
// x = 1 numaralı akstan doğuya, z = kuzey duvarından güneye (metre), y = kot.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const BAY = 6.53;
export const LEN = 16 * BAY;            // 104.48 m
export const DEPTH = 18;
export const RAMP = { cx: 29.35, cz: 6.44, r0: 3.08, r1: 3.85 };
RAMP.rc = (RAMP.r0 + RAMP.r1) / 2;
export const PLAT = { a0: Math.PI / 6, a1: Math.PI / 6 + 0.56, r1: 5.6, h: 1.2 };
export const MODEL = { x0: 45.6, x1: 63.8, z0: 4.6, z1: 11.7, y: 0.62 };
export const WALK = [[44.75, 12.5, 0], [64.85, 12.5, 0.8], [64.85, 3.55, 0.8], [44.75, 3.55, 0.3], [44.75, 12.5, 0]];
// 1. ASMA KAT — "Zaman Rampası": dönem adaları (+4.50 … +7.50), cephe rampaları, dinlenme alanı (+4.00)
export const MEZZ = {
  islands: [
    { id: 'tarih', name: 'Tarih Öncesi Dönem', yrs: "Yarımburgaz'dan Yenikapı'ya", m2: 96, x1: 28.07, z1: 9.74, x2: 39.74, z2: 17.71, e: 4.5 },
    { id: 'byz', name: 'Byzantion', yrs: 'MÖ 7. yy – MS 330', m2: 83, x1: 48.55, z1: 9.43, x2: 58.18, z2: 17.71, e: 5.0 },
    { id: 'konst', name: 'Konstantinopolis', yrs: '330 – 6. yy', m2: 132, x1: 66.99, z1: 9.01, x2: 81.64, z2: 17.71, e: 5.5 },
    { id: 'bizans', name: 'Bizans İstanbulu', yrs: '6. yy – 1453', m2: 142, x1: 90.43, z1: 0.31, x2: 98.03, z2: 17.71, e: 6.0 },
    { id: 'osm', name: 'Osmanlı İstanbulu', yrs: '1453 – 1923', m2: 95, x1: 70.96, z1: 0.31, x2: 81.54, z2: 8.80, e: 6.5 },
    { id: 'cum', name: 'Cumhuriyet Dönemi', yrs: '1923 – 1980', m2: 95, x1: 50.60, z1: 0.31, x2: 62.17, z2: 7.86, e: 7.0 },
    { id: 'gun', name: 'Günümüz İstanbulu', yrs: '1980 – bugün', m2: 131, x1: 27.25, z1: 0.31, x2: 41.69, z2: 8.80, e: 7.5 },
  ],
  din: [[0.31, 0.31, 19.56, 9.22], [0.31, 9.22, 3.98, 13.83], [12.5, 9.22, 19.56, 13.83], [17.41, 13.83, 19.56, 17.71], [19.56, 0.31, 21.41, 9.22]],
  ramps: [[19.56, 16.76, 4.0, 28.07, 4.5, 1.8], [39.74, 16.76, 4.5, 48.55, 5.0, 1.8], [58.18, 16.76, 5.0, 66.99, 5.5, 1.8], [81.64, 16.76, 5.5, 90.43, 6.0, 1.8],
    [90.43, 1.18, 6.0, 81.54, 6.5, 1.6], [70.96, 1.18, 6.5, 62.17, 7.0, 1.6], [50.60, 1.18, 7.0, 41.69, 7.5, 1.6]],
  stair: { xa: 27.25, ea: 7.5, xb: 21.41, eb: 4.0, z: 1.18, w: 1.6 },
};
export function elevAt(x, z) {
  for (const p of MEZZ.islands) if (x >= p.x1 && x <= p.x2 && z >= p.z1 && z <= p.z2) return p.e;
  for (const [a, b, c, d] of MEZZ.din) if (x >= a && x <= c && z >= b && z <= d) return 4.0;
  for (const [xa, zc, ea, xb, eb, w] of MEZZ.ramps) { if (x >= Math.min(xa, xb) && x <= Math.max(xa, xb) && Math.abs(z - zc) <= w / 2) return ea + (eb - ea) * (x - xa) / (xb - xa); }
  const S = MEZZ.stair; if (x >= S.xb && x <= S.xa && Math.abs(z - S.z) <= S.w / 2) return S.eb + (S.ea - S.eb) * (x - S.xb) / (S.xa - S.xb);
  return null;
}
export const SUN_DIR = new THREE.Vector3(-0.46, 0.14, 0.88).normalize();

const V3 = THREE.Vector3;

/* ---------------- gürültü ---------------- */
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function pnoise(x, y, p = 1e9) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const m = (a) => ((a % p) + p) % p;
  const a = hash(m(xi), m(yi)), b = hash(m(xi + 1), m(yi)), c = hash(m(xi), m(yi + 1)), d = hash(m(xi + 1), m(yi + 1));
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, o = 4, p = 1e9) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * pnoise(x * f, y * f, p * f); f *= 2; a *= 0.5; } return s; }
let seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

/* ---------------- dokular ---------------- */
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function toTex(c, { tile = 1, srgb = true, rx, ry } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx ?? 1 / tile, ry ?? 1 / tile);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function noiseFill(g, w, h, fn) {
  const id = g.getImageData(0, 0, w, h), d = id.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; const r = fn(x, y, d[i], d[i + 1], d[i + 2]);
    d[i] = r[0]; d[i + 1] = r[1]; d[i + 2] = r[2]; d[i + 3] = 255;
  }
  g.putImageData(id, 0, 0);
}
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function stoneWallTex() { // 4 m karo — tarihî kesme taş (Beykoz Kundura cephesi)
  const S = 1024, c = makeCanvas(S, S), g = c.getContext('2d');
  const b = makeCanvas(S, S), gb = b.getContext('2d');
  const pal = ['#cdb995', '#c4ad86', '#d6c4a2', '#bfa37a', '#d1bd98', '#c8b28d', '#b99c74'];
  gb.fillStyle = '#000'; gb.fillRect(0, 0, S, S);
  const rowH = S / 10;
  for (let r = 0; r < 10; r++) {
    let x = -rnd() * 120;
    while (x < S) {
      const w = 130 + rnd() * 150;
      const col = pal[Math.floor(rnd() * pal.length)];
      for (const ox of [0, -S, S]) {
        g.fillStyle = col; g.fillRect(x + ox, r * rowH, w, rowH);
        gb.fillStyle = `rgb(${200 + rnd() * 40},${200},${200})`; gb.fillRect(x + ox + 3, r * rowH + 3, w - 6, rowH - 6);
      }
      x += w;
    }
  }
  noiseFill(g, S, S, (x, y, r, gg, bb) => {
    const n = fbm(x / 40, y / 40, 4, S / 40) * 0.25 + fbm(x / 6, y / 6, 2, S / 6) * 0.12 - 0.19;
    const k = 1 + n; return [r * k, gg * k, bb * k];
  });
  g.strokeStyle = 'rgba(228,216,196,0.95)'; g.lineWidth = 4;
  for (let r = 0; r <= 10; r++) { g.beginPath(); g.moveTo(0, r * rowH); g.lineTo(S, r * rowH); g.stroke(); }
  return { map: toTex(c, { tile: 4 }), bump: toTex(b, { tile: 4, srgb: false }) };
}
function epoxyTex() { // 8 m karo — sıcak gri epoksi
  const S = 512, c = makeCanvas(S, S), g = c.getContext('2d');
  const base = hex('#cbc1b1');
  noiseFill(g, S, S, (x, y) => {
    const n = fbm(x / 160, y / 160, 4, S / 160) - 0.5, f = (hash(x, y) - 0.5) * 0.05;
    const k = 1 + n * 0.12 + f; return [base[0] * k, base[1] * k, base[2] * k];
  });
  g.strokeStyle = 'rgba(120,108,95,0.35)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, 1); g.lineTo(S, 1); g.moveTo(1, 0); g.lineTo(1, S); g.stroke();
  return toTex(c, { tile: 8 });
}
function earthTex() { // 3 m — toprak zemin
  const S = 512, c = makeCanvas(S, S), g = c.getContext('2d');
  noiseFill(g, S, S, (x, y) => {
    const n = fbm(x / 50, y / 50, 5, S / 50), m = fbm(x / 9 + 30, y / 9, 2, S / 9);
    const k = 0.75 + n * 0.5 + (m > 0.68 ? 0.25 : 0) + (hash(x, y) - 0.5) * 0.12;
    return [138 * k, 92 * k, 62 * k];
  });
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${180 + rnd() * 50},${150 + rnd() * 40},${120},${0.5})`; g.beginPath(); g.arc(rnd() * S, rnd() * S, 1 + rnd() * 3, 0, 7); g.fill(); }
  return toTex(c, { tile: 3 });
}
function plasterTex(col = '#ece5da') {
  const S = 256, c = makeCanvas(S, S), g = c.getContext('2d'); const b = hex(col);
  noiseFill(g, S, S, (x, y) => { const k = 1 + (fbm(x / 30, y / 30, 3, S / 30) - 0.5) * 0.06 + (hash(x, y) - 0.5) * 0.025; return [b[0] * k, b[1] * k, b[2] * k]; });
  return toTex(c, { tile: 3 });
}
function pavingTex() {
  const S = 512, c = makeCanvas(S, S), g = c.getContext('2d');
  const pal = ['#a39a8c', '#b2a898', '#9a9081', '#ada392'];
  const n = 8, s = S / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) { g.fillStyle = pal[Math.floor(rnd() * 4)]; g.fillRect(i * s + (j % 2) * s / 2, j * s / 2, s, s / 2); g.fillRect(i * s + (j % 2) * s / 2 - S, j * s / 2, s, s / 2); }
  noiseFill(g, S, S, (x, y, r, gg, bb) => { const k = 0.9 + fbm(x / 20, y / 20, 3, S / 20) * 0.2; return [r * k, gg * k, bb * k]; });
  g.strokeStyle = 'rgba(70,64,56,.6)'; g.lineWidth = 2;
  for (let j = 0; j <= n * 2; j++) { g.beginPath(); g.moveTo(0, j * s / 2); g.lineTo(S, j * s / 2); g.stroke(); }
  return toTex(c, { tile: 4 });
}
function strataTex() { // kaide yüzeyi — kentin katmanları
  const W = 1024, H = 256, c = makeCanvas(W, H), g = c.getContext('2d');
  const cols = ['#2f221c', '#5d3f2c', '#8b6440', '#b78f5f', '#6d4b33', '#cfb48a', '#9b7048', '#43302a', '#c49a66', '#7f5a3b', '#e0caa0'];
  let y = 0, i = 0;
  const bounds = [];
  while (y < H) { const t = 10 + rnd() * 34; bounds.push([y, t, cols[i++ % cols.length]]); y += t; }
  noiseFill(g, W, H, (x, yy) => {
    const off = Math.sin(x / 60) * 4 + fbm(x / 30, yy / 30, 3, W / 30) * 8;
    const Y = yy + off; let col = cols[0];
    for (const [y0, t, cc] of bounds) if (Y >= y0 && Y < y0 + t) { col = cc; break; }
    const b = hex(col), k = 0.9 + hash(x, yy) * 0.2; return [b[0] * k, b[1] * k, b[2] * k];
  });
  g.fillStyle = '#b08d57'; g.fillRect(0, 0, W, 6);
  const t = toTex(c, { rx: 1 / 6, ry: 1 / 0.62 }); t.offset.y = 0; return t;
}
function pegboardTex() {
  const S = 256, c = makeCanvas(S, S), g = c.getContext('2d');
  g.fillStyle = '#c9a97c'; g.fillRect(0, 0, S, S); g.fillStyle = '#4a3527';
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 4, 0, 7); g.fill(); }
  return toTex(c, { tile: 0.6 });
}
function waterNormal() {
  const S = 256, c = makeCanvas(S, S), g = c.getContext('2d');
  const waves = [[3, 1, .9, 0], [1, 4, .7, 1.3], [5, -2, .45, 2.1], [-7, 3, .3, .7], [9, 7, .2, 3.3], [2, -9, .25, 5.1]];
  noiseFill(g, S, S, (x, y) => {
    let dx = 0, dy = 0; const u = x / S * Math.PI * 2, v = y / S * Math.PI * 2;
    for (const [a, b, amp, ph] of waves) { const cc = Math.cos(a * u + b * v + ph) * amp; dx += cc * a; dy += cc * b; }
    const n = new V3(-dx * 0.06, -dy * 0.06, 1).normalize();
    return [(n.x * 0.5 + 0.5) * 255, (n.y * 0.5 + 0.5) * 255, (n.z * 0.5 + 0.5) * 255];
  });
  return toTex(c, { srgb: false, rx: 1, ry: 1 });
}
function reliefTex(kind = 0, bump = false) { // dikilitaş kabartmaları (stilize) — 0: kollar+kemer+tilki, 1: tilki, 2: yaban domuzu, 3: kuşlar+yılan
  const W = 512, H = 1024, c = makeCanvas(W, H), g = c.getContext('2d');
  if (bump) { g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); }
  else {
    if (!reliefTex.base) { const b = makeCanvas(W, H); noiseFill(b.getContext('2d'), W, H, (x, y) => { const k = 0.82 + fbm(x / 25, y / 25, 3) * 0.3 + (hash(x, y) - 0.5) * 0.05; return [214 * k, 198 * k, 170 * k]; }); reliefTex.base = b; }
    g.drawImage(reliefTex.base, 0, 0);
  }
  const line = (fn, w = 9) => {
    if (bump) { g.strokeStyle = '#fff'; g.lineWidth = w + 6; fn(); g.stroke(); g.strokeStyle = '#3a3a3a'; g.lineWidth = w * 0.4; fn(); g.stroke(); return; }
    g.save(); g.translate(3, 3); g.strokeStyle = 'rgba(255,248,232,.55)'; g.lineWidth = w; fn(); g.stroke(); g.restore(); g.strokeStyle = 'rgba(78,58,38,.7)'; g.lineWidth = w; fn(); g.stroke();
  };
  const fox = (ox, oy, s) => line(() => { g.beginPath(); g.moveTo(ox + 0 * s, oy + 40 * s); g.lineTo(ox + 50 * s, oy); g.lineTo(ox + 160 * s, oy + 10 * s); g.lineTo(ox + 220 * s, oy - 30 * s); g.lineTo(ox + 240 * s, oy); g.lineTo(ox + 200 * s, oy + 40 * s); g.lineTo(ox + 190 * s, oy + 110 * s); g.moveTo(ox + 50 * s, oy); g.lineTo(ox + 30 * s, oy + 110 * s); g.moveTo(ox + 160 * s, oy + 10 * s); g.lineTo(ox + 150 * s, oy + 115 * s); g.moveTo(ox, oy + 40 * s); g.lineTo(ox - 20 * s, oy - 50 * s); });
  const boar = (ox, oy, s) => line(() => { g.beginPath(); g.ellipse(ox, oy, 120 * s, 55 * s, 0, 0, Math.PI * 2); g.moveTo(ox + 110 * s, oy - 10 * s); g.lineTo(ox + 170 * s, oy + 10 * s); g.lineTo(ox + 115 * s, oy + 30 * s); g.moveTo(ox - 60 * s, oy + 50 * s); g.lineTo(ox - 65 * s, oy + 110 * s); g.moveTo(ox + 60 * s, oy + 50 * s); g.lineTo(ox + 65 * s, oy + 110 * s); for (let i = -3; i <= 3; i++) { g.moveTo(ox + i * 25 * s, oy - 55 * s); g.lineTo(ox + i * 25 * s + 8 * s, oy - 75 * s); } });
  const bird = (ox, oy, s) => line(() => { g.beginPath(); g.moveTo(ox - 60 * s, oy); g.quadraticCurveTo(ox, oy - 50 * s, ox + 60 * s, oy); g.moveTo(ox, oy - 25 * s); g.lineTo(ox, oy + 60 * s); g.moveTo(ox - 25 * s, oy + 60 * s); g.lineTo(ox + 25 * s, oy + 60 * s); g.moveTo(ox - 15 * s, oy - 35 * s); g.arc(ox, oy - 40 * s, 14 * s, 0, Math.PI * 2); });
  const snake = (ox) => line(() => { g.beginPath(); for (let y = 0; y < 760; y += 6) { const x = ox + Math.sin(y / 38) * 26; y ? g.lineTo(x, 120 + y) : g.moveTo(x, 120 + y); } }, 8);
  if (kind === 0) {
    line(() => { g.beginPath(); g.moveTo(40, 320); g.bezierCurveTo(60, 520, 120, 640, 250, 650); g.moveTo(472, 320); g.bezierCurveTo(452, 520, 392, 640, 262, 650); });
    line(() => { g.beginPath(); g.moveTo(30, 700); g.lineTo(482, 700); g.moveTo(30, 735); g.lineTo(482, 735); });
    for (let i = 0; i < 5; i++) line(() => { g.beginPath(); g.moveTo(210 + i * 22, 650); g.lineTo(218 + i * 22, 690); });
    fox(140, 440, 1);
    for (let i = 0; i < 3; i++) line(() => { const x = 120 + i * 120; g.beginPath(); g.moveTo(x, 150); g.lineTo(x, 230); g.moveTo(x + 50, 150); g.lineTo(x + 50, 230); g.moveTo(x, 190); g.lineTo(x + 50, 190); });
    line(() => { g.beginPath(); g.arc(256, 80, 40, 0, Math.PI * 2); });
  } else if (kind === 1) { fox(120, 300, 1.1); fox(160, 640, 0.8); }
  else if (kind === 2) { boar(256, 340, 1.2); boar(256, 700, 0.9); }
  else if (kind === 3) { bird(170, 260, 1.4); bird(330, 520, 1.1); snake(110); snake(420); }
  const t = new THREE.CanvasTexture(c); if (!bump) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function screenCanvas() { const c = makeCanvas(1024, 384); return c; }
export function drawScreen(c, time) {
  const g = c.getContext('2d'), W = c.width, H = c.height;
  g.fillStyle = '#120c0b'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) {
    g.beginPath();
    const hue = i % 5 === 0 ? 'rgba(214,170,110,.9)' : 'rgba(150,52,52,.55)';
    g.strokeStyle = hue; g.lineWidth = i % 5 === 0 ? 2 : 1;
    for (let x = 0; x <= W; x += 8) {
      const y = H * 0.1 + i * 12 + Math.sin(x / 90 + time * 0.6 + i * 0.3) * 18 + Math.sin(x / 33 - time * 0.9 + i) * 6 + fbm(x / 140, i * 0.3 + time * 0.05, 2) * 40;
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
  }
  g.fillStyle = 'rgba(239,231,218,.95)'; g.font = '600 46px "Cormorant Garamond", serif';
  const yrs = ['MÖ 9600', 'MÖ 660', '330', '1453', '1923', 'BUGÜN'];
  const k = Math.floor(time / 3) % yrs.length;
  g.fillText(yrs[k], 48, H - 44);
  g.font = '500 18px Manrope, sans-serif'; g.fillStyle = 'rgba(214,170,110,.95)';
  g.fillText('İSTANBUL ZAMAN TOPOGRAFYASI', 50, H - 100);
}
function textPanel(w, h, draw) { const c = makeCanvas(w, h); draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function logoPanel(g, W, H) {
  g.fillStyle = '#efe7da'; g.fillRect(0, 0, W, H);
  noiseFill(g, W, H, (x, y, r, gg, b) => { const k = 0.97 + hash(x, y) * 0.05; return [r * k, gg * k, b * k]; });
  g.fillStyle = '#6b2329'; g.beginPath(); g.arc(W * 0.78, H * 0.55, H * 0.62, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(107,35,41,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(W * 0.6, H * 1.5, H * 1.3, Math.PI * 1.1, Math.PI * 1.75); g.stroke();
  g.fillStyle = '#2a1d18'; g.font = '500 120px "Cormorant Garamond", serif'; g.fillText('İSTANBUL', 110, 290);
  g.fillStyle = '#6b2329'; g.font = '600 200px "Cormorant Garamond", serif'; g.fillText('ZAMAN', 100, 480); g.fillText('MÜZESİ', 100, 670);
  g.fillStyle = '#2a1d18'; g.fillRect(110, 730, 300, 4);
  g.font = '500 44px "Cormorant Garamond", serif'; g.fillText('B E Y K O Z   K U N D U R A', 110, 810);
  g.strokeStyle = '#2a1d18'; g.lineWidth = 7; // logo kemerleri
  const lx = 110, ly = 70, lw = 140;
  g.beginPath(); g.moveTo(lx, ly + 110); g.lineTo(lx, ly + 50); g.arc(lx + lw / 2, ly + 50, lw / 2, Math.PI, 0); g.lineTo(lx + lw, ly + 110); g.stroke();
  g.beginPath(); g.moveTo(lx + 35, ly + 110); g.lineTo(lx + 35, ly + 60); g.arc(lx + 70, ly + 60, 35, Math.PI, 0); g.lineTo(lx + 105, ly + 110); g.stroke();
  g.fillStyle = '#efe7da'; g.font = 'italic 500 90px "Cormorant Garamond", serif';
  g.fillText('Zamanın', W * 0.66, H * 0.48); g.fillText('katmanları', W * 0.66, H * 0.48 + 100);
}
function exhibitWall(g, W, H) {
  g.fillStyle = '#efe7da'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#6b2329'; g.fillRect(0, 0, 26, H);
  g.fillStyle = '#6b2329'; g.font = '600 34px Manrope, sans-serif'; g.fillText('D E Ğ İ Ş E N   S E R G İ   ·   M A R T', 90, 110);
  g.fillStyle = '#2a1d18'; g.font = '600 190px "Cormorant Garamond", serif'; g.fillText('Göbeklitepe', 80, 320);
  g.font = 'italic 500 84px "Cormorant Garamond", serif'; g.fillText('İnsanlığın İlk İzleri', 90, 430);
  g.font = '500 30px Manrope, sans-serif'; g.fillStyle = '#4a3a32';
  g.fillText('Spiral rampa · ±0.00 → +1.20 · %6,6 eğim', 92, 540);
  g.fillStyle = '#6b2329'; g.beginPath(); g.arc(W - 260, H / 2, 200, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#efe7da'; g.lineWidth = 10; g.beginPath();
  g.moveTo(W - 300, H / 2 + 120); g.lineTo(W - 300, H / 2 - 60); g.lineTo(W - 360, H / 2 - 60); g.lineTo(W - 360, H / 2 - 110); g.lineTo(W - 160, H / 2 - 110); g.lineTo(W - 160, H / 2 - 60); g.lineTo(W - 220, H / 2 - 60); g.lineTo(W - 220, H / 2 + 120); g.closePath(); g.stroke();
}
function arcGraphic(g, W, H) {
  g.fillStyle = '#5c1e23'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(239,231,218,.95)';
  g.font = '600 120px "Cormorant Garamond", serif'; g.fillText('MÖ 9600', 120, 260);
  g.font = 'italic 500 60px "Cormorant Garamond", serif'; g.fillText('Avcı-toplayıcıların anıtsal yapıları', 120, 360);
  g.font = '500 30px Manrope, sans-serif'; g.fillStyle = 'rgba(214,170,110,.95)';
  g.fillText('T-BİÇİMLİ DİKİLİTAŞLAR · KABARTMALAR · DAİRESEL PLAN', 124, 450);
}

/* ---------------- geometri yardımcıları ---------------- */
function worldUV(g, s = 1) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u * s; uv[i * 2 + 1] = v * s;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
function norm(g) {
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  g.morphAttributes = {}; g.clearGroups(); return g;
}
class Batch {
  constructor() { this.m = new Map(); }
  add(g, mat) { if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(norm(g)); }
  flush(parent) {
    for (const [mat, list] of this.m) {
      for (let i = 0; i < list.length; i += 400) {
        const g = mergeGeometries(list.slice(i, i + 400), false);
        const mesh = new THREE.Mesh(g, mat);
        mesh.castShadow = !mat.userData.noCast; mesh.receiveShadow = !mat.userData.noReceive;
        parent.add(mesh);
      }
    }
    this.m.clear();
  }
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
function xf(g, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
  _e.set(rx, ry, rz); _q.setFromEuler(_e); _m.compose(new V3(x, y, z), _q, new V3(sx, sy, sz)); return g.applyMatrix4(_m);
}
function boxG(x0, x1, y0, y1, z0, z1, uv = true) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return uv ? worldUV(g) : g;
}
// iki çoklu çizgi arasında şerit; normal yönü 'dir' fonksiyonuna göre çevrilir
function ribbon(A, B, uA, uB, dirFn) {
  const pos = [], uvs = [];
  for (let i = 0; i < A.length - 1; i++) {
    const a = A[i], b = B[i], c = A[i + 1], d = B[i + 1];
    const n = new V3().subVectors(b, a).cross(new V3().subVectors(c, a));
    const want = dirFn(a, i);
    const tri = n.dot(want) >= 0 ? [[a, uA[i]], [b, uB[i]], [c, uA[i + 1]], [b, uB[i]], [d, uB[i + 1]], [c, uA[i + 1]]]
      : [[a, uA[i]], [c, uA[i + 1]], [b, uB[i]], [b, uB[i]], [c, uA[i + 1]], [d, uB[i + 1]]];
    for (const [p, u] of tri) { pos.push(p.x, p.y, p.z); uvs.push(u[0], u[1]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals(); return g;
}
function archPath(path, cx, w, sill, spring) {
  path.moveTo(cx - w / 2, sill); path.lineTo(cx + w / 2, sill); path.lineTo(cx + w / 2, spring);
  path.absarc(cx, spring, w / 2, 0, Math.PI, false); path.lineTo(cx - w / 2, sill);
}

/* ---------------- ana kurulum ---------------- */
export async function buildWorld(scene, renderer, progress = () => { }) {
  const loader = new THREE.TextureLoader();
  const load = async (f, tile) => { const t = await loader.loadAsync('assets/tex/' + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / tile, 1 / tile); t.anisotropy = 8; return t; };
  const loadImg = async (f) => { const t = await loader.loadAsync('assets/img/' + f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const [travT, brassT, walnutT, linenT, oakT, cortenT, velvetT, brickT, planT, posterT, brochT, infoT, damaskT, marbleT, tilesT, earthT, earthN, leatherT] = await Promise.all([
    load('m_travertine.jpg', 1.6), load('m_bronze.jpg', 1.0), load('m_walnut.jpg', 1.4), load('m_linen.jpg', 0.9), load('oak.jpg', 2.2),
    load('m_patina.jpg', 1.4), load('m_velvet.jpg', 1.0), load('brick.jpg', 2.4), loadImg('plan.png'), loadImg('poster.jpg'), loadImg('brochure.jpg'), loadImg('info.jpg'),
    load('m_damask.jpg', 0.9), load('m_marble.jpg', 1.4), load('m_tiles.jpg', 0.8), load('m_earth.jpg', 2.5), load('m_earth_n.jpg', 2.5), load('m_leather.jpg', 0.8)]);
  earthN.colorSpace = THREE.NoColorSpace;
  progress(0.25);
  await document.fonts.ready;

  const stone = stoneWallTex(); progress(0.35);
  const MSM = THREE.MeshStandardMaterial;
  const M = {
    stone: new MSM({ map: stone.map, bumpMap: stone.bump, bumpScale: 3, roughness: 0.92 }),
    epoxy: new MSM({ map: epoxyTex(), color: 0xf3e6d2, roughness: 0.38, metalness: 0.0, envMapIntensity: 0.5 }),
    earth: new MSM({ map: earthT, normalMap: earthN, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 1 }),
    damask: new MSM({ map: damaskT, roughness: 0.9 }),
    marble: new MSM({ map: marbleT, roughness: 0.25 }),
    tiles: new MSM({ map: tilesT, roughness: 0.18, metalness: 0.05 }),
    leather: new MSM({ map: leatherT, roughness: 0.6 }),
    plaster: new MSM({ map: plasterTex(), roughness: 0.85 }),
    plasterW: new MSM({ map: plasterTex('#f3efe7'), roughness: 0.8 }),
    bordo: new MSM({ color: 0x6b2329, roughness: 0.7 }),
    trav: new MSM({ map: travT, roughness: 0.55 }),
    brass: new MSM({ map: brassT, color: 0xf2dcb0, metalness: 1, roughness: 0.32 }),
    walnut: new MSM({ map: walnutT, roughness: 0.5 }),
    oak: new MSM({ map: oakT, roughness: 0.65 }),
    linen: new MSM({ map: linenT, roughness: 0.95 }),
    velvet: new MSM({ map: velvetT, roughness: 0.9 }),
    corten: new MSM({ map: cortenT, roughness: 0.6, metalness: 0.55 }),
    steel: new MSM({ color: 0x2a2826, metalness: 0.7, roughness: 0.45 }),
    zinc: new MSM({ color: 0x6d6f70, metalness: 0.6, roughness: 0.5 }),
    roofIn: new MSM({ map: oakT, color: 0xd9c7ad, roughness: 0.8 }),
    dark: new MSM({ color: 0x1b1716, roughness: 0.6 }),
    limestone: new MSM({ color: 0xefe6d6, map: stone.map, roughness: 0.95, bumpMap: stone.bump, bumpScale: 1.2 }),
    strata: new MSM({ map: strataTex(), roughness: 0.95 }),
    paving: new MSM({ map: pavingTex(), roughness: 0.9 }),
    brick: new MSM({ map: brickT, roughness: 0.9 }),
    white: new MSM({ color: 0xf4f1ea, roughness: 0.55 }),
    resin: new MSM({ color: 0xf6f0e4, roughness: 0.4 }),
    plant: new MSM({ color: 0x3f5a2e, roughness: 0.8, flatShading: true }),
    plant2: new MSM({ color: 0x55703a, roughness: 0.8, flatShading: true }),
    tree: new MSM({ color: 0x3a4f2a, roughness: 0.95, flatShading: true }),
    tree2: new MSM({ color: 0x5b6b33, roughness: 0.95, flatShading: true }),
    trunk: new MSM({ color: 0x4a3828, roughness: 1 }),
    terracotta: new MSM({ color: 0xa65e3d, roughness: 0.85 }),
    ceramic: new MSM({ color: 0x2f3a36, roughness: 0.4 }),
    peg: new MSM({ map: pegboardTex(), roughness: 0.8 }),
    obsidian: new MSM({ color: 0x141414, roughness: 0.15, metalness: 0.3 }),
    hull: new MSM({ color: 0xf2f2ee, roughness: 0.35 }),
    teal: new MSM({ color: 0x1f4b4f, roughness: 0.7 }),
    glass: new MSM({ color: 0xcfe3e6, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
    glassVit: new MSM({ color: 0xffffff, roughness: 0.02, metalness: 0.0, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }),
    led: new MSM({ color: 0x000000, emissive: 0xffd9a0, emissiveIntensity: 4 }),
    ledCool: new MSM({ color: 0x000000, emissive: 0xfff1dc, emissiveIntensity: 2.4 }),
    bulb: new MSM({ color: 0x000000, emissive: 0xffc77a, emissiveIntensity: 6 }),
    windowsDark: new MSM({ color: 0x202a30, roughness: 0.1, metalness: 0.5 }),
  };
  M.winGlass = M.glass.clone();
  for (const k of ['glass', 'glassVit', 'winGlass']) { M[k].userData.noCast = true; M[k].userData.noReceive = true; }
  for (const k of ['led', 'ledCool', 'bulb']) M[k].userData.noCast = true;
  progress(0.45);

  const root = new THREE.Group(); scene.add(root);
  let vitrineFn = null;
  const B = new Batch();
  const anim = [];          // her karede çağrılacak fonksiyonlar
  const hotspots = [];

  /* ---------- tarihî kabuk: kemerli duvarlar ---------- */
  function archWall({ L, H, peak, windows = [], openings = [], doors = [], oculus, depth = 0.6, matrix, glass = true, mullions = true }) {
    const s = new THREE.Shape(); s.moveTo(0, 0);
    const bottom = [...openings.map(o => ({ ...o, t: 'arch' })), ...doors.map(d => ({ ...d, t: 'rect' }))].sort((a, b) => (a.cx ?? a.x0) - (b.cx ?? b.x0));
    for (const o of bottom) {
      if (o.t === 'arch') { s.lineTo(o.cx - o.w / 2, 0); s.lineTo(o.cx - o.w / 2, o.spring); s.absarc(o.cx, o.spring, o.w / 2, Math.PI, 0, true); s.lineTo(o.cx + o.w / 2, 0); }
      else { s.lineTo(o.x0, 0); s.lineTo(o.x0, o.h); s.lineTo(o.x1, o.h); s.lineTo(o.x1, 0); }
    }
    s.lineTo(L, 0); s.lineTo(L, H); if (peak) s.lineTo(L / 2, peak); s.lineTo(0, H); s.lineTo(0, 0);
    for (const w of windows) { const h = new THREE.Path(); archPath(h, w.cx, w.w, w.sill, w.spring); s.holes.push(h); }
    if (oculus) { const h = new THREE.Path(); h.absarc(oculus.cx, oculus.cy, oculus.r, 0, Math.PI * 2, true); s.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14 });
    g.applyMatrix4(matrix); B.add(g, M.stone);
    // kemer kilit taşları + söve
    for (const w of [...windows, ...openings]) {
      const r = w.w / 2;
      const ring = new THREE.Shape(); ring.absarc(w.cx, w.spring, r + 0.32, 0, Math.PI, false); ring.lineTo(w.cx - r, w.spring); ring.absarc(w.cx, w.spring, r, Math.PI, 0, true); ring.lineTo(w.cx + r + 0.32, w.spring);
      for (const zz of [-0.05, depth]) { const rg = new THREE.ExtrudeGeometry(ring, { depth: 0.05, bevelEnabled: false, curveSegments: 14 }); rg.translate(0, 0, zz); rg.applyMatrix4(matrix); B.add(rg, M.limestone); }
      const key = boxG(w.cx - 0.2, w.cx + 0.2, w.spring + r - 0.05, w.spring + r + 0.42, -0.1, depth + 0.1); key.applyMatrix4(matrix); B.add(key, M.limestone);
    }
    for (const w of windows) {
      const r = w.w / 2, zc = depth * 0.5;
      if (glass) { const gs = new THREE.Shape(); archPath(gs, w.cx, w.w, w.sill, w.spring); const gg = new THREE.ShapeGeometry(gs, 14); gg.translate(0, 0, zc); gg.applyMatrix4(matrix); B.add(gg, M.winGlass); }
      const sill = boxG(w.cx - r - 0.15, w.cx + r + 0.15, w.sill - 0.12, w.sill, -0.12, depth + 0.12); sill.applyMatrix4(matrix); B.add(sill, M.limestone);
      if (!mullions) continue;
      const bars = [];
      const t = 0.045;
      for (const dx of [-r, -r / 2, 0, r / 2, r]) { const top = w.spring + Math.sqrt(Math.max(0, r * r - dx * dx)); bars.push(boxG(w.cx + dx - t, w.cx + dx + t, w.sill, top, zc - 0.03, zc + 0.03, false)); }
      for (let y = w.sill + 0.85; y < w.spring + r - 0.1; y += 0.85) { const hw = y <= w.spring ? r : Math.sqrt(r * r - (y - w.spring) ** 2); bars.push(boxG(w.cx - hw, w.cx + hw, y - t, y + t, zc - 0.03, zc + 0.03, false)); }
      const tor = new THREE.TorusGeometry(r, 0.05, 6, 24, Math.PI).translate(w.cx, w.spring, zc); bars.push(tor);
      for (const b of bars) { b.applyMatrix4(matrix); B.add(b, M.steel); }
    }
    if (oculus) { const gg = new THREE.CircleGeometry(oculus.r, 24).translate(oculus.cx, oculus.cy, depth / 2); gg.applyMatrix4(matrix); B.add(gg, M.winGlass); const tor = new THREE.TorusGeometry(oculus.r, 0.07, 6, 28).translate(oculus.cx, oculus.cy, depth / 2); tor.applyMatrix4(matrix); B.add(tor, M.steel); }
  }
  const mT = (x, y, z, ry = 0) => new THREE.Matrix4().makeRotationY(ry).premultiply(new THREE.Matrix4().makeTranslation(x, y, z));

  const H = 12.6, RIDGE = 15.8;
  const openCafe = [3, 4, 5], openAtolye = [10, 11, 12];
  const longWin = (south) => {
    const win = [], op = [];
    for (let i = 0; i < 16; i++) {
      const cx = (i + 0.5) * BAY + 0.6;
      if (south && (openCafe.includes(i) || openAtolye.includes(i))) op.push({ cx, w: 3.4, spring: 5.6 });
      else win.push({ cx, w: 3.6, sill: 1.3, spring: 8.6 });
    }
    return { windows: win, openings: op };
  };
  archWall({ L: LEN + 1.2, H, ...longWin(false), matrix: mT(-0.6, 0, -0.6) });
  archWall({ L: LEN + 1.2, H, ...longWin(true), matrix: mT(-0.6, 0, 18) });
  archWall({ L: 19.2, H, peak: RIDGE, windows: [{ cx: 3.4, w: 2.6, sill: 1.6, spring: 5.4 }, { cx: 17.0, w: 1.6, sill: 4.4, spring: 9.6 }], doors: [{ x0: 7.2, x1: 9.2, h: 3.2 }, { x0: 12.0, x1: 14.3, h: 3.6 }], oculus: { cx: 9.6, cy: 14.0, r: 0.75 }, matrix: mT(0, 0, -0.6, -Math.PI / 2) });
  archWall({ L: 19.2, H, peak: RIDGE, windows: [{ cx: 4.2, w: 2.6, sill: 1.6, spring: 5.4 }, { cx: 9.6, w: 2.6, sill: 1.6, spring: 5.4 }], doors: [{ x0: 13.6, x1: 15.4, h: 2.8 }], oculus: { cx: 9.6, cy: 14.0, r: 0.75 }, matrix: mT(LEN + 0.6, 0, -0.6, -Math.PI / 2) });

  // akslardaki pilastrlar + kaide + saçak
  for (let i = 0; i <= 16; i++) {
    const x = i * BAY;
    for (const [z0, z1] of [[0, 0.5], [17.5, 18]]) {
      B.add(boxG(x - 0.45, x + 0.45, 0, H, z0, z1), M.stone);
      B.add(boxG(x - 0.55, x + 0.55, 0, 0.45, z0 - (z0 ? 0.08 : 0), z1 + (z0 ? 0 : 0.08)), M.limestone);
    }
    for (const [z0, z1] of [[-1.2, -0.6], [18.6, 19.2]]) B.add(boxG(x - 0.5, x + 0.5, 0, H, z0, z1), M.stone); // dış payandalar
  }
  for (const [z0, z1] of [[-0.9, 0.25], [17.75, 18.9]]) B.add(boxG(-0.9, LEN + 0.9, H - 0.35, H, z0, z1), M.limestone);

  // çatı: kırma (beşik) çatı + mahya feneri
  {
    const run = 8.0 + 0.8, ang = Math.atan2(RIDGE - H, 9.0);
    for (const side of [-1, 1]) {
      const len = run / Math.cos(ang);
      const zc = side < 0 ? (-0.8 + 8.0) / 2 : (18.8 + 10.0) / 2;
      const yc = H + (RIDGE - H) * ((side < 0 ? (zc - 0) : (18 - zc)) / 9.0);
      for (const [off, mat, th] of [[0.12, M.zinc, 0.08], [0.0, M.roofIn, 0.06]]) {
        const g = new THREE.BoxGeometry(LEN + 1.8, th, len); worldUV(g, 1);
        xf(g, LEN / 2, yc + off, zc, 0, 1, 1, 1, side < 0 ? -ang : ang);
        B.add(g, mat);
      }
      // mahya camı
      const gl = new THREE.BoxGeometry(LEN + 1.8, 0.03, 1.05);
      xf(gl, LEN / 2, (RIDGE + (H + (RIDGE - H) * (8 / 9))) / 2 + 0.06, side < 0 ? 8.5 : 9.5, 0, 1, 1, 1, side < 0 ? -ang : ang);
      B.add(gl, M.glass);
    }
    // çelik makaslar
    const parts = [];
    const yAt = (z) => H + (RIDGE - H) * (1 - Math.abs(z - 9) / 9) - 0.15;
    parts.push(boxG(-0.09, 0.09, H - 0.45, H - 0.25, 0.2, 17.8, false));
    for (const side of [-1, 1]) {
      const g = new THREE.BoxGeometry(0.18, 0.2, 9.4); xf(g, 0, (yAt(0.2) + yAt(9)) / 2, side < 0 ? 4.6 : 13.4, 0, 1, 1, 1, side < 0 ? -ang : ang); parts.push(g);
    }
    for (let k = 1; k < 9; k++) {
      for (const z of [k * 2, 18 - k * 2]) {
        if (z < 0.5 || z > 17.5) continue;
        const top = yAt(z); parts.push(boxG(-0.05, 0.05, H - 0.3, top, z - 0.05, z + 0.05, false));
      }
    }
    for (let k = 0; k < 8; k++) for (const s of [1, -1]) {
      const z0 = s > 0 ? 1 + k * 2 : 17 - k * 2, z1 = z0 + s * 2; if (k >= 4) continue;
      const a = new V3(0, H - 0.3, z0), b = new V3(0, yAt(z1), z1); const len = a.distanceTo(b);
      const g = new THREE.BoxGeometry(0.06, 0.06, len); const angd = Math.atan2(b.y - a.y, b.z - a.z);
      xf(g, 0, (a.y + b.y) / 2, (a.z + b.z) / 2, 0, 1, 1, 1, -angd); parts.push(g);
    }
    const truss = mergeGeometries(parts.map(norm));
    for (let i = 1; i < 16; i++) B.add(truss.clone().translate(i * BAY, 0, 0), M.steel);
    // aşıklar
    for (let z = 1; z < 18; z += 2) { if (Math.abs(z - 9) < 1) continue; B.add(boxG(0, LEN, yAt(z) + 0.02, yAt(z) + 0.14, z - 0.06, z + 0.06, false), M.steel); }
  }

  /* ---------- döşemeler ---------- */
  {
    const s = new THREE.Shape(); s.moveTo(-0.6, -0.6); s.lineTo(LEN + 0.6, -0.6); s.lineTo(LEN + 0.6, 18.6); s.lineTo(-0.6, 18.6); s.lineTo(-0.6, -0.6);
    const h = new THREE.Path(); h.absarc(RAMP.cx, RAMP.cz, 3.08, 0, Math.PI * 2, true); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 48 }); g.rotateX(Math.PI / 2);
    B.add(g, M.epoxy);
    B.add(boxG(MODEL.x0 - 1.7, MODEL.x1 + 1.9, 0, 0.02, MODEL.z0 - 2.0, MODEL.z1 + 1.5), M.earth);
    B.add(boxG(19.0, 39.8, -0.3, 0, 18.6, 36.6), M.oak);
    B.add(boxG(64.7, 85.5, -0.3, 0, 18.6, 36.6), M.epoxy);
  }

  /* ---------- ek binalar (kafe & atölye) ---------- */
  function annex(x0, x1, pier) {
    const L = 18, Hh = 6.6;
    const sideWin = [{ cx: 4.5, w: 2.6, sill: 1.1, spring: 4.0 }, { cx: 9.0, w: 2.6, sill: 1.1, spring: 4.0 }, { cx: 13.5, w: 2.6, sill: 1.1, spring: 4.0 }];
    archWall({ L, H: Hh, windows: sideWin, matrix: mT(x0, 0, 18.6, -Math.PI / 2) });
    archWall({ L, H: Hh, windows: sideWin, matrix: mT(x1 + 0.6, 0, 18.6, -Math.PI / 2) });
    const W = x1 - x0 + 1.2;
    if (pier) archWall({ L: W, H: Hh, windows: [{ cx: 13.6, w: 3.0, sill: 0.4, spring: 3.8 }, { cx: 17.6, w: 3.0, sill: 0.4, spring: 3.8 }], doors: [{ x0: 2.8, x1: 4.6, h: 3.0 }, { x0: 7.6, x1: 9.4, h: 3.0 }], matrix: mT(x0 - 0.6, 0, 36) });
    else archWall({ L: W, H: Hh, windows: [3.4, 8.0, 12.6, 17.2].map(cx => ({ cx, w: 3.0, sill: 0.6, spring: 3.8 })), matrix: mT(x0 - 0.6, 0, 36) });
    const xm = (x0 + x1) / 2;
    for (const [a, b] of [[x0 - 0.6, xm - 1.6], [xm + 1.6, x1 + 0.6]]) { B.add(boxG(a, b, Hh, Hh + 0.3, 18.6, 36.6), M.plaster); B.add(boxG(a, b, Hh + 0.3, Hh + 0.38, 18.6, 36.6), M.zinc); }
    for (const [a, b] of [[18.6, 21], [34.2, 36.6]]) { B.add(boxG(xm - 1.6, xm + 1.6, Hh, Hh + 0.3, a, b), M.plaster); }
    B.add(boxG(xm - 1.6, xm + 1.6, Hh + 0.25, Hh + 0.28, 21, 34.2), M.glass);
    for (let z = 21.6; z < 34.2; z += 1.2) B.add(boxG(xm - 1.6, xm + 1.6, Hh + 0.18, Hh + 0.3, z - 0.04, z + 0.04, false), M.steel);
    B.add(boxG(x0 - 0.8, x1 + 0.8, Hh - 0.3, Hh, 18.4, 36.8), M.limestone);
  }
  annex(19.6, 39.2, true);
  annex(65.3, 84.9, false);

  /* ---------- KARŞILAMA ---------- */
  {
    // danışma bankosu
    {
      const fc = new THREE.CatmullRomCurve3([new V3(2.2, 0, 16.2), new V3(3.4, 0, 15.65), new V3(4.6, 0, 16.05), new V3(5.8, 0, 15.6), new V3(6.7, 0, 15.95)]);
      const pts = fc.getPoints(40), sh = new THREE.Shape();
      const off = (p, i, d) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; const nx = -(b.z - a.z), nz = b.x - a.x, l = Math.hypot(nx, nz); return [p.x + nx / l * d, p.z + nz / l * d]; };
      pts.forEach((p, i) => { const [x, z] = off(p, i, 0); i ? sh.lineTo(x, z) : sh.moveTo(x, z); });
      for (let i = pts.length - 1; i >= 0; i--) { const [x, z] = off(pts[i], i, 0.62); sh.lineTo(x, z); }
      const body = new THREE.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }); body.rotateX(Math.PI / 2); body.translate(0, 1.0, 0); B.add(body, M.walnut);
      const top = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.01, bevelSegments: 2 }); top.rotateX(Math.PI / 2); top.translate(0, 1.1, 0); B.add(top, M.marble);
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p, i) => { const [x, z] = off(p, i, -0.035); return new V3(x, 0.12, z); })), 60, 0.018, 6), M.led);
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p, i) => { const [x, z] = off(p, i, -0.03); return new V3(x, 0.98, z); })), 60, 0.025, 6), M.brass);
    }
    const lp = new THREE.PlaneGeometry(3.6, 0.8); const lm = new MSM({ map: textPanel(1800, 400, (g, W, Hh) => { g.fillStyle = '#6b2329'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#efe7da'; g.font = '600 150px "Cormorant Garamond", serif'; g.textAlign = 'center'; g.fillText('DANIŞMA · BİLET', W / 2, 250); }), roughness: 0.6 });
    const lpm = new THREE.Mesh(lp, lm); lpm.position.set(4.4, 3.0, 17.4); lpm.rotation.y = Math.PI; lpm.scale.setScalar(0.8); root.add(lpm);
    // bilgi totemleri
    for (let i = 0; i < 4; i++) { const x = 8 + i * 1.0; B.add(boxG(x - 0.2, x + 0.2, 0, 1.15, 16.9, 17.25), M.walnut); B.add(boxG(x - 0.17, x + 0.17, 0.75, 1.1, 16.88, 16.9, false), M.ledCool); }
    // U merdiven (plan: aks 1–2 arası, asansörün batısında) → +4.00 dinlenme alanı
    {
      const n = 10, xa = 9.4, xb = 5.0;
      for (let s2 = 0; s2 < n; s2++) { const x1 = xa - s2 * (xa - xb) / n, x0 = x1 - (xa - xb) / n, y = (s2 + 1) * 0.2; B.add(boxG(x0, x1, y - 0.06, y, 11.42, 13.3), M.trav); B.add(boxG(x0, x0 + 0.02, y - 0.2, y - 0.06, 11.42, 13.3, false), M.dark); }
      B.add(boxG(4.1, 5.0, 1.8, 2.0, 9.33, 13.3), M.trav);
      for (let s2 = 0; s2 < n; s2++) { const x0 = xb + s2 * (xa - xb) / n, x1 = x0 + (xa - xb) / n, y = 2.0 + (s2 + 1) * 0.2; B.add(boxG(x0, x1, y - 0.06, y, 9.33, 11.32), M.trav); B.add(boxG(x1 - 0.02, x1, y - 0.2, y - 0.06, 9.33, 11.32, false), M.dark); }
      const sl = (x0, y0, x1, y1, z) => { const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); const g = new THREE.BoxGeometry(len, 0.3, 0.06); xf(g, (x0 + x1) / 2, (y0 + y1) / 2 - 0.12, z, 0, 1, 1, 1, 0, a); B.add(g, M.steel); const gl = new THREE.BoxGeometry(len, 0.95, 0.02); xf(gl, (x0 + x1) / 2, (y0 + y1) / 2 + 0.5, z, 0, 1, 1, 1, 0, a); B.add(gl, M.glass); const hr = new THREE.BoxGeometry(len, 0.05, 0.06); xf(hr, (x0 + x1) / 2, (y0 + y1) / 2 + 1.0, z, 0, 1, 1, 1, 0, a); B.add(hr, M.brass); };
      sl(9.4, 0, 5.0, 2.0, 13.32); sl(5.0, 2.0, 9.4, 4.0, 11.37); sl(9.4, 0, 5.0, 2.0, 11.37);
      B.add(boxG(4.08, 4.12, 2.0, 3.0, 9.33, 13.3, false), M.glass); B.add(boxG(4.07, 4.13, 2.98, 3.03, 9.33, 13.3, false), M.brass);
    }
    // panoramik asansör
    B.add(boxG(9.6, 12.4, 0, 0.12, 9.4, 12.4), M.dark);
    B.add(boxG(9.6, 12.4, 0.1, 7.4, 9.42, 12.38), M.glass);
    for (const [x, z] of [[9.6, 9.4], [12.4, 9.4], [9.6, 12.4], [12.4, 12.4]]) B.add(boxG(x - 0.07, x + 0.07, 0, 7.4, z - 0.07, z + 0.07, false), M.brass);
    for (const y of [0.1, 3.6, 4.0, 7.4]) for (const [a, b, c, d] of [[9.6, 12.4, 9.33, 9.47], [9.6, 12.4, 12.33, 12.47], [9.53, 9.67, 9.4, 12.4], [12.33, 12.47, 9.4, 12.4]]) B.add(boxG(a, b, y - 0.06, y + 0.06, c, d, false), M.brass);
    const cab = new THREE.Group(); const cabB = new THREE.Mesh(boxG(9.9, 12.1, 0, 0.1, 9.7, 12.1, false), M.walnut); cab.add(cabB);
    const cabG = new THREE.Mesh(boxG(9.9, 12.1, 0.1, 2.5, 9.7, 12.1, false), M.glass); cab.add(cabG);
    const cabT = new THREE.Mesh(boxG(9.9, 12.1, 2.5, 2.6, 9.7, 12.1, false), M.steel); cab.add(cabT);
    root.add(cab); anim.push((t, cam) => { const inside = cam && cam.x > 9.4 && cam.x < 12.6 && cam.z > 9.2 && cam.z < 12.6 && cam.y < 6.5; cab.position.y = inside ? Math.min(4.0, Math.max(0, cam.y - 1.65)) : (Math.sin(t * 0.35) * 0.5 + 0.5) * 4.0; });
    // asma kat altı LED
    for (let x = 1; x < 18; x += 2.4) B.add(boxG(x, x + 1.6, 3.62, 3.65, 3.2, 3.32, false), M.ledCool);
    // lounge: organik kanepeler
    const sofa = (x, z, ry, len) => { const g = new THREE.CapsuleGeometry(0.42, len, 6, 16).rotateZ(Math.PI / 2); xf(g, x, 0.36, z, ry, 1, 0.75, 1); B.add(g, M.damask); const bk = new THREE.CapsuleGeometry(0.18, len, 4, 12).rotateZ(Math.PI / 2); xf(bk, x, 0.72, z - 0.3, ry); B.add(bk, M.velvet); };
    sofa(3.0, 2.3, 0.3, 1.6); sofa(5.6, 3.4, -0.4, 1.2); sofa(2.6, 4.6, Math.PI + 0.2, 1.4);
    B.add(new THREE.CylinderGeometry(0.55, 0.5, 0.38, 32).translate(4.1, 0.19, 3.4), M.trav);
    // zemin halısı (bordo daire)
    B.add(new THREE.CylinderGeometry(3.2, 3.2, 0.015, 48).translate(4.0, 0.01, 3.4), M.bordo);
    // ıslak hacim kutusu (asma kat altı)
    B.add(boxG(13.3, 19.6, 0, 3.65, 0, 6.0), M.plaster);
    for (const x of [14.4, 16.2, 18.0]) B.add(boxG(x, x + 1.0, 0, 2.3, 6.0, 6.03, false), M.walnut);
    // kimlik duvarı — dijital alan kutusunun batı yüzü
    const id = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new MSM({ map: textPanel(2048, 1024, logoPanel), roughness: 0.7 }));
    id.position.set(13.28, 1.85, 11.3); id.rotation.y = -Math.PI / 2; root.add(id);
    hotspots.push({ ch: 1, pos: new V3(4.4, 1.5, 15.7), t: 'Akışkan Banko · 451 cm', d: 'Ceviz gövde · turkuaz damarlı mermer · bronz küpeşte' });
    hotspots.push({ ch: 1, pos: new V3(6.5, 2.6, 10.0), t: 'U Merdiven', d: 'Traverten basamak · cam korkuluk · +4.00 dinlenme alanı' });
    hotspots.push({ ch: 1, pos: new V3(11, 3.0, 10.9), t: 'Palimpsest Panoramik Asansör', d: 'Altın bronz çerçeve · 290×321 · çift giriş · ±0.00 / +4.00' });
    hotspots.push({ ch: 1, pos: new V3(13.25, 2.9, 11.3), t: 'Kimlik Duvarı', d: 'Müze grafik dili: bordo daire, kemer logosu' });
  }

  /* ---------- DİJİTAL ALAN ---------- */
  const screenC = screenCanvas(); drawScreen(screenC, 0);
  const screenT = new THREE.CanvasTexture(screenC); screenT.colorSpace = THREE.SRGBColorSpace;
  {
    const x0 = 13.3, x1 = 19.5, z0 = 8.3, z1 = 14.3, h = 3.3;
    B.add(boxG(x0, x0 + 0.2, 0, h, z0, z1), M.plaster); B.add(boxG(x1 - 0.2, x1, 0, h, z0, z1), M.plaster);
    B.add(boxG(x0, x1, 0, h, z0, z0 + 0.2), M.plaster);
    B.add(boxG(x0, 14.6, 0, h, z1 - 0.2, z1), M.plaster); B.add(boxG(18.6, x1, 0, h, z1 - 0.2, z1), M.plaster);
    B.add(boxG(14.6, 18.6, 2.9, h, z1 - 0.2, z1), M.plaster);
    B.add(boxG(x0, x1, h, h + 0.15, z0, z1), M.dark);
    B.add(boxG(x0 + 0.2, x1 - 0.2, 0.0, 0.02, z0 + 0.2, z1 - 0.2), M.dark);
    const sm = new THREE.MeshStandardMaterial({ map: screenT, emissiveMap: screenT, emissive: 0xffffff, emissiveIntensity: 1.1, color: 0x000000 });
    const mk = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.6), sm); m.position.set(x, 1.65, z); m.rotation.y = ry; root.add(m); };
    mk(5.6, 16.4, z0 + 0.22, 0); mk(5.4, x0 + 0.22, 11.3, Math.PI / 2); mk(5.4, x1 - 0.22, 11.3, -Math.PI / 2);
    B.add(boxG(15.6, 17.2, 0, 0.45, 11.0, 11.6), M.walnut);
    const pl = new THREE.PointLight(0xc85a3c, 6, 7, 2); pl.position.set(16.4, 2.4, 11.3); root.add(pl);
    hotspots.push({ ch: 2, pos: new V3(16.4, 2.4, 8.6), t: 'Projeksiyon Yüzeyleri', d: 'Üç yüzeyli sürükleyici anlatım · zaman haritası' });
  }

  /* ---------- DEĞİŞEN SERGİ: Göbeklitepe — taş çember, kazı çukuru (plan ölçüleri) ---------- */
  const { cx, cz } = RAMP;
  const P = (r, th, y) => new V3(cx + r * Math.cos(th), y, cz + r * Math.sin(th));
  const RO = 3.85, RI = 3.08, PIT = -0.6;
  const jointM = new MSM({ color: 0x9a8a72, roughness: 1 });
  // halka: taş oturma çemberi (radyal derzli), kuzey ve güneyde iki giriş
  {
    const openings = [[-Math.PI / 2, 0.17], [Math.PI / 2, 0.17]];
    const segs = [[-Math.PI / 2 + 0.17, Math.PI / 2 - 0.17], [Math.PI / 2 + 0.17, 3 * Math.PI / 2 - 0.17]];
    for (const [a0, a1] of segs) {
      const n = 60, top = [], topI = [], botO = [], botI = [], uT = [], uI = [], uO = [], uB = [];
      for (let i = 0; i <= n; i++) { const th = a0 + (a1 - a0) * i / n, s = i / n * (a1 - a0);
        top.push(P(RO, th, 0.45)); topI.push(P(RI, th, 0.45)); botO.push(P(RO, th, 0)); botI.push(P(RI, th, PIT));
        uT.push([s * RO, 0]); uI.push([s * RO, RO - RI]); uO.push([s * RO, 0.45]); uB.push([s * RO, 0]); }
      B.add(ribbon(top, topI, uT, uI, () => new V3(0, 1, 0)), M.limestone);
      B.add(ribbon(top, botO, uO, uB, (p) => new V3(p.x - cx, 0, p.z - cz)), M.limestone);
      B.add(ribbon(topI, botI, uO, uB, (p) => new V3(cx - p.x, 0, cz - p.z)), M.limestone);
      for (const th of [a0, a1]) { const A = [P(RI, th, 0.45), P(RI, th, PIT)], Bb = [P(RO, th, 0.45), P(RO, th, 0)]; B.add(ribbon(A, Bb, [[0, 0], [0, 1]], [[1, 0], [1, 1]], () => new V3(-Math.sin(th), 0, Math.cos(th))), M.limestone); B.add(ribbon(Bb, A, [[0, 0], [0, 1]], [[1, 0], [1, 1]], () => new V3(Math.sin(th), 0, -Math.cos(th))), M.limestone); }
      for (let a = a0 + 0.05; a < a1; a += 0.07) { const g = new THREE.BoxGeometry(RO - RI, 0.006, 0.008); xf(g, cx + (RO + RI) / 2 * Math.cos(a), 0.452, cz + (RO + RI) / 2 * Math.sin(a), -a); B.add(g, jointM); }
    }
    // girişlerde çukura inen basamaklar
    for (const [th] of openings) for (let k = 0; k < 3; k++) { const rr = RI - 0.15 - k * 0.3, top = -0.2 * (k + 1); const g = new THREE.BoxGeometry(0.3, top - PIT + 0.01, 1.0); worldUV(g); xf(g, cx + rr * Math.cos(th), PIT + (top - PIT) / 2, cz + rr * Math.sin(th), -th); B.add(g, M.trav); }
  }
  // kazı çukuru: toprak taban, ızgara kazıkları, toprak kesiti
  B.add(new THREE.CylinderGeometry(RI, RI, 0.05, 64).translate(cx, PIT, cz), M.earth);
  for (let gx = -2; gx <= 2; gx++) for (let gz = -2; gz <= 2; gz++) { const x = cx + gx * 1.0, z = cz + gz * 1.0; if (Math.hypot(gx, gz) > 2.7 || Math.hypot(gx, gz) < 1.4) continue; B.add(boxG(x - 0.02, x + 0.02, PIT, PIT + 0.35, z - 0.02, z + 0.02, false), M.oak); }
  for (let g = -2; g <= 2; g++) { B.add(boxG(cx - 2.5, cx + 2.5, PIT + 0.3, PIT + 0.306, cz + g - 0.003, cz + g + 0.003, false), M.white); B.add(boxG(cx + g - 0.003, cx + g + 0.003, PIT + 0.3, PIT + 0.306, cz - 2.5, cz + 2.5, false), M.white); }
  // taş çember duvarlar (dış r 2.3, iç r 1.15)
  for (const [rw, hw, th] of [[2.3, 1.0, 0.4], [1.15, 0.6, 0.3]]) {
    const n = 64, A = [], Bb = [], C = [], D = [], u1 = [], u2 = [];
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; A.push(P(rw, a, PIT + hw)); Bb.push(P(rw - th, a, PIT + hw)); C.push(P(rw, a, PIT)); D.push(P(rw - th, a, PIT)); u1.push([a * rw, 0]); u2.push([a * rw, hw]); }
    B.add(ribbon(A, Bb, u1, u2, () => new V3(0, 1, 0)), M.limestone); B.add(ribbon(A, C, u1, u2, (p) => new V3(p.x - cx, 0, p.z - cz)), M.limestone); B.add(ribbon(Bb, D, u1, u2, (p) => new V3(cx - p.x, 0, cz - p.z)), M.limestone);
  }
  // T-biçimli dikilitaşlar — yuvarlatılmış kenar, hafif konik gövde, kabartmalar
  const reliefMats = [0, 1, 2, 3].map(k => new MSM({ map: reliefTex(k), bumpMap: reliefTex(k, true), bumpScale: 4, roughness: 0.93 }));
  const mono = new MSM({ map: reliefTex(4), roughness: 0.94 });
  const taper = (g, h, k = 0.12) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = 1 - k * (0.5 - p.getY(i) / h); p.setX(i, p.getX(i) * f); } p.needsUpdate = true; g.computeVertexNormals(); return g; };
  for (let i = 0; i < 10; i++) {
    const th = i / 10 * Math.PI * 2 + 0.2, r = 2.0, hh = 1.65 + (i % 3) * 0.12;
    const shaft = taper(new RoundedBoxGeometry(0.62, hh, 0.26, 2, 0.045), hh); xf(shaft, cx + r * Math.cos(th), PIT + hh / 2, cz + r * Math.sin(th), -th);
    const head = new RoundedBoxGeometry(1.02, 0.42, 0.3, 2, 0.05); xf(head, cx + (r - 0.12) * Math.cos(th), PIT + hh + 0.21, cz + (r - 0.12) * Math.sin(th), -th);
    B.add(shaft, reliefMats[1 + (i % 3)]); B.add(head, mono);
  }
  for (const s of [-1, 1]) {
    const sh = taper(new RoundedBoxGeometry(0.95, 2.7, 0.32, 3, 0.05), 2.7, 0.1); sh.rotateY(Math.PI / 2); sh.translate(cx + s * 0.45, PIT + 1.35, cz);
    const hd = new RoundedBoxGeometry(1.6, 0.62, 0.36, 3, 0.06); hd.rotateY(Math.PI / 2); hd.translate(cx + s * 0.45, PIT + 2.7 + 0.31, cz + 0.15);
    B.add(sh, reliefMats[0]); B.add(hd, mono);
  }
  for (let i = 0; i < 40; i++) { const r = 1.2 + rnd() * 0.9, th = rnd() * 7; const g = new THREE.DodecahedronGeometry(0.06 + rnd() * 0.1, 0); xf(g, cx + r * Math.cos(th), PIT + 0.04, cz + r * Math.sin(th), rnd() * 3); B.add(g, M.limestone); }
  {
    const spot = new THREE.SpotLight(0xffd2a0, 60, 16, 0.5, 0.6, 1.5);
    spot.position.set(cx + 0.6, 6.6, 9.25); spot.target.position.set(cx, PIT, cz);
    spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0005; spot.shadow.normalBias = 0.03;
    root.add(spot, spot.target);
    B.add(new THREE.CylinderGeometry(0.14, 0.2, 0.36, 16).translate(cx + 0.6, 6.8, 9.25), M.dark);
  }
  // bölücü duvar: tek giriş (plan: aks 4–7 arasında, 6,34 m)
  {
    const h = 3.4;
    for (const [a, b] of [[19.6, 26.7], [32.9, 39.2]]) { B.add(boxG(a, b, 0, h, 13.9, 14.1), M.plasterW); B.add(boxG(a, b, h, h + 0.05, 13.88, 14.12, false), M.brass); }
    B.add(boxG(39.0, 39.2, 0, h, 0, 14.1), M.plasterW);
    const wg = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 2.25), new MSM({ map: textPanel(2048, 700, exhibitWall), roughness: 0.75 }));
    wg.position.set(23.1, 1.9, 14.11); root.add(wg);
    // kavisli paneller (plan: güneybatı ve güneydoğu)
    const arcT = textPanel(2048, 640, arcGraphic); arcT.wrapS = THREE.RepeatWrapping; arcT.repeat.x = -1;
    const arcIn = new MSM({ map: arcT, side: THREE.BackSide, roughness: 0.8 });
    for (const [a0, a1] of [[2.15, 2.7], [0.44, 0.99]]) {
      const ts = Math.PI / 2 - a1, tl = a1 - a0, R = 6.35;
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 2.2, 24, 1, true, ts, tl), arcIn); inner.position.set(cx, 1.2, cz); root.add(inner);
      B.add(new THREE.CylinderGeometry(R + 0.06, R + 0.06, 2.2, 24, 1, true, ts, tl).translate(cx, 1.2, cz), M.bordo);
      B.add(new THREE.CylinderGeometry(R + 0.08, R + 0.08, 0.06, 24, 1, true, ts, tl).translate(cx, 2.32, cz), M.brass);
    }
    // vitrinler
    const vit = (x, z, kind, y0 = 0) => {
      B.add(boxG(x - 0.3, x + 0.3, y0, y0 + 1.0, z - 0.3, z + 0.3), M.plasterW);
      B.add(boxG(x - 0.32, x + 0.32, y0, y0 + 0.06, z - 0.32, z + 0.32, false), M.brass);
      B.add(boxG(x - 0.28, x + 0.28, y0 + 1.0, y0 + 1.55, z - 0.28, z + 0.28, false), M.glassVit);
      B.add(boxG(x - 0.28, x + 0.28, y0 + 1.55, y0 + 1.59, z - 0.28, z + 0.28, false), M.brass);
      if (kind === 0) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.03 + Math.sin(t * Math.PI) * 0.13 + t * 0.03, t * 0.28)); } B.add(new THREE.LatheGeometry(pts, 20).translate(x, y0 + 1.0, z), M.terracotta); }
      else if (kind === 1) B.add(new THREE.OctahedronGeometry(0.1, 0).translate(x, y0 + 1.15, z), M.obsidian);
      else if (kind === 2) B.add(new THREE.CapsuleGeometry(0.055, 0.17, 4, 10).translate(x, y0 + 1.18, z), M.limestone);
      else B.add(new THREE.BoxGeometry(0.26, 0.2, 0.05).translate(x, y0 + 1.12, z), M.limestone);
      B.add(boxG(x - 0.24, x + 0.24, y0 + 1.53, y0 + 1.545, z - 0.24, z + 0.24, false), M.ledCool);
    };
    vitrineFn = vit;
    [6.0, 7.2, 8.4, 9.6].forEach((z, i) => vit(22.2, z, i % 4));
    [6.0, 7.2, 8.4, 9.6].forEach((z, i) => vit(36.2, z, (i + 2) % 4));
    for (let i = 0; i < 7; i++) vit(26.65 + i * 0.87, 0.94, (i + 1) % 4);
    for (let i = 0; i < 8; i++) vit(34.3 + i * 0.57, 13.3, i % 4);
    // batı duvar vitrinleri ve doğu duvarı immersif paneller
    for (const [a, b] of [[2.98, 4.5], [4.82, 6.4], [6.66, 8.32], [8.57, 10.2]]) { B.add(boxG(20.1, 20.65, 0, 2.1, a, b), M.walnut); B.add(boxG(20.62, 20.66, 0.8, 1.95, a + 0.08, b - 0.08, false), M.glassVit); B.add(boxG(20.15, 20.6, 1.95, 1.98, a + 0.1, b - 0.1, false), M.ledCool); }
    const pm2 = new THREE.MeshStandardMaterial({ map: screenT, emissiveMap: screenT, emissive: 0xffffff, emissiveIntensity: 0.9, color: 0x000000 });
    for (const [a, b] of [[3.2, 4.9], [5.3, 6.9], [7.2, 8.8], [9.1, 10.7]]) { B.add(boxG(37.75, 38.25, 0, 2.3, a, b), M.dark); const m = new THREE.Mesh(new THREE.PlaneGeometry(b - a - 0.12, 1.9), pm2); m.position.set(37.74, 1.2, (a + b) / 2); m.rotation.y = -Math.PI / 2; root.add(m); }
    // orta alçak vitrin
    B.add(new RoundedBoxGeometry(2.9, 0.75, 0.7, 3, 0.25).translate(29.35, 0.375, 12.25), M.walnut);
    B.add(new RoundedBoxGeometry(2.75, 0.25, 0.55, 3, 0.2).translate(29.35, 0.88, 12.25), M.glassVit);
    // organik adalar
    const blob = (x, z, sx, sz) => { const s = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = 1 + 0.18 * Math.sin(a * 3 + x) + 0.1 * Math.cos(a * 5); i ? s.lineTo(Math.cos(a) * r * sx, Math.sin(a) * r * sz) : s.moveTo(Math.cos(a) * r * sx, Math.sin(a) * r * sz); } const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); g.translate(x, 0, z); B.add(g, M.trav); };
    blob(22.7, 1.6, 2.2, 1.3); blob(36.5, 1.5, 2.2, 1.2); blob(21.9, 12.4, 2.0, 1.2);
    { const sh = new THREE.Shape(); sh.absarc(0, 0, 1.3, 0.2, Math.PI - 0.2, false); sh.absarc(0, 0, 0.8, Math.PI - 0.2, 0.2, true); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 24 }); g.rotateX(Math.PI / 2); g.translate(22.6, 0.77, 1.0); B.add(g, M.damask); }
    for (let i = 0; i < 9; i++) { const g = new THREE.DodecahedronGeometry(0.12 + rnd() * 0.18, 0); xf(g, 35.2 + rnd() * 2.6, 0.42, 0.9 + rnd() * 1.3, rnd() * 3, 1, 1.4, 1); B.add(g, M.limestone); }
    for (let i = 0; i < 7; i++) { const g = new THREE.DodecahedronGeometry(0.1 + rnd() * 0.16, 0); xf(g, 20.8 + rnd() * 2.4, 0.4, 11.8 + rnd() * 1.2, rnd() * 3, 1, 1.3, 1); B.add(g, M.limestone); }
  }
  hotspots.push({ ch: 4, pos: new V3(cx, 2.4, cz), t: 'Merkez Göbeklitepe', d: 'T-biçimli dikilitaşlar · iki taş çember · −0.60 kazı alanı' });
  hotspots.push({ ch: 4, pos: P(RO, -2.3, 0.7), t: 'Taş Çember', d: 'Radyal derzli kireçtaşı oturma halkası · kuzey/güney girişleri' });
  hotspots.push({ ch: 4, pos: new V3(cx + 1.6, 0.2, cz + 1.4), t: 'Kazı Alanı Replikası', d: 'Izgara kazıkları ve açığa çıkarılmış zemin' });
  hotspots.push({ ch: 4, pos: new V3(37.7, 2.6, 7.0), t: 'İmmersif Projeksiyon', d: 'Doğu duvarında dört ekran' });
  hotspots.push({ ch: 4, pos: new V3(23.1, 3.2, 14.0), t: 'Kronoloji Duvarı', d: 'Mart · Göbeklitepe — İnsanlığın İlk İzleri' });

  /* ---------- KALICI SERGİ: zaman topografyası maketi ---------- */
  const terrainH = (u, v) => {
    const mar = v > 0.8 + 0.04 * Math.sin(u * 9) + 0.025 * Math.sin(u * 23);
    const hc = 0.3 + 0.06 * Math.sin(u * 5);
    const hal = u > 0.36 && Math.abs(v - hc) < (u - 0.36) * 0.17 + 0.01;
    const bos = u > 0.87 + 0.03 * Math.sin(v * 11);
    if (mar || hal || bos) return -1;
    const hills = [[0.45, 0.5], [0.55, 0.55], [0.62, 0.6], [0.7, 0.58], [0.5, 0.68], [0.3, 0.6], [0.2, 0.5], [0.6, 0.1], [0.45, 0.12], [0.75, 0.15]];
    let h = 0.04; for (const [a, b] of hills) h += 0.09 * Math.exp(-((u - a) ** 2 + (v - b) ** 2) / 0.006);
    h += fbm(u * 18, v * 18, 3) * 0.05;
    return Math.floor(h / 0.022) * 0.022 + 0.01;
  };
  {
    const { x0, x1, z0, z1, y } = MODEL;
    B.add(boxG(x0, x1, 0, y, z0, z1), M.strata);
    for (const [px, pz, ph] of WALK.slice(0, 4)) B.add(boxG(px - 0.9, px + 0.9, 0, ph + 0.085, pz - 0.68, pz + 0.68), M.oak);
    for (const [a, b, c, d] of [[x0 - 0.04, x1 + 0.04, z0 - 0.04, z0], [x0 - 0.04, x1 + 0.04, z1, z1 + 0.04], [x0 - 0.04, x0, z0, z1], [x1, x1 + 0.04, z0, z1]]) B.add(boxG(a, b, y - 0.02, y + 0.1, c, d, false), M.brass);
    const SX = 260, SZ = 104, w = x1 - x0, d = z1 - z0;
    const g = new THREE.PlaneGeometry(w, d, SX, SZ); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, col = [];
    const sand = new THREE.Color('#cdb088'), terra = new THREE.Color('#94553a'), water = new THREE.Color('#25414a'), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getX(i) + w / 2) / w, v = (pos.getZ(i) + d / 2) / d;
      const h = terrainH(u, v);
      if (h < 0) { pos.setY(i, -0.03); tmp.copy(water); }
      else { pos.setY(i, h); tmp.copy(sand).lerp(terra, Math.min(1, h / 0.22)); const band = Math.round(h / 0.022) % 2 ? 0.965 : 1; tmp.multiplyScalar(band); }
      col.push(tmp.r, tmp.g, tmp.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const tm = new THREE.Mesh(g, new MSM({ vertexColors: true, roughness: 0.85, flatShading: true }));
    tm.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); tm.castShadow = tm.receiveShadow = true; root.add(tm);
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new MSM({ color: 0x2b5964, roughness: 0.1, metalness: 0.25 }));
    wm.rotation.x = -Math.PI / 2; wm.position.set((x0 + x1) / 2, y + 0.008, (z0 + z1) / 2); root.add(wm);
    const at = (u, v) => new V3(x0 + u * w, y + Math.max(0, terrainH(u, v)), z0 + v * d);
    // anıtlar (beyaz reçine)
    const mosque = (u, v, s, min) => {
      const p = at(u, v); B.add(boxG(p.x - 0.18 * s, p.x + 0.18 * s, p.y, p.y + 0.1 * s, p.z - 0.15 * s, p.z + 0.15 * s, false), M.resin);
      B.add(new THREE.SphereGeometry(0.12 * s, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(p.x, p.y + 0.1 * s, p.z), M.resin);
      for (let k = 0; k < min; k++) { const a = k / min * Math.PI * 2 + Math.PI / 4; B.add(new THREE.CylinderGeometry(0.008 * s, 0.01 * s, 0.32 * s, 6).translate(p.x + Math.cos(a) * 0.24 * s, p.y + 0.16 * s, p.z + Math.sin(a) * 0.2 * s), M.resin); }
    };
    mosque(0.70, 0.62, 1.4, 4); mosque(0.64, 0.71, 1.2, 6); mosque(0.52, 0.45, 1.25, 4); mosque(0.40, 0.55, 0.9, 2); mosque(0.33, 0.42, 0.8, 2);
    { const p = at(0.62, 0.13); B.add(new THREE.CylinderGeometry(0.05, 0.055, 0.32, 16).translate(p.x, p.y + 0.16, p.z), M.resin); B.add(new THREE.ConeGeometry(0.06, 0.1, 16).translate(p.x, p.y + 0.37, p.z), M.resin); }
    { const p = at(0.95, 0.7); p.y = MODEL.y + 0.0; B.add(new THREE.CylinderGeometry(0.05, 0.06, 0.04, 12).translate(p.x, p.y + 0.02, p.z), M.resin); B.add(boxG(p.x - 0.04, p.x + 0.04, p.y + 0.04, p.y + 0.1, p.z - 0.03, p.z + 0.03, false), M.resin); B.add(new THREE.CylinderGeometry(0.016, 0.016, 0.12, 8).translate(p.x + 0.03, p.y + 0.14, p.z), M.resin); B.add(new THREE.ConeGeometry(0.022, 0.05, 8).translate(p.x + 0.03, p.y + 0.225, p.z), M.resin); }
    { const a = at(0.84, 0.1), b = at(0.995, 0.1), y = MODEL.y + 0.16; B.add(boxG(a.x, b.x, y - 0.012, y, a.z - 0.025, a.z + 0.025, false), M.resin);
      for (const u of [0.875, 0.965]) { const t = at(u, 0.1); B.add(boxG(t.x - 0.012, t.x + 0.012, MODEL.y, y + 0.17, t.z - 0.03, t.z + 0.03, false), M.resin);
        const pts = []; for (let k = 0; k <= 12; k++) { const xx = a.x + (b.x - a.x) * k / 12; const span = (xx - at(0.92, 0.1).x) / ((at(0.965, 0.1).x - at(0.875, 0.1).x) / 2); pts.push(new V3(xx, y + 0.17 * Math.min(1, span * span), a.z)); }
        if (u === 0.875) for (const dz of [-0.022, 0.022]) B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => q.clone().setZ(q.z + dz))), 24, 0.003, 4), M.resin); } }
    { const p = at(0.81, 0.55); for (let k = 0; k < 6; k++) B.add(boxG(p.x - 0.25 + k * 0.09, p.x - 0.19 + k * 0.09, p.y, p.y + 0.05, p.z - 0.12, p.z + 0.12, false), M.resin); }
    for (let v = 0.24; v < 0.82; v += 0.035) { const p = at(0.05, v); B.add(boxG(p.x - 0.03, p.x + 0.03, p.y, p.y + 0.06, p.z - 0.02, p.z + 0.02, false), M.resin); if (Math.round(v / 0.035) % 3 === 0) B.add(boxG(p.x - 0.05, p.x + 0.05, p.y, p.y + 0.1, p.z - 0.04, p.z + 0.04, false), M.resin); }
    // kentsel doku
    const house = new THREE.BoxGeometry(0.032, 0.022, 0.026); const pts = [];
    for (let i = 0; i < 3000 && pts.length < 1400; i++) { const u = rnd(), v = rnd(); const h = terrainH(u, v); if (h < 0 || u < 0.07) continue; pts.push([u, v]); }
    const im = new THREE.InstancedMesh(house, M.resin, pts.length); const mm = new THREE.Matrix4();
    pts.forEach(([u, v], i) => { const p = at(u, v); mm.compose(p.setY(p.y + 0.017), _q.setFromEuler(_e.set(0, rnd() * 3, 0)), new V3(0.6 + rnd() * 0.7, 0.6 + rnd() * 0.9, 0.6 + rnd() * 0.7)); im.setMatrixAt(i, mm); });
    im.castShadow = true; im.receiveShadow = true; root.add(im);
    // yürüme rampası
    for (let i = 0; i < 4; i++) {
      const [ax, az, ah] = WALK[i], [bx, bz, bh] = WALK[i + 1];
      const horiz = Math.abs(az - bz) < 0.01; const hw = horiz ? 0.68 : 0.9;
      const A = [], Bb = [], ua = [], ub = [];
      const n = 24;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, h = 0.08 + ah + (bh - ah) * t;
        const ex = horiz ? 0 : hw, ez = horiz ? hw : 0;
        A.push(new V3(x - ex, h, z - ez)); Bb.push(new V3(x + ex, h, z + ez));
        ua.push([horiz ? x : z, 0]); ub.push([horiz ? x : z, 1.4]);
      }
      B.add(ribbon(A, Bb, ua, ub, () => new V3(0, 1, 0)), M.oak);
      const sideA = A.map(p => p.clone().setY(0.02)), sideB = Bb.map(p => p.clone().setY(0.02));
      B.add(ribbon(A, sideA, ua, ua, () => new V3(horiz ? 0 : -1, 0, horiz ? -1 : 0)), M.corten);
      B.add(ribbon(Bb, sideB, ub, ub, () => new V3(horiz ? 0 : 1, 0, horiz ? 1 : 0)), M.corten);
      // dış korkuluk + iç alçak cam
      const outerSide = (i === 0) ? Bb : (i === 1) ? Bb : (i === 2) ? A : A;
      const innerSide = outerSide === Bb ? A : Bb;
      const rail = outerSide.map(p => p.clone().setY(p.y + 1.0));
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail), 30, 0.028, 8), M.brass);
      for (let k = 0; k <= n; k += 3) B.add(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 6).translate(outerSide[k].x, outerSide[k].y + 0.5, outerSide[k].z), M.steel);
      B.add(ribbon(innerSide, innerSide.map(p => p.clone().setY(p.y + 0.55)), ua, ua, () => new V3(1, 0, 0)), M.glass);
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerSide.map(p => p.clone().setY(p.y + 0.56))), 30, 0.02, 6), M.brass);
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerSide.map(p => p.clone().setY(p.y + 0.03))), 30, 0.01, 6), M.led);
    }
    for (const [x, z] of [[MODEL.x0 + 4.5, (z0 + z1) / 2], [MODEL.x1 - 4.5, (z0 + z1) / 2]]) {
      const s = new THREE.SpotLight(0xfff0dc, 38, 14, 0.75, 0.6, 1.5); s.position.set(x, 7.2, z); s.target.position.set(x, 0.6, z); root.add(s, s.target);
      B.add(new THREE.CylinderGeometry(0.12, 0.18, 0.35, 16).translate(x, 7.35, z), M.dark);
    }
    // kalıcı sergi bilgi kürsüsü
    const pan = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new MSM({ map: textPanel(800, 500, (gg, W, Hh) => { gg.fillStyle = '#2a1d18'; gg.fillRect(0, 0, W, Hh); gg.fillStyle = '#d6aa6e'; gg.font = '600 26px Manrope'; gg.fillText('K A L I C I   S E R G İ', 40, 70); gg.fillStyle = '#efe7da'; gg.font = '600 76px "Cormorant Garamond"'; gg.fillText('Zaman', 40, 180); gg.fillText('Topografyası', 40, 260); gg.font = '500 24px Manrope'; gg.fillText('Toprak zemin · 244 m² · 18,30 m maket', 42, 340); gg.fillText('±0.00 → +0.80 çevre rampası', 42, 380); }), roughness: 0.6 }));
    pan.position.set(43.2, 1.25, 14.6); pan.rotation.y = 0.5; root.add(pan);
    B.add(boxG(42.7, 43.7, 0, 0.75, 14.3, 14.9), M.walnut);
  }
  hotspots.push({ ch: 5, pos: new V3(54.7, 1.4, 8.1), t: 'İstanbul Topografya Maketi', d: 'Katmanlı lazer kesim kotlar · 18,30 × 7,10 m' });
  hotspots.push({ ch: 5, pos: new V3(MODEL.x0 + 0.62 * 18.2, 1.25, MODEL.z0 + 0.13 * 7.1), t: 'Galata', d: 'Haliç\'in kuzey yakası' });
  hotspots.push({ ch: 5, pos: new V3(MODEL.x0 + 0.70 * 18.2, 1.2, MODEL.z0 + 0.62 * 7.1), t: 'Tarihî Yarımada', d: 'Anıtlar beyaz reçine ile' });
  hotspots.push({ ch: 5, pos: new V3(MODEL.x1, 0.35, MODEL.z1 - 1), t: 'Stratigrafi Kaidesi', d: 'Kentin zaman katmanları kaide yüzeyinde' });
  hotspots.push({ ch: 5, pos: new V3(64.85, 1.6, 8), t: 'Çevre Rampası', d: 'Meşe döşeme · pirinç küpeşte · +0.80 seyir' });

  /* ---------- doğu blok: görünür depo + idari ---------- */
  {
    const h = 3.4;
    B.add(boxG(78, LEN, 0, h, 0, 6.4), M.plaster);
    B.add(boxG(72.3, 72.5, 0, h, 0, 6.4), M.plaster);
    B.add(boxG(72.3, 78, h, h + 0.2, 0, 6.4), M.plaster);
    B.add(boxG(72.5, 78, 0, h, 6.38, 6.42, false), M.glass);
    for (let x = 72.5; x <= 78; x += 1.1) B.add(boxG(x - 0.03, x + 0.03, 0, h, 6.36, 6.44, false), M.brass);
    B.add(boxG(72.3, LEN, 0, h, 8.6, 11.9), M.plaster);
    B.add(boxG(75, LEN, 0, h, 13.6, 17.6), M.plaster);
    for (let x = 79; x < LEN - 2; x += 6.5) { B.add(boxG(x, x + 1.0, 0, 2.3, 6.4, 6.43, false), M.walnut); B.add(boxG(x, x + 1.0, 0, 2.3, 13.57, 13.6, false), M.walnut); B.add(boxG(x + 2, x + 4.6, 1.0, 2.4, 13.57, 13.6, false), M.glass); }
    // raf sistemi
    for (const z of [1.2, 2.9, 4.6]) {
      for (const x of [73.0, 75.2, 77.4]) B.add(boxG(x - 0.03, x + 0.03, 0, 2.6, z - 0.35, z + 0.35, false), M.steel);
      for (const y of [0.2, 0.9, 1.6, 2.3]) {
        B.add(boxG(73.0, 77.4, y - 0.02, y, z - 0.35, z + 0.35, false), M.oak);
        for (let x = 73.3; x < 77.2; x += 0.45 + rnd() * 0.3) {
          if (rnd() < 0.5) { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(0.02 + Math.sin(t * Math.PI) * (0.1 + rnd() * 0.02) + (t > 0.85 ? 0.02 : 0), t * 0.5)); } B.add(new THREE.LatheGeometry(pts, 14).translate(x, y, z), M.terracotta); }
          else B.add(boxG(x - 0.15, x + 0.15, y, y + 0.22 + rnd() * 0.2, z - 0.2, z + 0.2, false), rnd() < 0.5 ? M.linen : M.oak);
        }
      }
    }
    B.add(boxG(72.6, 77.9, h - 0.05, h - 0.02, 3.0, 3.1, false), M.ledCool);
    const pl = new THREE.PointLight(0xffe2bc, 6, 8, 2); pl.position.set(75.2, 3.0, 3); root.add(pl);
    hotspots.push({ ch: 6, pos: new V3(75.2, 2.2, 6.3), t: 'Görünür Depo', d: 'Cam yüzey ile koleksiyon deposu ziyaretçiye açık' });
    hotspots.push({ ch: 6, pos: new V3(73.6, 1.4, 4.6), t: 'Raf Sistemi', d: 'Çelik dikme · meşe raf · amfora ve kasalar' });
  }

  /* ---------- ATÖLYE + JÜRİ SINIFI ---------- */
  const chairParts = (() => {
    const frame = [new THREE.BoxGeometry(0.46, 0.04, 0.46).translate(0, 0.45, 0), new THREE.BoxGeometry(0.46, 0.4, 0.035).translate(0, 0.72, -0.22)];
    for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) frame.push(new THREE.CylinderGeometry(0.016, 0.016, 0.45, 6).translate(x, 0.225, z));
    const seat = new THREE.BoxGeometry(0.42, 0.04, 0.42).translate(0, 0.485, 0.01);
    return { frame: mergeGeometries(frame.map(norm)), seat: norm(seat) };
  })();
  const chairList = [];
  const chair = (x, z, ry) => chairList.push([x, z, ry]);
  const table = (x0, x1, z0, z1, h = 0.75, top = M.oak) => { B.add(boxG(x0, x1, h - 0.04, h, z0, z1), top); for (const [x, z] of [[x0 + 0.08, z0 + 0.08], [x1 - 0.08, z0 + 0.08], [x0 + 0.08, z1 - 0.08], [x1 - 0.08, z1 - 0.08]]) B.add(new THREE.CylinderGeometry(0.025, 0.025, h - 0.04, 8).translate(x, (h - 0.04) / 2, z), M.steel); };
  {
    for (const tx of [66.0, 70.0]) for (const tz of [21.4, 25.9, 29.9]) {
      table(tx, tx + 2.0, tz, tz + 1.0);
      for (const dx of [0.5, 1.5]) { chair(tx + dx, tz - 0.35, 0); chair(tx + dx, tz + 1.35, Math.PI); }
      B.add(boxG(tx + 0.4, tx + 0.9, 0.75, 0.8, tz + 0.3, tz + 0.6, false), M.terracotta);
      B.add(new THREE.CylinderGeometry(0.12, 0.09, 0.16, 16).translate(tx + 1.4, 0.83, tz + 0.5), M.ceramic);
    }
    for (const [z0, z1] of [[20.5, 25.5], [29.5, 33.0]]) { B.add(boxG(73.95, 74.05, 0, 2.2, z0, z1), M.peg); B.add(boxG(73.9, 74.1, 2.2, 2.25, z0, z1, false), M.steel); }
    // jüri: sıralı oturma, doğuya bakan sunum duvarı
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) chair(78.6 + r * 0.9, 26.6 + c * 1.1 + (r % 2) * 0.5, -Math.PI / 2);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.12), new MSM({ map: planT, color: 0xffffff, emissive: 0xf5efe6, emissiveIntensity: 0.06, transparent: true }));
    const scrBg = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.4), new MSM({ color: 0xf5efe6, emissive: 0xf5efe6, emissiveIntensity: 0.1 }));
    scrBg.position.set(84.82, 2.1, 30.2); scrBg.rotation.y = -Math.PI / 2; scr.position.set(84.8, 2.1, 30.2); scr.rotation.y = -Math.PI / 2; root.add(scrBg, scr);
    // pafta duvarları: afiş, broşür, bilgi afişi
    const pin = (tex, w, h, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new MSM({ map: tex, roughness: 0.7 })); m.position.set(x, 1.7, z); m.rotation.y = ry; root.add(m); };
    pin(posterT, 1.1, 1.65, 84.82, 33.6, -Math.PI / 2); pin(infoT, 1.1, 1.65, 84.82, 26.8, -Math.PI / 2); pin(brochT, 2.4, 1.6, 81.2, 35.95, Math.PI);
    // zikzak akustik duvar + toplantı odası
    { const pts = []; for (let i = 0; i <= 10; i++) pts.push([77.2 + i * 0.77, 24.6 + (i % 2 ? 0.35 : 0)]); for (let i = 0; i < 10; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1]; const len = Math.hypot(bx - ax, bz - az); const g = new THREE.BoxGeometry(len, 3.2, 0.06); worldUV(g); xf(g, (ax + bx) / 2, 1.6, (az + bz) / 2, -Math.atan2(bz - az, bx - ax)); B.add(g, i % 2 ? M.oak : M.bordo); } }
    table(79.2, 82.8, 20.9, 21.9);
    for (let k = 0; k < 5; k++) { chair(79.6 + k * 0.7, 20.5, 0); chair(79.6 + k * 0.7, 22.3, Math.PI); }
    for (let x = 67; x < 84; x += 3.2) { B.add(boxG(x, x + 2.2, 4.6, 4.66, 27.5, 27.62, false), M.ledCool); B.add(new THREE.CylinderGeometry(0.004, 0.004, 1.95, 4).translate(x + 1.1, 5.6, 27.56), M.steel); }
    const pl = new THREE.PointLight(0xffe7c8, 12, 14, 2); pl.position.set(71, 4, 27); root.add(pl);
    hotspots.push({ ch: 7, pos: new V3(68.6, 1.3, 26.4), t: 'Atölye Masaları', d: 'Mozaik · maket · seramik üretimi' });
    hotspots.push({ ch: 7, pos: new V3(84.7, 3.5, 30.2), t: 'Sunum Duvarı', d: 'Jüri haftası — paftalar ve projeksiyon' });
    hotspots.push({ ch: 7, pos: new V3(74, 2.5, 23), t: 'Delikli Pano', d: 'Atölye aletleri için esnek bölücüler' });
  }

  /* ---------- KAFE & DENİZ ULAŞIMI ---------- */
  {
    B.add(boxG(19.6, 25.5, 0, 3.0, 18.6, 23.0), M.plaster);
    for (const x of [20.6, 23.4]) B.add(boxG(x, x + 0.9, 0, 2.2, 23.0, 23.03, false), M.walnut);
    // bar
    B.add(boxG(31.5, 38.6, 0, 1.0, 19.0, 19.75), M.walnut); B.add(boxG(31.4, 38.7, 1.0, 1.05, 18.95, 19.85), M.trav);
    B.add(boxG(31.3, 35.2, 0, 1.0, 21.6, 22.3), M.tiles); B.add(boxG(31.2, 35.3, 1.0, 1.05, 21.5, 22.4), M.marble);
    B.add(boxG(31.5, 38.6, 1.05, 2.6, 18.62, 18.9), M.walnut);
    for (const y of [1.6, 2.1]) { B.add(boxG(31.5, 38.6, y - 0.03, y, 18.6, 19.0, false), M.brass); for (let x = 31.7; x < 38.5; x += 0.18) B.add(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8).translate(x, y + 0.14, 18.8), rnd() < 0.5 ? M.teal : M.obsidian); }
    for (let x = 31.8; x < 35; x += 0.75) { B.add(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16).translate(x, 0.75, 22.85), M.velvet); B.add(new THREE.CylinderGeometry(0.02, 0.02, 0.75, 6).translate(x, 0.375, 22.85), M.brass); }
    for (let x = 32; x < 35; x += 1.0) { B.add(new THREE.SphereGeometry(0.16, 16, 12).translate(x, 2.6, 21.95), M.bulb); B.add(new THREE.CylinderGeometry(0.004, 0.004, 3.9, 4).translate(x, 4.6, 21.95), M.steel); }
    const pl = new THREE.PointLight(0xffc98a, 14, 10, 2); pl.position.set(33.5, 2.4, 21.4); root.add(pl);
    // kavisli kanepe
    { const s = new THREE.Shape(); s.absarc(0, 0, 2.2, 0, Math.PI, false); s.absarc(0, 0, 1.5, Math.PI, 0, true); const g = new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 32 }); g.rotateX(Math.PI / 2); g.translate(29, 0.42, 23.6); B.add(g, M.damask);
      const s2 = new THREE.Shape(); s2.absarc(0, 0, 2.2, 0, Math.PI, false); s2.absarc(0, 0, 2.0, Math.PI, 0, true); const g2 = new THREE.ExtrudeGeometry(s2, { depth: 0.85, bevelEnabled: false, curveSegments: 32 }); g2.rotateX(Math.PI / 2); g2.translate(29, 0.85, 23.6); B.add(g2, M.velvet); }
    // basamaklı oturma
    for (let k = 0; k < 3; k++) { const g = new THREE.CylinderGeometry(2.1 - k * 0.5, 2.1 - k * 0.5, 0.4 * (k + 1), 40, 1, false, Math.PI / 2, Math.PI); g.translate(30.4, 0.2 * (k + 1), 30.4); worldUV(g); B.add(g, M.oak); }
    // yuvarlak masalar
    for (const [x, z] of [[34.4, 24.6], [36.6, 24.6], [34.4, 27.0], [36.6, 27.0]]) { B.add(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 28).translate(x, 0.74, z), M.trav); B.add(new THREE.CylinderGeometry(0.03, 0.2, 0.72, 10).translate(x, 0.36, z), M.brass); chair(x - 0.62, z, Math.PI / 2); chair(x + 0.62, z, -Math.PI / 2); }
    // feribot bekleme sıraları + turnikeler
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) chair(20.6 + c * 0.72, 26.8 + r * 0.9, Math.PI);
    for (let k = 0; k < 4; k++) { const x = 20.4 + k * 1.0; B.add(boxG(x, x + 0.2, 0, 1.0, 32.8, 33.6), M.steel); B.add(boxG(x + 0.2, x + 0.7, 0.85, 0.88, 33.15, 33.2, false), M.brass); }
    // saksılar
    for (const x of [25.6, 29.0]) { B.add(boxG(x, x + 0.6, 0, 0.6, 32.0, 35.4), M.corten); for (let z = 32.3; z < 35.3; z += 0.5) { const g = new THREE.IcosahedronGeometry(0.32 + rnd() * 0.1, 0); xf(g, x + 0.3, 0.85 + rnd() * 0.2, z, rnd() * 3); B.add(g, rnd() < 0.5 ? M.plant : M.plant2); } }
    // lounge
    for (const x of [31.6, 34.0, 36.4]) { B.add(boxG(x, x + 2.0, 0, 0.42, 33.6, 34.5), M.linen); B.add(boxG(x, x + 2.0, 0.42, 0.85, 34.3, 34.6), M.linen); B.add(boxG(x + 0.6, x + 1.4, 0, 0.38, 32.5, 33.1), M.walnut); }
    hotspots.push({ ch: 8, pos: new V3(35, 1.6, 19.4), t: 'Kafe Barı', d: 'Ceviz arka tezgâh · traverten · bordo ada' });
    hotspots.push({ ch: 8, pos: new V3(29, 1.3, 23.0), t: 'Kavisli Oturma', d: 'Kadife döşeme · deniz yönüne açılım' });
    hotspots.push({ ch: 8, pos: new V3(21.8, 1.4, 33.2), t: 'Deniz Ulaşımı Girişi', d: 'Turnikeler · Beşiktaş–Beykoz hattı' });
  }
  // ortak sandalyeler (instanced)
  {
    const fr = new THREE.InstancedMesh(chairParts.frame, M.walnut, chairList.length), st = new THREE.InstancedMesh(chairParts.seat, M.linen, chairList.length);
    const mm = new THREE.Matrix4();
    chairList.forEach(([x, z, ry], i) => { mm.compose(new V3(x, 0, z), _q.setFromEuler(_e.set(0, ry, 0)), new V3(1, 1, 1)); fr.setMatrixAt(i, mm); st.setMatrixAt(i, mm); });
    for (const m of [fr, st]) { m.castShadow = m.receiveShadow = true; root.add(m); }
  }

  /* ---------- iç bitkiler ---------- */
  {
    const spots = [[0.9, 0.9], [7.6, 1.2], [12.6, 5.6], [0.9, 17.2], [19.0, 15.4], [39.7, 14.8], [43.0, 17.3], [66.3, 17.2], [71.6, 1.0], [65.8, 35.2], [84.2, 35.2], [20.2, 35.2], [38.6, 35.2], [38.6, 23.2], [36.6, 1.6], [35.6, 2.5], [21.8, 12.4], [23.2, 11.9]];
    for (const [x, z] of spots) {
      B.add(new THREE.CylinderGeometry(0.28, 0.22, 0.55, 18).translate(x, 0.275, z), M.ceramic);
      for (let k = 0; k < 6; k++) { const g = new THREE.IcosahedronGeometry(0.22 + rnd() * 0.18, 0); xf(g, x + (rnd() - 0.5) * 0.5, 0.75 + rnd() * 0.9, z + (rnd() - 0.5) * 0.5, rnd() * 3, 1, 1.3, 1); B.add(g, k % 2 ? M.plant : M.plant2); }
    }
  }

  /* ---------- İSKELE + TEKNE ---------- */
  const WATER_Y = -0.85;
  {
    for (const [a, b] of [[21.8, 23.6], [26.6, 28.4]]) {
      B.add(boxG(a, b, -0.18, 0, 36.6, 47), M.oak);
      for (let z = 37; z < 47; z += 2) for (const x of [a + 0.1, b - 0.1]) B.add(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 10).translate(x, -1.2, z), M.trunk);
      for (const x of [a + 0.04, b - 0.04]) { B.add(new THREE.CylinderGeometry(0.02, 0.02, 10.4, 6).rotateX(Math.PI / 2).translate(x, 1.0, 41.8), M.brass); for (let z = 36.8; z < 47; z += 1.5) B.add(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6).translate(x, 0.5, z), M.steel); }
      for (let z = 37.5; z < 47; z += 2.5) B.add(boxG(a + 0.1, b - 0.1, 0.0, 0.02, z, z + 0.08, false), M.led);
    }
    B.add(boxG(19.0, 31.0, -0.2, 0, 47, 50), M.oak);
    for (let x = 19.3; x < 31; x += 2.3) for (const z of [47.2, 49.8]) B.add(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 10).translate(x, -1.2, z), M.trunk);
    for (const x of [19.4, 30.6]) B.add(new THREE.CylinderGeometry(0.12, 0.14, 0.45, 12).translate(x, 0.22, 49.6), M.steel);
    // rıhtım
    B.add(boxG(-300, 400, -2.5, 0.02, 36.6, 37.4), M.limestone);
    B.add(boxG(-300, 400, 0, 0.1, 36.9, 37.4, false), M.limestone);
    // tekne
    const boat = new THREE.Group();
    const s = new THREE.Shape(); s.moveTo(-1.3, -4); s.lineTo(1.3, -4); s.lineTo(1.3, 1.5); s.quadraticCurveTo(1.2, 3.4, 0, 4.6); s.quadraticCurveTo(-1.2, 3.4, -1.3, 1.5); s.lineTo(-1.3, -4);
    const hull = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); hull.rotateX(-Math.PI / 2);
    const hm = new THREE.Mesh(hull, M.hull); hm.position.y = -0.6; boat.add(hm);
    const stripe = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false }).rotateX(-Math.PI / 2), M.bordo); stripe.scale.set(1.03, 1, 1.01); stripe.position.y = -0.55; boat.add(stripe);
    const cabin = new THREE.Mesh(boxG(-0.9, 0.9, 0.6, 1.8, -2.6, 1.0, false), M.hull); boat.add(cabin);
    const win = new THREE.Mesh(boxG(-0.92, 0.92, 1.05, 1.55, -2.4, 0.8, false), M.windowsDark); boat.add(win);
    const roof = new THREE.Mesh(boxG(-1.0, 1.0, 1.8, 1.9, -2.8, 1.2, false), M.teal); boat.add(roof);
    boat.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    boat.position.set(25, WATER_Y + 0.1, 54.5); root.add(boat);
    anim.push((t) => { boat.position.y = WATER_Y + 0.1 + Math.sin(t * 1.1) * 0.06; boat.rotation.z = Math.sin(t * 0.9) * 0.02; boat.rotation.x = Math.sin(t * 0.7) * 0.012; });
    hotspots.push({ ch: 8, pos: new V3(25, 1.6, 54.5), t: 'Beşiktaş – Beykoz Hattı', d: 'İskele: meşe döşeme, ahşap kazıklar (≈25 dk)' });
  }

  /* ---------- DIŞ ÇEVRE ---------- */
  // zemin (kıyı) + yollar
  {
    const g = new THREE.PlaneGeometry(700, 230); g.rotateX(-Math.PI / 2); g.translate(50, -0.02, 36.6 - 115); worldUV(g); B.add(g, M.paving);
  }
  // kuzey yamacı
  {
    const g = new THREE.PlaneGeometry(900, 420, 180, 80); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, col = [];
    const c1 = new THREE.Color('#5c6b3c'), c2 = new THREE.Color('#7b7a48'), c3 = new THREE.Color('#3f4d2c'), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + 50, z = pos.getZ(i) - 240; // z: -450..-30
      const d = Math.max(0, -40 - z);
      const h = Math.min(90, d * 0.35) + fbm(x / 60, z / 60, 4) * 22 * Math.min(1, d / 30) - (d < 1 ? 0.5 : 0);
      pos.setX(i, x); pos.setZ(i, z); pos.setY(i, h);
      tmp.copy(c1).lerp(c2, fbm(x / 30, z / 30, 3)).lerp(c3, Math.min(1, h / 80)); col.push(tmp.r, tmp.g, tmp.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const hill = new THREE.Mesh(g, new MSM({ vertexColors: true, roughness: 1 })); hill.receiveShadow = true; root.add(hill);
    // ağaçlar
    const trunk = new THREE.CylinderGeometry(0.25, 0.35, 4, 6).translate(0, 2, 0);
    const crown = mergeGeometries([new THREE.IcosahedronGeometry(2.6, 0).translate(0, 5.5, 0), new THREE.IcosahedronGeometry(2.0, 0).translate(1.4, 4.8, 0.6), new THREE.IcosahedronGeometry(2.1, 0).translate(-1.2, 5.0, -0.8), new THREE.IcosahedronGeometry(1.7, 0).translate(0.2, 7.0, 0.3)].map(norm));
    const list = [];
    for (let i = 0; i < 1400 && list.length < 900; i++) {
      const x = -250 + rnd() * 600, z = -40 - rnd() * 260;
      const d = Math.max(0, -40 - z); const h = Math.min(90, d * 0.35) + fbm(x / 60, z / 60, 4) * 22 * Math.min(1, d / 30);
      list.push([x, h - 0.5, z, 0.7 + rnd() * 0.9]);
    }
    for (let i = 0; i < 70; i++) { const x = -120 + rnd() * 340; if (x > -6 && x < 112) { const z = -6 - rnd() * 22; list.push([x, 0, z, 0.8 + rnd() * 0.6]); } else list.push([x, 0, -4 - rnd() * 30, 0.8 + rnd() * 0.7]); }
    for (const x of [-8, 44, 50, 60, 92]) list.push([x, 0, 26 + rnd() * 6, 0.9]);
    const tI = new THREE.InstancedMesh(trunk, M.trunk, list.length), cA = new THREE.InstancedMesh(crown, M.tree, list.length);
    const mm = new THREE.Matrix4();
    list.forEach(([x, y, z, s], i) => { mm.compose(new V3(x, y, z), _q.setFromEuler(_e.set(0, rnd() * 6, 0)), new V3(s, s * (0.9 + rnd() * 0.4), s)); tI.setMatrixAt(i, mm); cA.setMatrixAt(i, mm); });
    for (const m of [tI, cA]) { m.castShadow = true; m.receiveShadow = true; root.add(m); }
  }
  // komşu fabrika yapıları + baca
  {
    const shed = (x0, x1, z0, z1, h, rh) => {
      B.add(boxG(x0, x1, 0, h, z0, z1, true), M.brick);
      const s = new THREE.Shape(); s.moveTo(z0 - 0.4, 0); s.lineTo(z1 + 0.4, 0); s.lineTo((z0 + z1) / 2, rh); s.lineTo(z0 - 0.4, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0 + 0.8, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(x1 + 0.4, h, 0); B.add(g, M.zinc);
      for (let x = x0 + 2; x < x1 - 2; x += 4) for (const z of [z0 - 0.02, z1 + 0.02]) B.add(boxG(x, x + 1.6, 1.5, h - 1.2, z - 0.03, z + 0.03, false), M.windowsDark);
    };
    shed(-100, -48, -10, 8, 7, 3); shed(-84, -50, 18, 30, 5.5, 2.2); shed(118, 172, -2, 16, 8, 3.4); shed(126, 160, 22, 33, 6, 2.4);
    B.add(new THREE.CylinderGeometry(1.1, 1.8, 34, 20).translate(-34, 17, -12), M.brick);
    B.add(new THREE.CylinderGeometry(1.3, 1.3, 0.8, 20).translate(-34, 34.2, -12), M.brick);
    // batıda yalılar
    const yali = (x, z, w, d, h, col) => { const m = new MSM({ color: col, roughness: 0.85 }); B.add(boxG(x, x + w, 0, h, z, z + d), m); const r = new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.02, 2.2, 4, 1).rotateY(Math.PI / 4); r.scale(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414); r.translate(x + w / 2, h + 1.1, z + d / 2); B.add(r, M.terracotta); for (let k = 0; k < Math.floor(w / 2.2); k++) for (const y of [1.2, 4.2]) if (y < h - 1) B.add(boxG(x + 0.8 + k * 2.2, x + 1.8 + k * 2.2, y, y + 1.6, z + d + 0.01, z + d + 0.05, false), M.windowsDark); };
    yali(-130, 24, 14, 9, 8, 0xe8dcc6); yali(-108, 26, 10, 8, 7.5, 0xd8b8a0); yali(-90, 24, 16, 10, 9, 0xf0ece2); yali(-150, 26, 12, 8, 7, 0xcfd5cc);
    yali(185, 24, 14, 9, 8, 0xe6d8bf); yali(205, 26, 10, 8, 7.5, 0xf1e8d8); yali(222, 24, 13, 9, 8, 0xd6c2a6);
  }
  // Boğaz suyu
  const waterN = waterNormal(); waterN.repeat.set(900, 900);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new MSM({ color: 0x163a40, roughness: 0.06, metalness: 0.2, normalMap: waterN, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.2 }));
  water.rotation.x = -Math.PI / 2; water.position.set(50, WATER_Y, 2900); water.receiveShadow = true; root.add(water);
  anim.push((t) => { waterN.offset.set(t * 0.004, t * 0.0065); });
  // karşı kıyı (Rumeli yakası)
  {
    const g = new THREE.PlaneGeometry(4000, 500, 200, 30); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i) + 1250; const d = z - 1050; pos.setZ(i, z); pos.setY(i, d < 0 ? -3 : Math.min(120, d * 0.5) * (0.6 + fbm(x / 200, z / 200, 3) * 0.8) - 1); }
    g.computeVertexNormals();
    const shore = new THREE.Mesh(g, new MSM({ color: 0x5d6648, roughness: 1 })); shore.position.x = 50; root.add(shore);
    const hb = new THREE.BoxGeometry(6, 5, 6); const im = new THREE.InstancedMesh(hb, new MSM({ color: 0xe4dccd, roughness: 0.9 }), 500); const mm = new THREE.Matrix4();
    for (let i = 0; i < 500; i++) { const x = -1200 + rnd() * 2500, z = 1055 + rnd() * 70; mm.compose(new V3(x, (z - 1050) * 0.5 * 0.9 + 1, z), _q.setFromEuler(_e.set(0, rnd() * 3, 0)), new V3(1 + rnd(), 1 + rnd() * 1.5, 1 + rnd())); im.setMatrixAt(i, mm); }
    root.add(im);
  }

  /* ---------- 1. ASMA KAT: Zaman Rampası — dönem adaları +4.00 → +7.50 ---------- */
  {
    const deckM = new MSM({ map: oakT, color: 0xe8d6bd, roughness: 0.55 });
    const slab = (x1, z1, x2, z2, e) => {
      B.add(boxG(x1, x2, e - 0.38, e - 0.04, z1, z2), M.plasterW); B.add(boxG(x1, x2, e - 0.04, e, z1, z2), deckM);
      for (const [a, b, c, d] of [[x1, x2, z1 - 0.03, z1 + 0.03], [x1, x2, z2 - 0.03, z2 + 0.03], [x1 - 0.03, x1 + 0.03, z1, z2], [x2 - 0.03, x2 + 0.03, z1, z2]]) B.add(boxG(a, b, e - 0.42, e - 0.02, c, d, false), M.brass);
    };
    const railSeg = (x0, z0, x1, z1, e) => {
      const len = Math.hypot(x1 - x0, z1 - z0); if (len < 0.25) return; const ang = -Math.atan2(z1 - z0, x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      const g = new THREE.BoxGeometry(len, 1.0, 0.02); xf(g, mx, e + 0.52, mz, ang); B.add(g, M.glass);
      const r = new THREE.BoxGeometry(len, 0.05, 0.07); xf(r, mx, e + 1.05, mz, ang); B.add(r, M.brass);
      const l = new THREE.BoxGeometry(len, 0.025, 0.025); xf(l, mx, e + 0.04, mz, ang); B.add(l, M.led);
      const n = Math.max(1, Math.round(len / 1.5)); for (let i = 0; i <= n; i++) { const t = i / n; B.add(new THREE.BoxGeometry(0.045, 1.05, 0.045).translate(x0 + (x1 - x0) * t, e + 0.52, z0 + (z1 - z0) * t), M.brass); }
    };
    const gaps = [];
    for (const [xa, zc, , xb, , w] of MEZZ.ramps) for (const x of [xa, xb]) gaps.push({ x, z0: zc - w / 2 - 0.05, z1: zc + w / 2 + 0.05 });
    gaps.push({ x: MEZZ.stair.xa, z0: 0.3, z1: 2.05 }, { x: MEZZ.stair.xb, z0: 0.3, z1: 2.05 });
    const railEdge = (x1, z1, x2, z2, e) => {
      if (z1 === z2) { railSeg(x1, z1, x2, z2, e); return; }
      const cuts = gaps.filter(g => Math.abs(g.x - x1) < 0.2 && g.z1 > z1 && g.z0 < z2).sort((a, b) => a.z0 - b.z0); let z = z1;
      for (const g of cuts) { railSeg(x1, z, x1, Math.max(z, g.z0), e); z = g.z1; } railSeg(x1, z, x1, z2, e);
    };
    const hang = (x, z, e) => B.add(new THREE.CylinderGeometry(0.022, 0.022, H - 0.45 - (e - 0.38), 6).translate(x, (H - 0.45 + e - 0.38) / 2, z), M.steel);
    const col = (x, z, e) => B.add(new THREE.CylinderGeometry(0.1, 0.1, e - 0.38, 14).translate(x, (e - 0.38) / 2, z), M.brass);
    // dönem adaları
    for (const p of MEZZ.islands) {
      slab(p.x1, p.z1, p.x2, p.z2, p.e);
      if (p.z1 > 0.5) railEdge(p.x1, p.z1, p.x2, p.z1, p.e); if (p.z2 < 17.5) railEdge(p.x1, p.z2, p.x2, p.z2, p.e);
      railEdge(p.x1, p.z1, p.x1, p.z2, p.e); railEdge(p.x2, p.z1, p.x2, p.z2, p.e);
      for (let x = Math.ceil(p.x1 / BAY) * BAY; x < p.x2; x += BAY) { if (p.z1 > 0.5) hang(x, p.z1 + 0.15, p.e); if (p.z2 < 17.5) hang(x, p.z2 - 0.15, p.e); }
      for (const x of [p.x1 + 0.3, p.x2 - 0.3]) col(x, p.z1 < 0.5 ? 0.6 : 17.4, p.e);
      // dönem levhası
      const tex = textPanel(1024, 560, (g, W, Hh) => { g.fillStyle = '#efe7da'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#6b2329'; g.fillRect(0, 0, 18, Hh); g.fillStyle = '#6b2329'; g.font = '600 56px "Cormorant Garamond"'; g.fillText('+' + p.e.toFixed(2).replace('.', ','), 60, 90); g.fillStyle = '#2a1d18'; g.font = '600 96px "Cormorant Garamond"'; const words = p.name.split(' '); g.fillText(words.slice(0, 2).join(' '), 60, 230); if (words.length > 2) g.fillText(words.slice(2).join(' '), 60, 330); g.font = 'italic 500 44px "Cormorant Garamond"'; g.fillStyle = '#57463c'; g.fillText(p.yrs, 62, words.length > 2 ? 410 : 320); g.font = '600 26px Manrope'; g.fillStyle = '#b08d57'; g.fillText(p.m2 + ' m²  ·  1. ASMA KAT', 62, 500); });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.82), new MSM({ map: tex, roughness: 0.7 }));
      const sx = p.z2 > 17 ? p.x1 + 1.3 : p.x2 - 1.3, sz = p.z2 > 17 ? p.z2 - 0.35 : p.z1 + 0.35;
      sign.position.set(sx, p.e + 1.45, sz); sign.rotation.y = p.z2 > 17 ? Math.PI : 0; root.add(sign);
      B.add(boxG(sx - 0.8, sx + 0.8, p.e, p.e + 1.0, sz - 0.05, sz + 0.05, false), M.walnut);
    }
    // dinlenme alanı (+4.00) ve ıslak hacimler
    for (const [a, b, c, d] of MEZZ.din) slab(a, b, c, d, 4.0);
    for (const [x0, z0, x1, z1] of [[3.98, 9.22, 5.0, 9.22], [9.55, 9.22, 12.5, 9.22], [19.56, 9.22, 21.41, 9.22], [0.31, 13.83, 3.98, 13.83], [12.5, 13.83, 17.41, 13.83]]) railSeg(x0, z0, x1, z1, 4.0);
    railEdge(3.98, 9.22, 3.98, 13.83, 4.0); railSeg(12.5, 12.45, 12.5, 13.83, 4.0); railSeg(17.41, 13.83, 17.41, 17.71, 4.0); railEdge(19.56, 9.22, 19.56, 17.71, 4.0); railEdge(21.41, 0.31, 21.41, 9.22, 4.0);
    for (const [x, z] of [[3.85, 13.7], [12.65, 13.7], [17.55, 17.55], [21.28, 9.1]]) col(x, z, 4.0);
    B.add(boxG(13.3, 19.56, 4.0, 7.0, 0.31, 5.6), M.plaster);
    for (const x of [14.3, 16.1, 17.9]) B.add(boxG(x, x + 1.0, 4.0, 6.3, 5.6, 5.63, false), M.walnut);
    for (const [x, z] of [[3.7, 1.7], [8.6, 1.7]]) {
      const sh = new THREE.Shape(); sh.absarc(0, 0, 1.25, 0.15, Math.PI - 0.15, false); sh.absarc(0, 0, 0.75, Math.PI - 0.15, 0.15, true);
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 28 }); g.rotateX(-Math.PI / 2); g.translate(x, 4.0, z - 0.2); B.add(g, M.velvet);
      B.add(new THREE.CylinderGeometry(0.4, 0.36, 0.42, 28).translate(x, 4.21, z + 1.0), M.marble);
    }
    // ZAMAN ÇERÇEVESİ | 335 × 165 × 250 cm
    { const fx = 10.7, fz = 7.3, y0 = 4.0, w = 3.35, d = 1.65, h = 2.5;
      for (const sgn of [-1, 1]) B.add(new RoundedBoxGeometry(0.16, h, d, 2, 0.03).translate(fx + sgn * (w / 2 - 0.08), y0 + h / 2, fz), M.brass);
      B.add(new RoundedBoxGeometry(w, 0.16, d, 2, 0.03).translate(fx, y0 + h - 0.08, fz), M.brass);
      B.add(boxG(fx - w / 2, fx + w / 2, y0, y0 + 0.06, fz - d / 2, fz + d / 2, false), M.marble);
      B.add(boxG(fx - w / 2 + 0.2, fx + w / 2 - 0.2, y0 + h - 0.2, y0 + h - 0.17, fz - 0.02, fz + 0.02, false), M.led); }
    // cephe rampaları
    for (const [xa, zc, ea, xb, eb, w] of MEZZ.ramps) {
      const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), y0 = xa < xb ? ea : eb, y1 = xa < xb ? eb : ea;
      const sh = (g, off = 0) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getX(i) - x0) / (x1 - x0); p.setY(i, p.getY(i) + y0 + (y1 - y0) * t + off); } p.needsUpdate = true; g.computeVertexNormals(); return g; };
      B.add(worldUV(sh(new THREE.BoxGeometry(x1 - x0, 0.3, w).translate((x0 + x1) / 2, -0.17, zc))), M.plasterW);
      B.add(worldUV(sh(new THREE.BoxGeometry(x1 - x0, 0.03, w).translate((x0 + x1) / 2, -0.01, zc))), deckM);
      const zi = zc < 9 ? zc + w / 2 : zc - w / 2;
      B.add(sh(new THREE.BoxGeometry(x1 - x0, 1.0, 0.02).translate((x0 + x1) / 2, 0.52, zi)), M.glass);
      B.add(sh(new THREE.BoxGeometry(x1 - x0, 0.05, 0.07).translate((x0 + x1) / 2, 1.05, zi)), M.brass);
      B.add(sh(new THREE.BoxGeometry(x1 - x0, 0.025, 0.025).translate((x0 + x1) / 2, 0.04, zi)), M.led);
      B.add(sh(new THREE.BoxGeometry(x1 - x0, 0.36, 0.05).translate((x0 + x1) / 2, -0.2, zi)), M.brass);
      for (let i = 0; i <= 6; i++) { const t = i / 6, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; B.add(new THREE.BoxGeometry(0.045, 1.05, 0.045).translate(x, y + 0.52, zi), M.brass); }
      for (const t of [1 / 3, 2 / 3]) { const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; hang(x, zi + (zc < 9 ? -0.1 : 0.1), y + 0.04); }
    }
    // Günümüz (+7.50) → dinlenme (+4.00) merdiveni, kuzey duvarı boyunca
    { const S = MEZZ.stair, n = 20, run = (S.xa - S.xb) / n, rise = (S.ea - S.eb) / n;
      for (let i = 0; i < n; i++) { const x1 = S.xa - i * run, y = S.ea - (i + 1) * rise; B.add(boxG(x1 - run - 0.01, x1, y - 0.06 + rise, y + rise, S.z - S.w / 2, S.z + S.w / 2), M.trav); }
      const len = Math.hypot(S.xa - S.xb, S.ea - S.eb), a = Math.atan2(S.ea - S.eb, S.xa - S.xb), zi = S.z + S.w / 2;
      for (const [hgt, yo, mat, t] of [[0.3, -0.15, M.steel, 0.06], [0.95, 0.55, M.glass, 0.02], [0.05, 1.05, M.brass, 0.06]]) { const g = new THREE.BoxGeometry(len, hgt, t); xf(g, (S.xa + S.xb) / 2, (S.ea + S.eb) / 2 + yo, zi, 0, 1, 1, 1, 0, a); B.add(g, mat); }
    }
    // ---- dönem sergileri (SKP grup adlarından) ----
    const isl = Object.fromEntries(MEZZ.islands.map(p => [p.id, p]));
    const C = (p) => [(p.x1 + p.x2) / 2, (p.z1 + p.z2) / 2];
    const vit = (x, z, k, e) => vitrineFn(x, z, k, e);
    const arcPanel = (x, z, r, a0, a1, e, mat = M.bordo) => { const ts = Math.PI / 2 - a1, tl = a1 - a0; B.add(new THREE.CylinderGeometry(r, r, 2.0, 20, 1, true, ts, tl).translate(x, e + 1.0, z), mat); B.add(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.05, 20, 1, true, ts, tl).translate(x, e + 2.02, z), M.brass); };
    const plinth = (x, z, w, d, h, e, mat = M.walnut) => B.add(new RoundedBoxGeometry(w, h, d, 2, 0.04).translate(x, e + h / 2, z), mat);
    const porphyry = new MSM({ color: 0x6e2a33, roughness: 0.3 }), lead = new MSM({ color: 0x8c9196, roughness: 0.5, metalness: 0.4 }), sea = new MSM({ color: 0x2b5964, roughness: 0.15 }), red = new MSM({ color: 0xa3262b, roughness: 0.45 }), sand = new MSM({ color: 0xd8bf91, roughness: 0.95 }), blue = new MSM({ color: 0x000000, emissive: 0x2f7fd6, emissiveIntensity: 1.6 });
    // Tarih Öncesi: altıgen mağara dioraması (Yarımburgaz), Fikirtepe kulübeleri, kavisli vitrin dizileri
    { const p = isl.tarih, [x, z] = C(p), e = p.e;
      B.add(new THREE.CylinderGeometry(2.0, 2.05, 0.55, 6).translate(x, e + 0.275, z), M.walnut);
      B.add(new THREE.CylinderGeometry(1.88, 1.88, 0.04, 6).translate(x, e + 0.57, z), M.earth);
      for (let i = 0; i < 60; i++) { const a = rnd() * Math.PI * 1.3 + Math.PI * 0.85, r = 0.9 + rnd() * 0.8; const g = new THREE.DodecahedronGeometry(0.1 + rnd() * 0.18, 1); xf(g, x + Math.cos(a) * r, e + 0.6 + rnd() * 0.9, z + Math.sin(a) * r * 0.8, rnd() * 3, 1, 1.2, 1); B.add(g, M.limestone); }
      for (const [dx, dz] of [[0.5, 0.6], [-0.2, 0.9], [0.9, -0.1]]) { B.add(new THREE.CylinderGeometry(0.16, 0.18, 0.2, 10).translate(x + dx, e + 0.68, z + dz), M.terracotta); B.add(new THREE.ConeGeometry(0.22, 0.28, 10).translate(x + dx, e + 0.92, z + dz), M.linen); }
      for (const [ax, dir] of [[p.x1 + 1.7, 1], [p.x2 - 1.7, -1]]) for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + dir * (-Math.PI / 2 + i * Math.PI / 4) + (dir < 0 ? Math.PI : 0); vit(ax - dir * Math.cos(a - Math.PI / 2) * 0 + Math.cos(a) * 1.3, z + Math.sin(a) * 1.5, i % 4, e); }
      for (let i = 0; i < 8; i++) vit(30.6 + i * 0.85, 10.35, (i + 1) % 4, e);
      hotspots.push({ ch: 3, pos: new V3(x, e + 2.0, z), t: 'Mağara Dioraması', d: 'Altıgen kaide · Yarımburgaz · Fikirtepe kulübeleri' }); }
    // Byzantion: kent haritası (oval), amfora ve sikke sergileri, kavisli paneller
    { const p = isl.byz, [x, z] = C(p), e = p.e;
      const ov = new THREE.CylinderGeometry(1, 1, 0.85, 48); ov.scale(2.3, 1, 1.15); B.add(ov.translate(x, e + 0.425, z), M.walnut);
      const sw = new THREE.CylinderGeometry(1, 1, 0.03, 48); sw.scale(2.15, 1, 1.05); B.add(sw.translate(x, e + 0.86, z), sea);
      const land = new THREE.Shape(); land.moveTo(-1.6, 0.9); land.bezierCurveTo(-0.6, 0.2, 0.2, 0.55, 0.6, -0.1); land.bezierCurveTo(0.9, -0.5, 1.4, -0.3, 1.8, -0.8); land.lineTo(1.8, 1.0); land.lineTo(-1.6, 1.0);
      const lg = new THREE.ExtrudeGeometry(land, { depth: 0.06, bevelEnabled: false }); lg.rotateX(Math.PI / 2); lg.translate(x, e + 0.93, z - 0.05); B.add(lg, sand);
      for (let i = 0; i < 5; i++) { const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(new THREE.Vector2(0.02 + Math.sin(Math.min(1, t * 1.2) * Math.PI) * 0.17 * (t < 0.85 ? 1 : 0.4) + (t > 0.9 ? 0.04 : 0), t * 0.85)); } B.add(new THREE.LatheGeometry(pts, 16).translate(p.x1 + 1.2 + i * 0.42, e + 0.35, p.z2 - 0.9), M.terracotta); }
      plinth(p.x1 + 2.0, p.z2 - 0.9, 2.6, 0.7, 0.35, e, M.trav);
      B.add(new THREE.CylinderGeometry(0.45, 0.45, 1.0, 24).translate(p.x2 - 1.4, e + 0.5, p.z2 - 1.2), M.walnut); B.add(new THREE.CylinderGeometry(0.42, 0.42, 0.4, 24, 1, true).translate(p.x2 - 1.4, e + 1.2, p.z2 - 1.2), M.glassVit);
      for (let i = 0; i < 9; i++) B.add(new THREE.CylinderGeometry(0.04, 0.04, 0.01, 12).translate(p.x2 - 1.4 + (rnd() - 0.5) * 0.5, e + 1.01, p.z2 - 1.2 + (rnd() - 0.5) * 0.5), M.brass);
      arcPanel(x, z, 3.6, Math.PI - 0.45, Math.PI + 0.45, e); arcPanel(x, z, 3.6, -0.45, 0.45, e);
      hotspots.push({ ch: 3, pos: new V3(x, e + 1.4, z), t: 'Byzantion Kent Haritası', d: 'Liman kenti · amfora ve sikke sergileri' }); }
    // Konstantinopolis: hipodrom ve spina, sekiz sıra taş tribün, Konstantin sütunu, kademeli kaideler
    { const p = isl.konst, [x, z] = C(p), e = p.e;
      const stadium = (L, R) => { const s2 = new THREE.Shape(); s2.moveTo(-L / 2, -R); s2.lineTo(L / 2, -R); s2.absarc(L / 2, 0, R, -Math.PI / 2, Math.PI / 2, false); s2.lineTo(-L / 2, R); s2.lineTo(-L / 2, -R); return s2; };
      plinth(x, z, 6.6, 2.6, 0.7, e, M.walnut);
      for (let k = 0; k < 8; k++) { const sh2 = stadium(4.6, 1.05 - k * 0.075); const hp = stadium(4.6, 1.05 - (k + 1) * 0.075); sh2.holes.push(new THREE.Path(hp.getPoints(40).reverse())); const g = new THREE.ExtrudeGeometry(sh2, { depth: 0.035 * (8 - k), bevelEnabled: false, curveSegments: 20 }); g.rotateX(-Math.PI / 2); g.translate(x, e + 0.7, z); B.add(g, M.limestone); }
      const ar = new THREE.ExtrudeGeometry(stadium(4.6, 0.42), { depth: 0.02, bevelEnabled: false, curveSegments: 20 }); ar.rotateX(-Math.PI / 2); ar.translate(x, e + 0.71, z); B.add(ar, sand);
      B.add(boxG(x - 1.9, x + 1.9, e + 0.72, e + 0.78, z - 0.04, z + 0.04, false), M.limestone);
      for (const dx of [-1.2, 1.2]) { const ob = new THREE.CylinderGeometry(0.015, 0.035, 0.42, 4); B.add(ob.translate(x + dx, e + 0.99, z), dx < 0 ? porphyry : M.limestone); }
      for (let i = 0; i < 4; i++) B.add(new THREE.CylinderGeometry(0.11 - i * 0.008, 0.12 - i * 0.008, 0.5, 16).translate(p.x1 + 1.6, e + 0.25 + i * 0.5, p.z1 + 1.4), porphyry);
      for (let i = 0; i < 4; i++) B.add(new THREE.TorusGeometry(0.12, 0.018, 6, 20).rotateX(Math.PI / 2).translate(p.x1 + 1.6, e + 0.5 + i * 0.5, p.z1 + 1.4), M.brass);
      for (const [px, pz] of [[p.x1 + 0.9, p.z2 - 0.9], [p.x2 - 0.9, p.z2 - 0.9], [p.x2 - 0.9, p.z1 + 0.9], [p.x1 + 3.3, p.z2 - 0.9]]) { for (let k = 0; k < 3; k++) B.add(new THREE.CylinderGeometry(0.515 - k * 0.12, 0.515 - k * 0.12, 0.3, 28).translate(px, e + 0.15 + k * 0.3, pz), k % 2 ? M.trav : M.walnut); B.add(new THREE.SphereGeometry(0.14, 14, 10).translate(px, e + 1.05, pz), porphyry); }
      for (const dz of [-1.9, 1.9]) { plinth(x, z + dz * (dz < 0 ? 1.05 : 1.15), 3.6, 0.5, 0.9, e); B.add(boxG(x - 1.75, x + 1.75, e + 0.9, e + 1.4, z + dz * 1.1 - 0.22, z + dz * 1.1 + 0.22, false), M.glassVit); }
      arcPanel(x, z, 3.9, Math.PI - 0.5, Math.PI + 0.5, e, M.walnut); arcPanel(x, z, 3.9, -0.5, 0.5, e, M.walnut);
      hotspots.push({ ch: 3, pos: new V3(x, e + 1.5, z), t: 'Hipodrom ve Spina', d: 'Sekiz sıra taş tribün · dikilitaşlar' });
      hotspots.push({ ch: 3, pos: new V3(p.x1 + 1.6, e + 2.4, p.z1 + 1.4), t: 'Konstantin Sütunu', d: 'Porfir tamburlar, bronz kuşaklar' }); }
    // Bizans İstanbulu: Ayasofya maketi, kara surları maketi
    { const p = isl.bizans, [x] = C(p), e = p.e, z = 8.6;
      plinth(x, z, 3.4, 3.4, 0.8, e, M.walnut);
      B.add(boxG(x - 1.3, x + 1.3, e + 0.8, e + 1.3, z - 1.1, z + 1.1, false), M.limestone);
      B.add(new THREE.CylinderGeometry(0.62, 0.68, 0.25, 32).translate(x, e + 1.42, z), M.limestone);
      B.add(new THREE.SphereGeometry(0.62, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, e + 1.55, z), lead);
      for (const dz of [-0.75, 0.75]) B.add(new THREE.SphereGeometry(0.5, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.7, 1).translate(x, e + 1.3, z + dz), lead);
      for (const [dx, dz] of [[-1.15, -0.95], [1.15, -0.95], [-1.15, 0.95], [1.15, 0.95]]) B.add(boxG(x + dx - 0.18, x + dx + 0.18, e + 0.8, e + 1.6, z + dz - 0.18, z + dz + 0.18, false), M.limestone);
      plinth(x, 14.6, 1.0, 4.2, 0.8, e, M.trav);
      for (let i = 0; i < 9; i++) { const zz = 12.7 + i * 0.47; B.add(boxG(x - 0.12, x + 0.12, e + 0.8, e + 1.02, zz - 0.2, zz + 0.2, false), M.brick); B.add(boxG(x - 0.18, x + 0.18, e + 0.8, e + 1.16, zz - 0.08, zz + 0.08, false), M.brick); }
      for (let i = 0; i < 4; i++) vit(p.x2 - 0.6, 3.0 + i * 1.3, i % 4, e);
      arcPanel(x + 2.5, z, 3.2, Math.PI - 0.6, Math.PI + 0.6, e, M.bordo);
      hotspots.push({ ch: 3, pos: new V3(x, e + 2.4, z), t: 'Ayasofya Maketi', d: 'Bizans İstanbulu · kurşun kubbe, payandalar' });
      hotspots.push({ ch: 3, pos: new V3(x, e + 1.5, 14.6), t: 'Bizans Surları Maketi', d: 'Bizans tuğlası · burçlar' }); }
    // Osmanlı İstanbulu: Topkapı maketi, İznik çinileri, kaftanlar, çeşme, silahlar, ferman
    { const p = isl.osm, [x, z] = C(p), e = p.e;
      plinth(x, z + 0.4, 3.6, 2.6, 0.75, e, M.walnut);
      B.add(boxG(x - 1.7, x + 1.7, e + 0.75, e + 0.79, z - 0.8, z + 1.6, false), new MSM({ color: 0x5f6e44, roughness: 0.9 }));
      for (const [bx, bz, w, d] of [[-1.2, -0.4, 0.9, 0.12], [-0.2, -0.4, 1.0, 0.12], [0.9, 0.2, 0.12, 1.2], [-1.3, 0.6, 0.12, 1.2], [0.0, 1.3, 2.4, 0.12], [-0.5, 0.5, 0.5, 0.4], [0.5, 0.7, 0.4, 0.35]]) B.add(boxG(x + bx - w / 2, x + bx + w / 2, e + 0.79, e + 0.92, z + bz - d / 2, z + bz + d / 2, false), M.resin);
      for (const [dx, dz] of [[-0.5, 0.5], [0.5, 0.7], [-1.0, -0.4]]) B.add(new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(x + dx, e + 0.92, z + dz), lead);
      B.add(boxG(p.x1 + 0.6, p.x1 + 5.0, e + 0.2, e + 2.4, p.z1 + 0.05, p.z1 + 0.15, false), M.tiles);
      for (let i = 0; i < 3; i++) { const fx = p.x2 - 3.2 + i * 0.85; B.add(new THREE.CylinderGeometry(0.22, 0.32, 1.45, 14).translate(fx, e + 0.9, p.z2 - 1.0), i % 2 ? M.damask : M.velvet); B.add(new THREE.SphereGeometry(0.1, 12, 8).translate(fx, e + 1.72, p.z2 - 1.0), M.walnut); plinth(fx, p.z2 - 1.0, 0.7, 0.7, 0.12, e, M.trav); }
      B.add(boxG(p.x2 - 0.9, p.x2 - 0.2, e, e + 1.6, p.z1 + 2.8, p.z1 + 3.8), M.marble); B.add(boxG(p.x2 - 0.92, p.x2 - 0.88, e + 0.55, e + 1.25, p.z1 + 3.05, p.z1 + 3.55, false), M.dark); B.add(boxG(p.x2 - 1.3, p.x2 - 0.9, e, e + 0.35, p.z1 + 2.8, p.z1 + 3.8), M.marble);
      plinth(p.x1 + 1.5, p.z2 - 1.0, 2.2, 0.6, 0.9, e); B.add(boxG(p.x1 + 0.45, p.x1 + 2.55, e + 0.9, e + 1.35, p.z2 - 1.25, p.z2 - 0.75, false), M.glassVit);
      for (let i = 0; i < 3; i++) B.add(boxG(p.x1 + 0.7 + i * 0.6, p.x1 + 1.1 + i * 0.6, e + 0.92, e + 0.95, p.z2 - 1.1, p.z2 - 0.9, false), M.steel);
      hotspots.push({ ch: 3, pos: new V3(x, e + 1.5, z + 0.4), t: 'Topkapı Sarayı Maketi', d: 'Avlular, kurşun kubbeler' });
      hotspots.push({ ch: 3, pos: new V3(p.x1 + 2.8, e + 2.0, p.z1 + 0.2), t: 'İznik Çinileri', d: 'Turkuaz sırlı seramik duvar' }); }
    // Cumhuriyet Dönemi: tramvay ve meydan, Şehir Hatları vapuru, Boğaziçi Köprüsü maketi, gazeteler, Yeşilçam
    { const p = isl.cum, [x, z] = C(p), e = p.e;
      plinth(p.x1 + 2.6, z + 1.2, 4.0, 1.6, 0.6, e, M.trav);
      B.add(boxG(p.x1 + 0.8, p.x1 + 4.4, e + 0.6, e + 0.62, z + 1.0, z + 1.04, false), M.steel); B.add(boxG(p.x1 + 0.8, p.x1 + 4.4, e + 0.6, e + 0.62, z + 1.36, z + 1.4, false), M.steel);
      B.add(new RoundedBoxGeometry(2.0, 0.55, 0.5, 2, 0.06).translate(p.x1 + 2.6, e + 0.95, z + 1.2), red);
      B.add(boxG(p.x1 + 1.7, p.x1 + 3.5, e + 1.0, e + 1.14, z + 0.94, z + 1.46, false), M.windowsDark);
      B.add(boxG(p.x1 + 2.55, p.x1 + 2.65, e + 1.22, e + 1.6, z + 1.18, z + 1.22, false), M.steel);
      plinth(p.x2 - 2.6, z + 1.0, 3.2, 1.6, 0.7, e, M.walnut);
      B.add(boxG(p.x2 - 4.15, p.x2 - 1.05, e + 0.7, e + 0.73, z + 0.25, z + 1.75, false), sea);
      { const hs = new THREE.Shape(); hs.moveTo(-1.0, -0.22); hs.lineTo(0.8, -0.22); hs.quadraticCurveTo(1.2, 0, 0.8, 0.22); hs.lineTo(-1.0, 0.22); hs.lineTo(-1.0, -0.22); const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.25, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); hg.translate(p.x2 - 2.6, e + 0.73, z + 1.0); B.add(hg, M.hull);
        B.add(boxG(p.x2 - 3.2, p.x2 - 2.2, e + 0.98, e + 1.2, z + 0.85, z + 1.15, false), M.hull); B.add(new THREE.CylinderGeometry(0.06, 0.07, 0.3, 12).translate(p.x2 - 2.7, e + 1.35, z + 1.0), new MSM({ color: 0xe7b334, roughness: 0.5 })); }
      { const bx = x, bz = p.z1 + 3.4; plinth(bx, bz, 4.6, 0.8, 0.7, e, M.trav); B.add(boxG(bx - 2.1, bx + 2.1, e + 1.05, e + 1.09, bz - 0.06, bz + 0.06, false), M.resin);
        for (const dx of [-1.2, 1.2]) B.add(boxG(bx + dx - 0.04, bx + dx + 0.04, e + 0.7, e + 1.6, bz - 0.08, bz + 0.08, false), M.resin);
        for (const dz of [-0.05, 0.05]) { const pts = []; for (let k = 0; k <= 16; k++) { const xx = -2.1 + k * 4.2 / 16, tt = Math.abs(xx) / 1.2; pts.push(new V3(bx + xx, e + 1.09 + (Math.abs(xx) <= 1.2 ? 0.5 * (tt * tt) : 0.5 - (Math.abs(xx) - 1.2) * 0.55), bz + dz)); } B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.008, 4), M.resin); } }
      for (let i = 0; i < 3; i++) { const t = ['CUMHURİYET', 'ULUS', 'AKŞAM'][i]; const tex = textPanel(512, 700, (g, W, Hh) => { g.fillStyle = '#ece4d2'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#1d1a18'; g.font = '700 70px "Cormorant Garamond"'; g.textAlign = 'center'; g.fillText(t, W / 2, 95); g.fillRect(30, 120, W - 60, 4); for (let k = 0; k < 18; k++) g.fillRect(30 + (k % 2) * 230, 150 + Math.floor(k / 2) * 55, 200, 8); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), new MSM({ map: tex, roughness: 0.9 })); m.position.set(p.x2 - 0.06, e + 1.6, p.z1 + 2.9 + i * 1.0); m.rotation.y = -Math.PI / 2; root.add(m); }
      B.add(boxG(p.x1 + 0.2, p.x1 + 1.6, e, e + 2.3, p.z2 - 1.6, p.z2 - 0.2), M.dark); B.add(boxG(p.x1 + 1.59, p.x1 + 1.61, e + 0.6, e + 1.8, p.z2 - 1.4, p.z2 - 0.4, false), M.ledCool);
      hotspots.push({ ch: 3, pos: new V3(p.x1 + 2.6, e + 1.6, z + 1.2), t: 'Tramvay ve Cumhuriyet Meydanı', d: 'Kırmızı nostaljik tramvay' });
      hotspots.push({ ch: 3, pos: new V3(x, e + 2.0, p.z1 + 3.4), t: 'Boğaziçi Köprüsü Maketi', d: 'Şehir Hatları vapuru · gazeteler · Yeşilçam' }); }
    // Günümüz İstanbulu: "İstanbul 2050" kent maketi, D-form mavi ekran (gezi durakları), sesler
    { const p = isl.gun, [x, z] = C(p), e = p.e;
      const ov = new THREE.CylinderGeometry(1, 1, 0.8, 48); ov.scale(2.6, 1, 1.4); B.add(ov.translate(x, e + 0.4, z + 0.6), M.walnut);
      const pts = []; for (let i = 0; i < 260; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()); const px = Math.cos(a) * r * 2.4, pz = Math.sin(a) * r * 1.25; if (Math.abs(pz + px * 0.25) < 0.12) continue; pts.push([px, pz, 0.05 + rnd() * rnd() * 0.5]); }
      const bg = new THREE.BoxGeometry(0.1, 1, 0.1); const im = new THREE.InstancedMesh(bg, M.resin, pts.length); const mm = new THREE.Matrix4();
      pts.forEach(([px, pz, h], i) => { mm.compose(new V3(x + px, e + 0.8 + h / 2, z + 0.6 + pz), new THREE.Quaternion(), new V3(1, h, 1)); im.setMatrixAt(i, mm); }); im.castShadow = true; root.add(im);
      { const s2 = new THREE.Shape(); s2.moveTo(-2.4, 0); s2.lineTo(2.4, 0); s2.lineTo(2.4, 0.08); s2.lineTo(-2.4, 0.08); }
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 1.6, 40, 1, true, Math.PI - 0.6, 1.2), new MSM({ color: 0x000000, emissive: 0x1d5fae, emissiveIntensity: 1.2, side: THREE.DoubleSide }));
      scr.position.set(x, e + 1.6, p.z1 + 0.6 + 6.5); root.add(scr);
      for (const dx of [-3.4, 3.4]) { const sh = new THREE.Shape(); sh.absarc(0, 0, 1.0, 0.3, Math.PI - 0.3, false); sh.absarc(0, 0, 0.6, Math.PI - 0.3, 0.3, true); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 20 }); g.rotateX(-Math.PI / 2); g.translate(x + dx, e, z + 2.6); B.add(g, M.leather); }
      for (const dx of [-1.5, 0, 1.5]) { B.add(new THREE.SphereGeometry(0.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI).translate(x + dx, e + 2.6, z - 2.2), M.brass); B.add(new THREE.CylinderGeometry(0.006, 0.006, H - 0.45 - e - 2.6, 4).translate(x + dx, (H - 0.45 + e + 2.6) / 2, z - 2.2), M.steel); }
      hotspots.push({ ch: 3, pos: new V3(x, e + 1.5, z + 0.6), t: 'İstanbul 2050', d: 'Metropol kent maketi · rotanın zirvesi (+7.50)' });
      hotspots.push({ ch: 3, pos: new V3(x, e + 2.6, z - 2.2), t: 'Sesler', d: 'Asılı ses kubbeleri' }); }
    hotspots.push({ ch: 3, pos: new V3(10.7, 6.8, 7.3), t: 'Zaman Çerçevesi', d: '335 × 165 × 250 cm · dinlenme alanı (+4.00)' });
    hotspots.push({ ch: 3, pos: new V3(44, 6.0, 16.0), t: 'Cephe Rampaları', d: '%6 eğim · cam korkuluk · her ada bir öncekinden 0,50 m yüksek' });
  }

  /* ---------- pencerelerden giren ışık huzmeleri ---------- */
  let beamRef = null;
  {
    const beamMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { color: { value: new THREE.Color(0xffb46e) }, op: { value: 0.07 }, time: { value: 0 } },
      vertexShader: 'attribute float prog; varying float vP; varying vec3 vW; void main(){ vP = prog; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform vec3 color; uniform float op; uniform float time; varying float vP; varying vec3 vW; void main(){ float dust = 0.7 + 0.3 * sin(vW.x * 1.7 + vW.y * 2.3 + time * 0.35) * sin(vW.z * 1.1 - time * 0.25); float a = op * pow(1.0 - vP, 1.5) * smoothstep(0.0, 0.06, vP) * dust; gl_FragColor = vec4(color, a); }',
    });
    const beamGeo = (dirV) => {
    const d = dirV.clone().negate(); const L = Math.min(40, 18.5 / Math.max(0.2, Math.abs(d.z)));
    const pos = [], prog = [];
    for (let i = 0; i < 16; i++) {
      if (openCafe.includes(i) || openAtolye.includes(i)) continue;
      const cxw = (i + 0.5) * BAY, r = 1.8, sill = 1.3, spring = 8.6, pts = [];
      const wz = d.z < 0 ? 18.3 : -0.3; pts.push(new V3(cxw - r, sill, wz)); pts.push(new V3(cxw + r, sill, wz));
      for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI; pts.push(new V3(cxw + Math.cos(a) * r, spring + Math.sin(a) * r, d.z < 0 ? 18.3 : -0.3)); }
      pts.push(new V3(cxw - r, sill, wz));
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        const qa = a.clone().addScaledVector(d, L), qb = b.clone().addScaledVector(d, L); qa.y = Math.max(0.02, qa.y); qb.y = Math.max(0.02, qb.y);
        for (const [v, pr] of [[a, 0], [b, 0], [qb, 1], [a, 0], [qb, 1], [qa, 1]]) { pos.push(v.x, v.y, v.z); prog.push(pr); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('prog', new THREE.Float32BufferAttribute(prog, 1));
    return g; };
    const beams = new THREE.Mesh(beamGeo(SUN_DIR), beamMat); beamRef = { mesh: beams, mat: beamMat, geo: beamGeo }; beams.renderOrder = 5; beams.frustumCulled = false; root.add(beams);
    anim.push((t) => { beamMat.uniforms.time.value = t; });
  }

  /* ---------- ölçek figürleri ---------- */
  {
    const ghost = new MSM({ color: 0xebe5da, roughness: 0.92 });
    const parts = [
      new THREE.CapsuleGeometry(0.075, 0.72, 4, 8).translate(-0.09, 0.44, 0), new THREE.CapsuleGeometry(0.075, 0.72, 4, 8).translate(0.09, 0.44, 0),
      new THREE.CapsuleGeometry(0.17, 0.42, 4, 12).translate(0, 1.13, 0),
      new THREE.CapsuleGeometry(0.05, 0.55, 4, 6).translate(-0.24, 1.1, 0), new THREE.CapsuleGeometry(0.05, 0.55, 4, 6).translate(0.24, 1.1, 0),
      new THREE.SphereGeometry(0.105, 14, 10).translate(0, 1.6, 0.0),
    ];
    const fig = mergeGeometries(parts.map(norm)); fig.scale(1, 1, 0.75);
    const wy = (z) => 0.08 + 0.3 * (1 - (z - 3.55) / 8.95);
    const pl = (r, a) => [cx + r * Math.cos(a), cz + r * Math.sin(a)];
    const sm = (PLAT.a0 + PLAT.a1) / 2;
    const people = [
      [4.0, 16.95, 0, 1.0], [3.1, 14.9, 0, 0.96], [2.0, 3.6, 0, 1.02], [6.4, 2.0, 0, 0.94],
      [23.0, 6.2, 0, 1.0], [23.1, 9.3, 0, 0.92], [35.4, 5.2, 0, 1.04], [26.4, 4.4, 0, 0.98], [33.3, 9.6, 0, 1.0], [27.3, 3.66, 0.45, 0.95],
      [44.5, 17.3, 0, 1.0], [46.0, 17.2, 0, 0.93], [60.2, 17.3, 0, 1.02], [44.75, 7.6, wy(7.6), 0.97], [44.75, 9.4, wy(9.4), 1.03],
      [65.6, 23.0, 0, 1.0], [67.0, 28.6, 0, 0.95], [84.0, 32.4, 0, 1.03], [83.7, 28.0, 0, 0.97],
      [36.6, 20.3, 0, 1.0], [37.4, 20.5, 0, 0.94], [36.6, 22.9, 0, 0.98],
      [20.2, 48.6, 0, 1.0], [29.8, 48.4, 0, 0.96], [21.0, 48.9, 0, 0.9],
      [44, 16.6, 4.75, 1.0], [32.5, 12.4, 4.5, 0.95], [55.6, 11.6, 5.0, 1.02], [70, 11.0, 5.5, 0.97], [93.2, 4.8, 6.0, 1.0], [74.2, 7.6, 6.5, 0.92], [57.2, 5.6, 7.0, 1.0], [30.5, 7.4, 7.5, 1.0], [36.2, 7.6, 7.5, 0.94], [6.2, 3.4, 4.0, 1.0], [14.2, 7.5, 4.0, 0.96],
      [-6.0, 14.6, 0, 1.0], [-7.2, 10.8, 0, 0.95], [-20, 24, 0, 1.0], [12, 30, 0, 0.97], [48, 30, 0, 1.02], [50, 31, 0, 0.92],
    ];
    const im = new THREE.InstancedMesh(fig, ghost, people.length); const mm = new THREE.Matrix4();
    people.forEach(([x, z, y, s], i) => { mm.compose(new V3(x, y, z), _q.setFromEuler(_e.set(0, rnd() * 6, 0)), new V3(s, s, s)); im.setMatrixAt(i, mm); });
    im.castShadow = true; im.receiveShadow = true; root.add(im);
  }

  B.flush(root);
  progress(0.85);

  /* ---------- gökyüzü + ışık ---------- */
  const sky = new Sky(); sky.scale.setScalar(20000); scene.add(sky);
  const u = sky.material.uniforms; u.turbidity.value = 9; u.rayleigh.value = 2.4; u.mieCoefficient.value = 0.008; u.mieDirectionalG.value = 0.9;
  u.sunPosition.value.copy(SUN_DIR).multiplyScalar(1000);
  const pm = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene(); const sky2 = new Sky(); sky2.scale.setScalar(10000); for (const k in u) sky2.material.uniforms[k].value = u[k].value; envScene.add(sky2);
  scene.environment = pm.fromScene(envScene, 0.02).texture;
  scene.fog = new THREE.Fog(0xe2b48c, 160, 1700);

  const sun = new THREE.DirectionalLight(0xffbf85, 3.6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 1; sc.far = 320;
  sun.shadow.bias = -0.00035; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xdfe3f0, 0x8a6648, 0.6); scene.add(hemi);
  const fill = new THREE.PointLight(0xffe6c4, 18, 22, 2); fill.position.set(6, 5.5, 12); scene.add(fill);
  const fill2 = new THREE.PointLight(0xffe6c4, 14, 22, 2); fill2.position.set(55, 6, 16); scene.add(fill2);

  // iç mekân malzemelerinde ortam yansımasını kıs (çatı altı)
  root.traverse(o => { if (o.isMesh && o.material && o.material.envMapIntensity !== undefined && o !== water) { if (!o.material.userData.envSet) { o.material.envMapIntensity = Math.min(o.material.envMapIntensity, 0.55); o.material.userData.envSet = true; } } });
  water.material.envMapIntensity = 1.3;
  progress(1);

  /* ---------- sabah / akşam / gece ---------- */
  const stars = (() => { const n = 1800, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const th = rnd() * Math.PI * 2, ph = Math.acos(rnd() * 0.95); a.set([Math.sin(ph) * Math.cos(th) * 4000, Math.cos(ph) * 4000 + 50, Math.sin(ph) * Math.sin(th) * 4000], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })); p.visible = false; scene.add(p); return p; })();
  const lights = []; root.traverse(o => { if (o.isLight) { o.userData.base = o.intensity; lights.push(o); } });
  for (const L of [fill, fill2]) L.userData.base = L.intensity;
  const ledBase = { led: M.led.emissiveIntensity, ledCool: M.ledCool.emissiveIntensity, bulb: M.bulb.emissiveIntensity };
  const MODES = {
    sabah: { dir: [0.55, 0.32, 0.77], sky: [3.5, 1.0, 0.004, 0.8], sun: [0xfff3e0, 3.2], hemi: [0xe6eefc, 0x9a8a74, 0.8], fog: [0xcfdde6, 220, 2200], exp: 0.9, beam: [0xfff0d6, 0.045], water: 0x245560, glow: 0, inner: 0.8, led: 0.8 },
    aksam: { dir: [-0.46, 0.14, 0.88], sky: [9, 2.4, 0.008, 0.9], sun: [0xffbf85, 3.6], hemi: [0xdfe3f0, 0x8a6648, 0.6], fog: [0xe2b48c, 160, 1700], exp: 0.86, beam: [0xffb46e, 0.07], water: 0x163a40, glow: 0.04, inner: 1.0, led: 1.0 },
    gece: { dir: [0.3, 0.55, -0.6], sky: [1.5, 0.3, 0.002, 0.7], sun: [0x9db4ff, 0.45], hemi: [0x26324d, 0x0c0a08, 0.35], fog: [0x0b1220, 140, 1500], exp: 1.05, beam: null, water: 0x0a1a22, glow: 0.4, inner: 2.2, led: 1.6, night: true },
  };
  let envRT = null, mode = 'aksam';
  function setMode(name) {
    const m = MODES[name] || MODES.aksam; mode = name;
    SUN_DIR.set(...m.dir).normalize();
    const skySun = m.night ? new V3(0.2, -0.12, 1).normalize() : SUN_DIR;
    for (const U of [u, sky2.material.uniforms]) { U.turbidity.value = m.sky[0]; U.rayleigh.value = m.sky[1]; U.mieCoefficient.value = m.sky[2]; U.mieDirectionalG.value = m.sky[3]; U.sunPosition.value.copy(skySun).multiplyScalar(1000); }
    if (envRT) envRT.dispose(); envRT = pm.fromScene(envScene, 0.02); scene.environment = envRT.texture;
    sun.color.setHex(m.sun[0]); sun.intensity = m.sun[1];
    hemi.color.setHex(m.hemi[0]); hemi.groundColor.setHex(m.hemi[1]); hemi.intensity = m.hemi[2];
    scene.fog.color.setHex(m.fog[0]); scene.fog.near = m.fog[1]; scene.fog.far = m.fog[2]; scene.background = m.night ? new THREE.Color(0x05080f) : null;
    renderer.toneMappingExposure = m.exp;
    if (beamRef) { beamRef.mesh.visible = !!m.beam; if (m.beam) { beamRef.mat.uniforms.color.value.setHex(m.beam[0]); beamRef.mat.uniforms.op.value = m.beam[1]; beamRef.mesh.geometry.dispose(); beamRef.mesh.geometry = beamRef.geo(SUN_DIR); } }
    water.material.color.setHex(m.water);
    M.winGlass.emissive.setHex(0xffb066); M.winGlass.emissiveIntensity = m.glow;
    for (const L of lights) L.intensity = L.userData.base * m.inner;
    for (const L of [fill, fill2]) L.intensity = L.userData.base * (m.night ? 2.6 : 1);
    M.led.emissiveIntensity = ledBase.led * m.led; M.ledCool.emissiveIntensity = ledBase.ledCool * m.led; M.bulb.emissiveIntensity = ledBase.bulb * m.led;
    stars.visible = !!m.night; sky.visible = !m.night;
  }
  setMode('aksam');

  const tmpV = new V3();
  return {
    setMode, get mode() { return mode; },
    hotspots,
    update(t, focus, dt, cam) {
      for (const f of anim) f(t, cam);
      if (Math.floor(t * 20) !== Math.floor((t - dt) * 20)) { drawScreen(screenC, t); screenT.needsUpdate = true; }
      // gölge kamerası odak noktasını izler (texel'e kilitli)
      const tx = 84 / 2048;
      tmpV.copy(focus); tmpV.x = Math.round(tmpV.x / tx) * tx; tmpV.z = Math.round(tmpV.z / tx) * tx;
      sun.target.position.copy(tmpV); sun.position.copy(tmpV).addScaledVector(SUN_DIR, 150);
    },
    setQuality(q) { sun.shadow.mapSize.set(q, q); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } },
  };
}
