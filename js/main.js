// 3B rampa turu — kaydırma ile yönlendirilen kamera
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, RAMP, MEZZ, elevAt } from './world.js';

const V3 = THREE.Vector3;
const $ = (s) => document.querySelector(s);

/* ---------------- bölümler ---------------- */
export const CHAPTERS = [
  { id: 0, short: 'Boğaz', kicker: 'Beykoz Kundura · Dış Mekân', title: 'Boğaz Kıyısında', text: 'Tarihî fabrika kabuğu korunur; kemerli taş cephe, çelik makaslı beşik çatı ve iskele, müzenin denizle kurduğu ilişkiyi tanımlar.', chips: [['Toplam', '≈1.257 m²'], ['Aks', '17 × 6,53 m'], ['Kotlar', '±0.00 · +4.00 · +8.00']] },
  { id: 1, short: 'Karşılama', kicker: 'Giriş · Karşılama', title: 'Karşılama', text: 'Batı cephesindeki girişte 451 cm\'lik akışkan banko, kimlik duvarı, QR bilet kioskları ve dikey sirkülasyon (U merdiven + Palimpsest panoramik asansör) yer alır. 1. asma kattaki dinlenme alanı +4.00 kotundadır.', chips: [['Alan', '75 m²'], ['Zemin', 'Epoksi'], ['Kot', '±0.00']] },
  { id: 2, short: 'Dijital', kicker: 'Sürükleyici Anlatım', title: 'Dijital Zaman Tüneli', text: 'Üç yüzeyli projeksiyon kutusu; İstanbul\'un zaman topografyasını hareketli kontur çizgileriyle MÖ 9600\'den bugüne anlatır.', chips: [['Alan', '38 m²'], ['Zemin', 'Epoksi'], ['Yükseklik', '3,30 m']] },
  { id: 3, short: '1. Asma Kat', kicker: '1. Asma Kat · +4.00 → +7.50', title: 'Zaman Rampası', text: 'Panoramik asansörle +4.00\'teki dinlenme alanına çıkılır. Cephelere yaslanan %6 eğimli rampalar, salonun üzerinde yüzen yedi dönem adasına götürür; her ada bir öncekinden 0,50 m yüksektir: Tarih Öncesi, Byzantion, Konstantinopolis, Bizans, Osmanlı, Cumhuriyet ve +7,50\'de Günümüz İstanbulu. Merdiven sizi dinlenme alanına indirir.', chips: [['Dönem', '7 ada'], ['Kotlar', '+4,00 → +7,50'], ['Rampa', '%6'], ['Rota', 'Engelsiz']] },
  { id: 4, short: 'Göbeklitepe', kicker: 'Değişen Sergi · Mart', title: 'Merkez Göbeklitepe', text: 'Salonun merkezinde taş çember ve kazı çukuru: T-biçimli dikilitaşlar iki taş halka içinde, −0,60 kotundaki kazı alanında durur. Çevresinde duvar vitrinleri, immersif projeksiyon, kronoloji duvarı ve kavisli panolar; giriş tek açıklıktan.', chips: [['Alan', '275 m²'], ['Halka', 'Ø 7,57 m'], ['Çukur', '−0,60'], ['Aks', '4–7']] },
  { id: 5, short: 'Topografya', kicker: 'Kalıcı Sergi', title: 'Zaman Topografyası', text: '18,30 m\'lik İstanbul maketi toprak zeminin ortasında durur; Galata, Kız Kulesi ve Boğaziçi Köprüsü minyatürleri yer alır. Çevre rampası ziyaretçiyi ±0.00 → +0.80 kotlarında maketin etrafında dolaştırır; kaide yüzeyleri kentin stratigrafisini anlatır.', chips: [['Alan', '244 m²'], ['Zemin', 'Toprak'], ['Maket', '18,30 × 7,10 m'], ['Kot', '+0.80']] },
  { id: 6, short: 'Görünür Depo', kicker: 'Müzenin Arka Yüzü', title: 'Görünür Depo', text: 'Koleksiyonun saklandığı alan cam bir yüzeyle sirkülasyona açılır; müzenin görünmeyen işleyişi sergiye dönüşür. Yanında eser bakım, koleksiyon ve ekipman depoları yer alır.', chips: [['Alan', '42 m²'], ['Zemin', 'Epoksi'], ['Cephe', 'Cam + bronz']] },
  { id: 7, short: 'Atölye & Jüri', kicker: 'Eğitim', title: 'Atölye & Jüri Sınıfı', text: 'Mozaik, maket ve seramik atölyeleri için esnek masalar ve delikli panolar; jüri haftasında paftaların asıldığı sunum duvarı ve kademeli oturma.', chips: [['Atölye', '80 m²'], ['Jüri', '80 m²'], ['Toplantı', '54 m²']] },
  { id: 8, short: 'Kafe & İskele', kicker: 'Deniz Ulaşımı', title: 'Kafe & Boğaz İskelesi', text: 'Beşiktaş–Beykoz hattıyla gelen ziyaretçi iskeleden doğrudan kafeye, oradan müzeye katılır. Turkuaz seramik ada, mermer tezgâh, bekleme alanı ve basamaklı oturma denize yönelir.', chips: [['Alan', '80 m²'], ['İskele', '9,73 m'], ['Hat', '≈25 dk']] },
  { id: 9, short: 'Final', kicker: 'Mart — Haziran 2026', title: 'Zaman Boğaz\'da akar', text: 'Turu tamamladınız. Sergi takvimine göz atın ya da zamanda bir yer ayırtın.', chips: [], cta: true },
];

/* ---------------- kamera yolu ---------------- */
const K = [];
const k = (p, t, w, ch) => K.push({ p: new V3(...p), t: new V3(...t), w, ch });
const P = (r, th, y) => [RAMP.cx + r * Math.cos(th), y, RAMP.cz + r * Math.sin(th)];
const EYE = 1.65;
// 0 — dış
k([-78, 62, 128], [52, 0, 12], 1.3, 0);
k([-40, 22, 56], [12, 3, 12], 1.1, 0);
k([-24, 4.2, 18], [3, 2.4, 12.6], 0.8, 0);
k([-9, 1.8, 12.6], [12, 2.2, 12.2], 0.7, 0);
// 1 — karşılama
k([2.2, EYE, 12.55], [8, 2.6, 10], 0.9, 1);
k([7.6, EYE, 15.0], [3.6, 1.0, 15.9], 0.9, 1);
k([10.8, EYE, 15.2], [13.3, 1.9, 11.3], 0.7, 1);
// 2 — dijital zaman tüneli
k([15.9, EYE, 15.7], [16.4, 1.7, 9], 0.6, 2);
k([16.4, EYE, 12.5], [16.4, 1.75, 8.6], 0.9, 2);
k([16.6, EYE, 15.8], [12, 1.8, 12], 0.5, 2);
// 3 — 1. asma kat: asansör → dinlenme (+4.00) → cephe rampaları → yedi dönem adası → Günümüz (+7.50) → merdiven
const me = (x, z) => (elevAt(x, z) ?? 4) + EYE;
k([13.0, EYE, 15.3], [11, 1.8, 11.5], 0.5, 3);
k([12.5, EYE, 13.4], [11, 1.8, 10.9], 0.4, 3);
k([11.0, EYE, 10.9], [22, 2.4, 10], 0.6, 3);
k([11.0, 4 + EYE, 10.9], [20, 5.2, 8], 0.9, 3);
k([14.6, 4 + EYE, 10.4], [10.7, 5.4, 7.3], 0.6, 3);
k([18.5, 4 + EYE, 14.6], [27, 6.0, 16.6], 0.6, 3);
k([21.5, me(21.5, 16.76), 16.76], [30, 6.2, 16.2], 0.6, 3);
k([26.0, me(26, 16.76), 16.76], [33.9, 5.2, 13.7], 0.6, 3);
k([30.0, me(30, 16.3), 16.3], [33.9, 5.0, 13.7], 0.7, 3);
k([37.8, me(37.8, 16.4), 16.4], [46, 6.6, 16.7], 0.6, 3);
k([44.0, me(44, 16.76), 16.76], [53.4, 6.0, 14], 0.6, 3);
k([50.2, me(50.2, 16.3), 16.3], [53.4, 5.6, 13.6], 0.7, 3);
k([56.6, me(56.6, 16.4), 16.4], [64, 7.0, 16.7], 0.6, 3);
k([62.6, me(62.6, 16.76), 16.76], [74.3, 6.4, 13.4], 0.6, 3);
k([69.0, me(69, 16.3), 16.3], [74.3, 6.2, 13.4], 0.7, 3);
k([80.2, me(80.2, 16.4), 16.4], [87, 7.6, 16.7], 0.6, 3);
k([86.0, me(86, 16.76), 16.76], [94.2, 7.0, 14.6], 0.6, 3);
k([91.3, me(91.3, 16.2), 16.2], [94.2, 6.8, 14.6], 0.6, 3);
k([91.3, me(91.3, 11.0), 11.0], [94.2, 7.4, 8.6], 0.7, 3);
k([91.3, me(91.3, 2.2), 2.2], [84, 8.1, 1.4], 0.6, 3);
k([86.0, me(86, 1.18), 1.18], [77, 7.6, 4.5], 0.6, 3);
k([79.6, me(79.6, 1.7), 1.7], [76.2, 7.3, 4.9], 0.7, 3);
k([73.4, me(73.4, 1.8), 1.8], [73.6, 8.0, 0.4], 0.5, 3);
k([70.2, me(70.2, 1.18), 1.18], [60, 8.6, 2.4], 0.5, 3);
k([66.4, me(66.4, 1.18), 1.18], [56.4, 8.0, 3.4], 0.6, 3);
k([61.2, me(61.2, 1.5), 1.5], [56.4, 7.9, 3.4], 0.7, 3);
k([53.6, me(53.6, 1.6), 1.6], [53.2, 7.8, 5.3], 0.6, 3);
k([50.0, me(50, 1.18), 1.18], [40, 9.0, 2.6], 0.5, 3);
k([45.6, me(45.6, 1.18), 1.18], [36, 8.9, 4.6], 0.6, 3);
k([40.4, me(40.4, 1.5), 1.5], [34.5, 8.3, 5.2], 0.6, 3);
k([38.6, me(38.6, 5.0), 5.0], [34.5, 8.4, 5.2], 0.6, 3);
k([34.5, me(34.5, 8.1), 8.1], [62, 4.0, 14], 1.1, 3);
k([29.4, me(29.4, 2.6), 2.6], [22, 7.6, 1.2], 0.6, 3);
k([27.8, 7.5 + EYE, 1.25], [20, 5.6, 1.2], 0.5, 3);
k([24.3, 5.75 + EYE, 1.18], [18, 5.4, 2], 0.6, 3);
k([20.6, 4 + EYE, 2.6], [20, 5.5, 8], 0.5, 3);
k([20.4, 4 + EYE, 7.2], [13, 5.5, 10.9], 0.6, 3);
k([13.8, 4 + EYE, 10.9], [9, 5.4, 10.9], 0.5, 3);
k([11.0, 4 + EYE, 10.9], [20, 5.0, 12], 0.5, 3);
k([11.0, EYE, 10.9], [20, 1.8, 14], 0.8, 3);
k([12.4, EYE, 13.6], [20, 1.7, 16], 0.4, 3);
// 4 — değişen sergi: Göbeklitepe taş çemberi
k([12.8, EYE, 15.0], [21, 1.8, 15.8], 0.5, 4);
k([21.6, EYE, 16.2], [32, 1.6, 13], 0.6, 4);
k([32.2, EYE, 15.3], [30.5, 0.8, 8], 0.6, 4);
k([32.2, EYE, 11.1], [29.35, -0.2, 6.44], 0.8, 4);
k([34.4, EYE, 6.6], [29.35, -0.1, 6.44], 0.8, 4);
k([32.0, EYE, 2.2], [29.35, -0.1, 6.6], 0.7, 4);
k([29.35, 1.95, 2.3], [29.35, -0.5, 6.2], 0.9, 4);
k([26.6, EYE, 2.3], [29.35, -0.1, 6.6], 0.6, 4);
k([24.4, EYE, 6.5], [29.35, -0.1, 6.44], 0.8, 4);
k([25.6, EYE, 10.8], [37.7, 1.4, 7], 0.7, 4);
k([27.4, EYE, 13.2], [29, 1.6, 17], 0.5, 4);
k([29.0, EYE, 15.7], [40, 1.5, 16], 0.5, 4);
k([36.1, EYE, 16.0], [46, 1.4, 14], 0.5, 4);
// 5 — kalıcı sergi: çevre rampası
k([41.6, EYE, 16.2], [50, 0.9, 10], 0.8, 5);
k([44.9, EYE + 0.05, 12.9], [52, 1.2, 11.0], 0.7, 5);
k([52, EYE + 0.3, 12.5], [54.5, 0.7, 8.2], 0.8, 5);
k([60, EYE + 0.6, 12.5], [58, 0.7, 8], 0.8, 5);
k([64.85, EYE + 0.8, 11.0], [57, 0.7, 8.5], 0.8, 5);
k([64.85, EYE + 0.8, 5.6], [57, 0.7, 7], 0.8, 5);
k([58, EYE + 0.63, 3.55], [56, 0.7, 8], 0.8, 5);
k([50, EYE + 0.43, 3.55], [52, 0.7, 8.6], 0.7, 5);
k([54.7, 3.4, 16.6], [54.7, 0.6, 8.3], 1.1, 5);
// 6 — görünür depo
k([68.6, EYE, 15.2], [70, 1.6, 8], 0.8, 6);
k([69.6, EYE, 7.6], [75.5, 1.3, 3.5], 0.7, 6);
k([74.6, EYE, 7.6], [75.6, 1.2, 2.6], 0.8, 6);
k([69.6, EYE, 11.6], [68.6, 1.6, 18], 0.5, 6);
// 7 — atölye & jüri
k([68.6, EYE, 17.0], [68.8, 1.4, 24], 0.6, 7);
k([68.9, EYE, 21.0], [67, 0.9, 26], 0.7, 7);
k([69.0, EYE, 27.6], [66.9, 0.8, 30.4], 0.7, 7);
k([74.0, EYE, 27.7], [81, 1.3, 30.5], 0.7, 7);
k([77.2, EYE, 31.0], [84.6, 1.9, 30.2], 1.0, 7);
k([75.7, EYE, 26.4], [75.7, 1.6, 19], 0.5, 7);
k([75.3, EYE, 19.8], [66, 1.6, 19.5], 0.5, 7);
k([69.0, EYE, 19.4], [68.6, 1.6, 14], 0.4, 7);
k([68.6, EYE, 16.1], [50, 1.7, 16], 0.4, 7);
// 8 — kafe & iskele
k([48, 1.8, 16.2], [30, 1.7, 16.2], 0.6, 8);
k([31.6, EYE, 16.2], [29.4, 1.6, 22], 0.5, 8);
k([29.4, EYE, 19.9], [29.4, 1.3, 27], 0.6, 8);
k([32.4, EYE, 24.7], [35.0, 1.3, 19.4], 0.7, 8);
k([32.7, EYE, 26.2], [27, 1.2, 30], 0.5, 8);
k([27.4, EYE, 27.6], [27.4, 1.0, 36], 0.6, 8);
k([27.5, EYE, 33.2], [27.5, 1.0, 42], 0.6, 8);
k([27.5, EYE, 40.5], [26, 1.0, 50], 0.7, 8);
k([25.4, EYE, 46.6], [25, 0.2, 55], 0.9, 8);
// 9 — final
k([24.5, 2.3, 49.3], [140, 6, 140], 1.0, 9);
k([-28, 50, 108], [50, 0, 14], 1.0, 9);

const cum = [0]; for (let i = 0; i < K.length - 1; i++) cum.push(cum[i] + K[i].w);
const TOTAL = cum[cum.length - 1];
const chStart = CHAPTERS.map(c => { const i = K.findIndex(q => q.ch === c.id); return cum[i] / TOTAL; });

function cr(a, b, c, d, t, out) {
  const t2 = t * t, t3 = t2 * t;
  return out.set(
    0.5 * (2 * b.x + (-a.x + c.x) * t + (2 * a.x - 5 * b.x + 4 * c.x - d.x) * t2 + (-a.x + 3 * b.x - 3 * c.x + d.x) * t3),
    0.5 * (2 * b.y + (-a.y + c.y) * t + (2 * a.y - 5 * b.y + 4 * c.y - d.y) * t2 + (-a.y + 3 * b.y - 3 * c.y + d.y) * t3),
    0.5 * (2 * b.z + (-a.z + c.z) * t + (2 * a.z - 5 * b.z + 4 * c.z - d.z) * t2 + (-a.z + 3 * b.z - 3 * c.z + d.z) * t3));
}
function sample(p, outP, outT) {
  const s = Math.min(TOTAL - 1e-6, Math.max(0, p * TOTAL));
  let i = 0; while (i < cum.length - 2 && cum[i + 1] <= s) i++;
  const t = (s - cum[i]) / K[i].w;
  const g = (j) => K[Math.max(0, Math.min(K.length - 1, j))];
  cr(g(i - 1).p, g(i).p, g(i + 1).p, g(i + 2).p, t, outP);
  cr(g(i - 1).t, g(i).t, g(i + 1).t, g(i + 2).t, t, outT);
  return t < 0.5 ? K[i].ch : K[Math.min(K.length - 1, i + 1)].ch;
}

/* ---------------- sahne ---------------- */
const canvas = $('#gl');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('#loaderNote').textContent = 'Tarayıcınız WebGL desteklemiyor; 3B tur gösterilemiyor.';
  setTimeout(() => $('#loader').classList.add('done'), 1500);
  throw e;
}
const mobile = matchMedia('(max-width: 820px)').matches;
let DPR = Math.min(devicePixelRatio, mobile ? 1.5 : 1.75);
renderer.setPixelRatio(DPR);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.86;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9c9a2);
const camera = new THREE.PerspectiveCamera(mobile ? 70 : 58, 1, 0.05, 6000);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.4, 0.5, 0.97);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); composer.setPixelRatio(DPR);
  bloom.resolution.set(w / 2, h / 2);
  camera.aspect = w / h; camera.fov = (w / h < 0.8) ? 72 : 58; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

const fill = $('#loaderFill');
const world = await buildWorld(scene, renderer, (v) => { fill.style.width = (v * 90) + '%'; });
resize();
// gölge haritası ve shader derlemesi
camera.position.copy(K[0].p); camera.lookAt(K[0].t);
renderer.compile(scene, camera);
fill.style.width = '100%';
setTimeout(() => $('#loader').classList.add('done'), 350);

/* ---------------- HUD ---------------- */
const tour = $('#tur'), stage = $('#stage');
const card = $('#card'), hero = $('#hero');
const rail = $('#rail');
CHAPTERS.forEach((c, i) => {
  const li = document.createElement('li'); li.innerHTML = `<span>${c.short}</span><i></i>`;
  li.addEventListener('click', () => goTo(chStart[i] + 0.004));
  rail.appendChild(li);
});
function tourRange() { const top = tour.offsetTop, h = tour.offsetHeight - innerHeight; return { top, h }; }
export function goTo(p) { const { top, h } = tourRange(); scrollTo({ top: top + p * h, behavior: 'smooth' }); }
window.__tourGo = (ch) => goTo(chStart[ch] + 0.004);
window.__tourJump = (p) => { const { top, h } = tourRange(); scrollTo(0, top + p * h); cur = p; target = p; };
window.__chStart = chStart;
$('#startTour').addEventListener('click', () => goTo(chStart[1] - 0.01));

let curCh = -1;
function setChapter(ch) {
  if (ch === curCh) return; curCh = ch;
  const c = CHAPTERS[ch];
  [...rail.children].forEach((li, i) => li.classList.toggle('on', i === ch));
  card.classList.remove('show');
  clearTimeout(setChapter.t);
  setChapter.t = setTimeout(() => {
    if (ch === 0) return;
    $('#cardNo').textContent = String(ch).padStart(2, '0');
    $('#cardKicker').textContent = c.kicker; $('#cardTitle').textContent = c.title; $('#cardText').textContent = c.text;
    $('#cardChips').innerHTML = c.chips.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('') + (c.cta ? '<a class="btn btn-primary" href="#bilet" style="margin-top:6px">Bilet Al</a><a class="btn btn-ghost-dark" href="#sergiler" style="margin-top:6px">Sergiler</a>' : '');
    card.classList.add('show');
  }, 280);
  buildHotspots(ch);
}

// etiketler
const hsWrap = $('#hotspots');
let hsEls = [];
function buildHotspots(ch) {
  hsWrap.innerHTML = '';
  hsEls = world.hotspots.filter(h => h.ch === ch).map(h => {
    const el = document.createElement('div'); el.className = 'hs';
    el.innerHTML = `<div class="hs-dot"></div><div class="hs-tip"><b>${h.t}</b><span>${h.d}</span></div>`;
    el.querySelector('.hs-dot').addEventListener('click', () => el.querySelector('.hs-tip').classList.toggle('force'));
    hsWrap.appendChild(el); return { h, el };
  });
}
const projV = new V3();
function updateHotspots() {
  const w = canvas.clientWidth, hgt = canvas.clientHeight;
  const ranked = [];
  const cr = card.classList.contains('show') ? card.getBoundingClientRect() : null;
  for (const o of hsEls) {
    const { h, el } = o;
    projV.copy(h.pos); const dist = projV.distanceTo(camera.position);
    projV.project(camera);
    const sx = (projV.x * 0.5 + 0.5) * w, sy = (-projV.y * 0.5 + 0.5) * hgt;
    const underCard = cr && sx > cr.left - 40 && sx < cr.right + 10 && sy > cr.top - 30 && sy < cr.bottom + 30;
    const vis = !underCard && projV.z < 1 && Math.abs(projV.x) < 0.92 && Math.abs(projV.y) < 0.9 && dist < 22 && dist > 0.8;
    el.classList.toggle('show', vis);
    if (vis) ranked.push([dist, el]);
    if (vis) {
      const x = (projV.x * 0.5 + 0.5) * w, y = (-projV.y * 0.5 + 0.5) * hgt;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%)`;
      el.classList.toggle('left', projV.x > 0.25);
    }
  }
  ranked.sort((a, b) => a[0] - b[0]);
  for (const { el } of hsEls) el.classList.remove('tip');
  ranked.slice(0, 2).forEach(([, el]) => el.classList.add('tip'));
}

// mini plan: plan.png piksel eşlemesi (PDF ölçeği 1 m ≈ 20,09 px @2296)
const mmDot = $('#mmDot'), mmCone = $('#mmCone'), mmImg = document.querySelector('#mmInner img'), mmLabel = document.querySelector('.mm-label');
const plan1Pct = (x, z) => [2.21 + (x / 1.0243) / 101.85 * 92.63, 4.83 + (z / 1.0478) / 17.18 * 34.29];
let mmFloor = 0;
const planPct = (x, z) => [((103 + x * 20.09 - 25) * 1.0811) / 2400 * 100, ((355 + z * 20.09 - 320) * 1.0811) / 1097 * 100];
window.__planPct = planPct;

/* ---------------- döngü ---------------- */
let target = 0, cur = 0, mouseX = 0, mouseY = 0, mx = 0, my = 0;
function readScroll() { const { top, h } = tourRange(); target = h > 0 ? Math.min(1, Math.max(0, (scrollY - top) / h)) : 0; }
addEventListener('resize', readScroll);
addEventListener('scroll', readScroll, { passive: true }); readScroll(); cur = target;
addEventListener('pointermove', (e) => { mouseX = (e.clientX / innerWidth - 0.5) * 2; mouseY = (e.clientY / innerHeight - 0.5) * 2; });

let visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(tour);

const camP = new V3(), camT = new V3(), look = new V3(), right = new V3(), focus = new V3();
const clock = new THREE.Clock();
let frames = 0, acc = 0, lowered = false;
const altiV = $('#altiV'), altiS = $('#altiS'), prog = $('#progFill'), nav = $('#nav');

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  nav.classList.toggle('solid', scrollY > tour.offsetTop + tour.offsetHeight - innerHeight - 10 || target > 0.012);
  if (!visible) return;
  if (!Number.isFinite(cur)) cur = target;
  if (canvas.width !== Math.floor(canvas.clientWidth * DPR) && canvas.clientWidth > 0) resize();
  cur += (target - cur) * (1 - Math.exp(-dt * 4.2));
  mx += (mouseX - mx) * (1 - Math.exp(-dt * 3)); my += (mouseY - my) * (1 - Math.exp(-dt * 3));
  const ch = sample(cur, camP, camT);
  camera.position.copy(camP);
  right.subVectors(camT, camP).cross(camera.up).normalize();
  const d = camP.distanceTo(camT);
  look.copy(camT).addScaledVector(right, mx * d * 0.12).addScaledVector(camera.up, -my * d * 0.07);
  camera.lookAt(look);
  focus.copy(camP).lerp(camT, camP.y > 6 ? 0.85 : 0.35);
  world.update(t, focus, dt, camera.position);
  composer.render();

  setChapter(ch);
  hero.classList.toggle('hide', cur > 0.025);
  stage.classList.toggle('at-hero', cur <= 0.025);
  updateHotspots();
  prog.style.width = (cur * 100) + '%';
  const lvl = camP.y - EYE;
  if (camP.y > 10.5 || (camP.y > 5 && ch !== 3)) { altiV.textContent = 'HAVA'; altiS.textContent = ''; }
  else {
    const v = Math.round(lvl / 0.05) * 0.05;
    altiV.textContent = (Math.abs(v) < 0.025 ? '±0.00' : (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2));
    { const isl = MEZZ.islands.find(p => camP.x >= p.x1 && camP.x <= p.x2 && camP.z >= p.z1 && camP.z <= p.z2 && lvl > 3.8);
    altiS.textContent = isl ? isl.name.toLocaleUpperCase('tr-TR') : (ch === 3 && lvl > 3.9 && elevAt(camP.x, camP.z) === 4) ? 'DİNLENME ALANI' : (ch === 3 && lvl > 3.9) ? 'CEPHE RAMPASI · %6' : (ch === 3 && lvl > 0.1) ? 'PANORAMİK ASANSÖR' : (ch === 5 && lvl > 0.04 && lvl < 0.78) ? 'RAMPA · %4 EĞİM' : (ch === 4 && lvl < -0.2) ? 'KAZI ÇUKURU' : ''; }
  }
  const fl = ch === 3 && camP.y > 3.7 ? 1 : 0;
  if (fl !== mmFloor) { mmFloor = fl; mmImg.src = fl ? 'assets/img/plan1.png' : 'assets/img/plan.png'; mmLabel.textContent = fl ? '1. ASMA KAT PLANI' : 'ZEMİN KAT PLANI'; document.getElementById('mmInner').classList.toggle('f1', !!fl); }
  const [px, py] = fl ? plan1Pct(camP.x, camP.z) : planPct(camP.x, camP.z);
  mmDot.style.left = px + '%'; mmDot.style.top = py + '%';
  mmCone.style.left = px + '%'; mmCone.style.top = py + '%';
  const ang = Math.atan2(look.x - camP.x, -(look.z - camP.z));
  mmCone.style.transform = `rotate(${ang}rad)`;
  $('#minimap').style.opacity = camP.y > 12 ? 0.35 : 1;

  // performans uyarlaması
  frames++; acc += dt;
  if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; if (fps < 32 && !lowered) { lowered = true; DPR = 1; renderer.setPixelRatio(1); resize(); world.setQuality(1024); } }
}
frame();

/* ---------------- render galerisi ---------------- */
const STILLS = [
  { cls: 'big', ch: 3, k: '1. Asma Kat', t: 'Günümüz İstanbulu\'ndan (+7,50) salon', p: [35.2, 9.25, 8.35], l: [62, 3.8, 14.5], fov: 60 },
  { ch: 0, k: 'Dış Mekân', t: 'Boğaz Cephesi', p: [-58, 34, 92], l: [46, 2, 12], fov: 40 },
  { ch: 3, k: 'Konstantinopolis · +5,50', t: 'Hipodrom ve Spina', p: [69.4, 7.5, 16.5], l: [74.3, 5.9, 13.3], fov: 56 },
  { ch: 4, k: 'Değişen Sergi', t: 'Merkez Göbeklitepe', p: [34.6, 3.2, 11.6], l: [29.35, -0.2, 6.44], fov: 56 },
  { ch: 5, k: 'Kalıcı Sergi', t: 'Zaman Topografyası', p: [61.4, 8.7, 7.55], l: [54.5, 0.5, 10.4], fov: 58 },
  { ch: 1, k: 'Karşılama', t: 'Akışkan Banko ve Kimlik Duvarı', p: [1.0, 1.9, 17.2], l: [13.3, 2.4, 11.3], fov: 55 },
  { cls: 'wide', ch: 3, k: 'Osmanlı İstanbulu · +6,50', t: 'Topkapı Maketi ve İznik Çinileri', p: [80.2, 8.2, 2.0], l: [75.6, 7.2, 4.9], fov: 58 },
  { cls: 'wide', ch: 1, k: 'Tarihî Kabuk', t: 'Kemerler, Makaslar, Dönem Adaları', p: [1.2, 2.3, 16.9], l: [60, 6.0, 9], fov: 55 },
  { cls: 'wide', ch: 7, k: 'Eğitim', t: 'Jüri Sınıfı', p: [76.4, 1.75, 34.2], l: [84.6, 1.8, 29.6], fov: 56 },
  { cls: 'wide', ch: 8, k: 'Deniz Ulaşımı', t: 'İskele ve Kafe Cephesi', p: [36, 2.6, 52], l: [27, 2.4, 36], fov: 50 },
];
const rGrid = $('#rGrid');
STILLS.forEach((s, i) => {
  const el = document.createElement('div'); el.className = 'r-item' + (s.cls ? ' ' + s.cls : ''); el.setAttribute('role', 'button'); el.tabIndex = 0;
  el.innerHTML = `<img alt="${s.t}"><span class="r-wait">Render hazırlanıyor…</span><div class="r-cap"><span><small>${s.k}</small><b>${s.t}</b></span><button class="r-go">Turda gör</button></div>`;
  el.addEventListener('click', (e) => {
    if (e.target.closest('.r-go')) { goTo(chStart[s.ch] + 0.004); return; }
    if (!el.classList.contains('ready')) return;
    const lb = $('#lightbox'); lb.querySelector('img').src = el.querySelector('img').src; lb.hidden = false;
  });
  rGrid.appendChild(el); s.el = el;
});
const fv = new V3();
function renderStill(s) {
  const W = mobile ? 1200 : 1920, H = Math.round(W * 9 / 16);
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); composer.setPixelRatio(1); composer.setSize(W, H); bloom.resolution.set(W / 2, H / 2);
  camera.aspect = W / H; camera.fov = s.fov; camera.updateProjectionMatrix();
  camera.position.set(...s.p); camera.lookAt(...s.l);
  fv.set(...s.p).lerp(new V3(...s.l), s.p[1] > 6 ? 0.85 : 0.4);
  world.update(clock.elapsedTime, fv, 0, camera.position);
  composer.render(); composer.render();
  const url = canvas.toDataURL('image/jpeg', 0.9);
  renderer.setPixelRatio(DPR); resize();
  return url;
}
let stillsDone = false;
function renderAllStills() {
  let i = 0;
  const next = () => {
    if (i >= STILLS.length) return;
    const s = STILLS[i++]; const img = s.el.querySelector('img');
    img.onload = () => s.el.classList.add('ready'); img.src = renderStill(s);
    setTimeout(next, 120);
  };
  setTimeout(next, 200);
}
new IntersectionObserver(([e], obs) => {
  if (!e.isIntersecting || stillsDone) return; stillsDone = true; obs.disconnect();
  renderAllStills();
}, { rootMargin: '600px 0px' }).observe($('#renderler'));

/* ---------------- ortam sesi (Boğaz dalgaları — sentez) ---------------- */
let actx = null, master = null;
function startSound() {
  actx = new (window.AudioContext || window.webkitAudioContext)();
  const len = actx.sampleRate * 6, buf = actx.createBuffer(2, len, actx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } }
  master = actx.createGain(); master.gain.value = 0; master.connect(actx.destination);
  const layer = (freq, type, base, depth, rate) => {
    const src = actx.createBufferSource(); src.buffer = buf; src.loop = true; src.playbackRate.value = 0.9 + Math.random() * 0.2;
    const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = 0.6;
    const g = actx.createGain(); g.gain.value = base;
    const lfo = actx.createOscillator(); lfo.frequency.value = rate; const lg = actx.createGain(); lg.gain.value = depth; lfo.connect(lg); lg.connect(g.gain); lfo.start();
    src.connect(f); f.connect(g); g.connect(master); src.start();
  };
  layer(420, 'lowpass', 0.55, 0.4, 0.085); layer(1400, 'bandpass', 0.12, 0.1, 0.11); layer(180, 'lowpass', 0.4, 0.2, 0.05);
}
$('#soundBtn').addEventListener('click', (e) => {
  const btn = e.currentTarget, on = btn.getAttribute('aria-pressed') !== 'true';
  if (on && !actx) startSound();
  if (actx) { actx.resume(); master.gain.cancelScheduledValues(actx.currentTime); master.gain.linearRampToValueAtTime(on ? 0.22 : 0, actx.currentTime + 1.2); }
  btn.setAttribute('aria-pressed', String(on));
});

/* ---------------- sabah / akşam / gece ---------------- */
const modeBtns = [...document.querySelectorAll('#modes button')];
function applyMode(m) {
  world.setMode(m);
  modeBtns.forEach(b => b.setAttribute('aria-checked', String(b.dataset.mode === m)));
  try { localStorage.setItem('izm-mode', m); } catch (_) { }
  if (stillsDone) { STILLS.forEach(s => s.el.classList.remove('ready')); renderAllStills(); }
}
modeBtns.forEach(b => b.addEventListener('click', () => applyMode(b.dataset.mode)));
let savedMode = 'aksam'; try { savedMode = localStorage.getItem('izm-mode') || 'aksam'; } catch (_) { }
if (savedMode !== 'aksam') applyMode(savedMode);
window.__mode = applyMode;
