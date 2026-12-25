// Site arayüzü: sergiler, takvim, plan, bilet akışı
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const TL = (n) => n.toLocaleString('tr-TR') + ' ₺';

/* ---------------- veri ---------------- */
const EXHIBITS = [
  { m: 3, month: 'Mart', title: 'Göbeklitepe', sub: 'İnsanlığın İlk İzleri', img: 'assets/img/t_mart.jpg', ev: [
    [8, 'Açılış Konuşması', 'Zaman Topografyası ve İstanbul', 'Söyleşi'],
    [14, 'Arkeoloji Atölyesi', 'Taş, Sembol ve Anlam', 'Atölye'],
    [22, 'Belgesel Gösterimi', 'Göbeklitepe: Sıfır Noktası', 'Film'] ] },
  { m: 4, month: 'Nisan', title: 'Efes', sub: 'Antik Kent ve Yaşam', img: 'assets/img/t_nisan.jpg', ev: [
    [5, 'Panel', 'Antik Kentlerde Günlük Yaşam', 'Söyleşi'],
    [12, 'Atölye', 'Antik Mimariyi Okumak', 'Atölye'],
    [26, 'Yürüyüş', 'Efes\'ten İstanbul\'a Ticaret Yolları', 'Tur'] ] },
  { m: 5, month: 'Mayıs', title: 'Konstantinopolis', sub: 'Doğu\'nun Başkenti', img: 'assets/img/t_mayis.jpg', ev: [
    [3, 'Söyleşi', 'Bizans\'tan İstanbul\'a Miras', 'Söyleşi'],
    [10, 'Mozaik Atölyesi', 'Renk, Desen ve Anlatı', 'Atölye'],
    [24, 'Film Gösterimi', 'İstanbul\'un İki Yüzü', 'Film'] ] },
  { m: 6, month: 'Haziran', title: 'Osmanlı İstanbul\'u', sub: 'Bir İmparatorluk Kenti', img: 'assets/img/t_haziran.jpg', ev: [
    [7, 'Sergi Turu', 'Saray, Kent ve Gündelik Hayat', 'Tur'],
    [14, 'Atölye', 'Ebru ile İstanbul', 'Atölye'],
    [28, 'Kapanış Etkinliği', 'Müzik, Söyleşi ve Açık Hava Buluşması', 'Etkinlik'] ] },
];
const CYCLE = [[7, 'Temmuz', 'Roma İstanbul\'u'], [8, 'Ağustos', 'Selçuklu Etkileri'], [9, 'Eylül', 'Erken Osmanlı'], [10, 'Ekim', 'Modernleşen İstanbul'], [11, 'Kasım', 'Cumhuriyet İstanbul\'u']];
const exhibitFor = (month) => { const e = EXHIBITS.find(x => x.m === month); if (e) return `${e.title} — ${e.sub}`; const c = CYCLE.find(x => x[0] === month); return c ? c[2] : 'Kış dönemi · Kalıcı Sergi ve Dijital Alan'; };

/* ---------------- sergiler ---------------- */
$('#exGrid').innerHTML = EXHIBITS.map(e => `
  <article class="ex reveal">
    <div class="ex-img" style="background-image:url(${e.img})"><span class="ex-month">${e.month}</span></div>
    <div class="ex-body"><small>Değişen Sergi</small><h3>${e.title}</h3><p>${e.sub}</p>
      <ul class="ex-ev">${e.ev.map(([d, t, s]) => `<li><b>${String(d).padStart(2, '0')}</b><span><strong>${t}</strong>${s}</span></li>`).join('')}</ul>
    </div>
  </article>`).join('');
$('#cycle').innerHTML = CYCLE.map(([, m, t]) => `<li class="reveal"><b>${m}</b><span>${t}</span></li>`).join('');

/* ---------------- takvim ---------------- */
const tabs = $('#monthTabs'), evBox = $('#events');
const allEv = EXHIBITS.flatMap(e => e.ev.map(([d, t, s, k]) => ({ m: e.m, month: e.month, d, t, s, k, ex: e.title })));
function renderEvents(m) {
  $$('.tab', tabs).forEach(b => b.classList.toggle('on', +b.dataset.m === m));
  const list = m ? allEv.filter(e => e.m === m) : allEv;
  evBox.innerHTML = list.map(e => `
    <div class="event"><div class="ev-date"><b>${String(e.d).padStart(2, '0')}</b><span>${e.month} 2026</span></div>
      <div class="ev-main"><small>${e.k} · ${e.ex}</small><h4>${e.t}</h4></div>
      <span class="ev-tag">${e.s}</span>
      <button class="ev-btn" data-add="${e.k === 'Atölye' ? 'atolye' : ''}">Bilet Al</button></div>`).join('');
  $$('.ev-btn', evBox).forEach(b => b.addEventListener('click', () => { if (b.dataset.add) pendingAddon = 'mozaik'; $('#bilet').scrollIntoView({ behavior: 'smooth' }); }));
}
tabs.innerHTML = `<button class="tab" data-m="0">Tümü</button>` + EXHIBITS.map(e => `<button class="tab" data-m="${e.m}">${e.month}</button>`).join('');
$$('.tab', tabs).forEach(b => b.addEventListener('click', () => renderEvents(+b.dataset.m)));
renderEvents(0);
let pendingAddon = null;

/* ---------------- plan ---------------- */
const ROOMS = [
  ['Karşılama', 75, 'Epoksi', 4.5, 15.0, 1, '±0.00', 'Giriş, danışma, bilet kontrolü; merdiven ve panoramik asansör ile asma kata bağlantı.'],
  ['Dijital Alan', 38, 'Epoksi', 16.4, 11.3, 2, '±0.00', 'Üç yüzeyli projeksiyonla sürükleyici zaman anlatısı.'],
  ['Değişen Sergi Alanı', 275, 'Epoksi', 29.3, 5.0, 4, '−0.60 / +1.20', 'Spiral rampa, Göbeklitepe çukuru, vitrinler ve kavisli panolar. Her ay farklı bir uygarlık.'],
  ['Kalıcı Sergi Alanı', 244, 'Toprak Zemin', 54.7, 8.1, 5, '+0.80', '18,30 m İstanbul zaman topografyası maketi ve çevre rampası.'],
  ['Görünür Depo', 42, 'Epoksi', 75.2, 3.2, 6, '±0.00', 'Cam yüzeyle sirkülasyona açılan koleksiyon deposu.'],
  ['Eser Bakım Odası', 42, 'Epoksi', 81.5, 3.2, null, '±0.00', 'Konservasyon ve restorasyon birimi.'],
  ['Koleksiyon Eserleri', 42, 'Epoksi', 88.2, 3.2, null, '±0.00', 'Koleksiyon saklama deposu.'],
  ['Sergi Ekipmanları Deposu', 42, 'Epoksi', 94.8, 3.2, null, '±0.00', 'Değişen sergi ekipmanları.'],
  ['İdari Birimler', 86, 'Epoksi', 91.5, 15.6, null, '±0.00', 'Yönetici odası (27 m²), toplantı (25 m²), küratör odası (17 m²), idari ofis (17 m²).'],
  ['Servis Birimleri', 80, 'Epoksi', 88, 10.2, null, '±0.00', 'Kafe depo, depo, temizlik, teknik oda, WC\'ler ve personel mutfağı.'],
  ['Atölye / Workshop', 80, 'Epoksi', 69.5, 27.5, 7, '±0.00', 'Mozaik, maket ve seramik atölyeleri; delikli pano bölücüler.'],
  ['Jüri Sınıfı', 80, 'Epoksi', 81.2, 30.8, 7, '±0.00', 'Sunum duvarı, projeksiyon ve kademeli oturma.'],
  ['Toplantı Odası', 54, 'Epoksi', 81.2, 21.4, null, '±0.00', 'Zikzak akustik duvar ile ayrılmış toplantı mekânı.'],
  ['Kafe & Mutfak', 80, 'Epoksi', 35, 24.5, 8, '±0.00', 'Bar, ada tezgâh, yuvarlak masalar ve lounge.'],
  ['Deniz Ulaşımı & Kafe Alanı', null, 'Meşe', 24.5, 30.5, 8, '±0.00', 'Feribot bekleme, turnikeler ve iskeleye çıkış.'],
  ['İskele', null, 'Meşe Döşeme', 25, 48.5, 8, '±0.00', 'Beşiktaş – Beykoz hattı (≈25 dk).'],
  ['WC', 22, 'Epoksi', 22.5, 20.8, null, '±0.00', 'Kadın / erkek WC (11 + 11 m²).'],
];
const pct = (x, z) => [((103 + x * 20.09 - 25) * 1.0811) / 2400 * 100, ((355 + z * 20.09 - 320) * 1.0811) / 1097 * 100];
// 1. Asma Kat planı (plan1.png) — plan koordinatları (aks 1 / kuzey cephe orijinli, aks aralığı 6,375 m)
const pct1 = (x, z) => [2.21 + x / 101.85 * 92.63, 4.83 + z / 17.18 * 34.29];
const ROOMS1 = [
  ['Dinlenme Alanı', 86, 'Meşe', 9.7, 4.5, 3, '+4.00', 'Asansör ve U merdivenle ulaşılan dinlenme alanı; kavisli oturma üniteleri, ıslak hacimler ve Zaman Çerçevesi.'],
  ['Tarih Öncesi Dönem', 96, 'Meşe', 33.1, 13.1, 3, '+4.50', "Yarımburgaz'dan Yenikapı'ya: altıgen mağara dioraması, Fikirtepe kulübeleri, kavisli vitrin dizileri."],
  ['Byzantion', 83, 'Meşe', 52.1, 12.95, 3, '+5.00', 'MÖ 7. yy – MS 330: oval kent haritası, amfora ve sikke sergileri.'],
  ['Konstantinopolis', 132, 'Meşe', 72.55, 12.75, 3, '+5.50', '330 – 6. yy: hipodrom ve spina maketi (sekiz sıra taş tribün), Konstantin Sütunu, Ø103 kademeli kaideler.'],
  ['Bizans İstanbulu', 142, 'Meşe', 92.0, 8.6, 3, '+6.00', '6. yy – 1453: Ayasofya maketi ve Bizans surları maketi.'],
  ['Osmanlı İstanbulu', 95, 'Meşe', 74.45, 4.35, 3, '+6.50', '1453 – 1923: Topkapı Sarayı maketi, İznik çinileri, kaftanlar, çeşme, silahlar, ferman ve hat.'],
  ['Cumhuriyet Dönemi', 95, 'Meşe', 55.05, 3.9, 3, '+7.00', '1923 – 1980: tramvay ve Cumhuriyet Meydanı, Şehir Hatları vapuru, Boğaziçi Köprüsü maketi, gazeteler, Yeşilçam.'],
  ['Günümüz İstanbulu', 131, 'Meşe', 33.65, 4.35, 3, '+7.50', '1980 – bugün: "İstanbul 2050" kent maketi, D-form ekran, ses kubbeleri — rotanın zirvesi.'],
  ['Cephe Rampaları (Güney)', null, 'Meşe', 43.1, 16.0, 3, '+4.00 → +6.00', 'Güney cephesine yaslanan %6 eğimli rampalar; cam korkuluk, bronz küpeşte.'],
  ['Cephe Rampaları (Kuzey)', null, 'Meşe', 65.0, 1.13, 3, '+6.00 → +7.50', 'Kuzey cephesi boyunca batıya yükselen rampalar.'],
  ['Merdiven', null, 'Traverten', 23.8, 1.13, 3, '+7.50 → +4.00', "Günümüz İstanbulu'ndan dinlenme alanına iniş."],
];
const pins = $('#planPins'), planImg = $('#planView img');
let pickedCh = null, floor = 0;
function renderPins() {
  pins.innerHTML = '';
  const list = floor ? ROOMS1 : ROOMS, f = floor ? pct1 : pct;
  list.forEach((r) => {
    const [x, y] = f(r[3], r[4]);
    const b = document.createElement('button'); b.className = 'pin' + (r[1] == null && floor ? ' sm' : '') + (!floor && r[5] == null ? ' sm' : '') + (floor ? ' f1' : ''); b.style.left = x + '%'; b.style.top = y + '%';
    b.textContent = floor ? (r[1] ? r[6].replace('+', '').replace('.00', '').replace('.50', ',5') : '') : (r[5] ?? ''); b.title = r[0]; b.setAttribute('aria-label', r[0]);
    b.addEventListener('click', () => {
      $$('.pin', pins).forEach(q => q.classList.remove('on')); b.classList.add('on');
      $('#piName').textContent = r[0]; $('#piArea').textContent = r[1] ? r[1] + ' m²' : '—'; $('#piFloor').textContent = r[2]; $('#piLevel').textContent = r[6]; $('#piText').textContent = r[7];
      pickedCh = r[5]; $('#piGo').hidden = r[5] == null;
    });
    pins.appendChild(b);
  });
}
$$('#floorTabs button').forEach(btn => btn.addEventListener('click', () => {
  floor = +btn.dataset.f; $$('#floorTabs button').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
  planImg.src = floor ? 'assets/img/plan1.png' : 'assets/img/plan.png'; $('#planKicker').textContent = floor ? '1. Asma Kat Planı · +4,00 → +7,50' : 'Zemin Kat Planı · ±0.00'; renderPins();
}));
renderPins();
$('#piGo').addEventListener('click', () => { if (pickedCh != null && window.__tourGo) window.__tourGo(pickedCh); });

/* ---------------- bilet ---------------- */
const TYPES = [
  { id: 'tam', name: 'Tam', note: '18 – 64 yaş', price: 300 },
  { id: 'ogr', name: 'Öğrenci', note: 'Geçerli öğrenci kimliği ile', price: 120 },
  { id: 'ind', name: 'İndirimli', note: '65+ · öğretmen · Müzekart sahibi olmayan basın', price: 150 },
  { id: 'cocuk', name: 'Çocuk', note: '0 – 6 yaş · ücretsiz', price: 0 },
  { id: 'eng', name: 'Engelli + Refakatçi', note: 'Belge ile · ücretsiz', price: 0 },
];
const ADDONS = [
  { id: 'mozaik', name: 'Mozaik Atölyesi', note: '90 dk · 12 kişi', price: 200 },
  { id: 'maket', name: 'Maket Atölyesi', note: '120 dk · 10 kişi', price: 220 },
  { id: 'seramik', name: 'Seramik Atölyesi', note: '120 dk · 10 kişi', price: 240 },
  { id: 'tur', name: 'Rehberli Rampa Turu', note: '45 dk · küratör eşliğinde', price: 120 },
];
const st = { step: 1, date: null, slot: null, qty: { tam: 1 }, add: new Set(), muzekart: false, info: null };
const today = new Date(); today.setHours(0, 0, 0, 0);
let view = new Date(today.getFullYear(), today.getMonth(), 1);
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const fmtDate = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][d.getDay()]}`;
const h32 = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };

function renderCal() {
  $('#calTitle').textContent = `${MONTHS[view.getMonth()]} ${view.getFullYear()}`;
  $('#calPrev').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
  const first = (view.getDay() + 6) % 7, days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  let html = '<span></span>'.repeat(first);
  for (let d = 1; d <= days; d++) {
    const dt = new Date(view.getFullYear(), view.getMonth(), d);
    const closed = dt.getDay() === 1, past = dt < today;
    const sel = st.date && +dt === +st.date;
    html += `<button class="day${closed ? ' closed' : ''}${+dt === +today ? ' today' : ''}${sel ? ' sel' : ''}" data-d="${d}" ${closed || past ? 'disabled' : ''}>${d}</button>`;
  }
  $('#calGrid').innerHTML = html;
  $$('.day', $('#calGrid')).forEach(b => b.addEventListener('click', () => { st.date = new Date(view.getFullYear(), view.getMonth(), +b.dataset.d); st.slot = null; renderCal(); renderSlots(); sum(); }));
}
$('#calPrev').addEventListener('click', () => { view.setMonth(view.getMonth() - 1); renderCal(); });
$('#calNext').addEventListener('click', () => { view.setMonth(view.getMonth() + 1); renderCal(); });

function renderSlots() {
  const box = $('#slots');
  if (!st.date) { box.innerHTML = ''; return; }
  $('#slotTitle').textContent = fmtDate(st.date);
  $('#slotEx').textContent = 'Değişen sergi: ' + exhibitFor(st.date.getMonth() + 1);
  const now = new Date();
  box.innerHTML = [10, 11, 12, 13, 14, 15, 16, 17].map(h => {
    const fill = Math.round(25 + h32(st.date.toDateString() + h) * 75);
    const left = Math.max(0, Math.round(60 * (1 - fill / 100)));
    const gone = +st.date === +today && now.getHours() >= h;
    const full = left === 0 || gone;
    return `<button class="slot${st.slot === h ? ' sel' : ''}" data-h="${h}" ${full ? 'disabled' : ''}><b>${h}.00</b><small>${gone ? 'Geçti' : left === 0 ? 'Dolu' : left + ' yer kaldı'}${h === 17 ? ' · son giriş' : ''}</small><span class="bar"><i style="width:${fill}%"></i></span></button>`;
  }).join('');
  $$('.slot', box).forEach(b => b.addEventListener('click', () => { st.slot = +b.dataset.h; renderSlots(); sum(); }));
}

function renderTypes() {
  $('#types').innerHTML = TYPES.map(t => `
    <div class="type"><div><b>${t.name}</b><small>${t.note}</small></div><span class="price">${t.price ? TL(t.price) : 'Ücretsiz'}</span>
      <div class="stepper"><button data-t="${t.id}" data-d="-1" aria-label="Azalt">−</button><output>${st.qty[t.id] || 0}</output><button data-t="${t.id}" data-d="1" aria-label="Arttır">+</button></div></div>`).join('');
  $$('.stepper button').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.t; st.qty[id] = Math.max(0, Math.min(10, (st.qty[id] || 0) + +b.dataset.d)); renderTypes(); sum();
  }));
  $('#addons').innerHTML = ADDONS.map(a => `<label class="addon"><input type="checkbox" value="${a.id}" ${st.add.has(a.id) ? 'checked' : ''}><span><b>${a.name}</b><small>${a.note} · ${TL(a.price)}</small></span></label>`).join('');
  $$('#addons input').forEach(i => i.addEventListener('change', () => { i.checked ? st.add.add(i.value) : st.add.delete(i.value); sum(); }));
}
$('#muzekart').addEventListener('change', (e) => { st.muzekart = e.target.checked; sum(); });

const people = () => Object.values(st.qty).reduce((a, b) => a + b, 0);
function total() {
  let t = 0;
  for (const ty of TYPES) { let q = st.qty[ty.id] || 0; if (ty.id === 'tam' && st.muzekart) q = Math.max(0, q - 1); t += q * ty.price; }
  for (const a of ADDONS) if (st.add.has(a.id)) t += a.price * people();
  return t;
}
function sum() {
  let html = '';
  if (st.date) html += `<p class="big">${fmtDate(st.date)}</p><p class="muted" style="margin:0 0 10px">${st.slot ? st.slot + '.00 giriş' : 'Saat seçilmedi'} · ${exhibitFor(st.date.getMonth() + 1)}</p>`;
  else html += '<p class="muted">Tarih seçilmedi.</p>';
  if (st.step >= 2) {
    for (const ty of TYPES) if (st.qty[ty.id]) html += `<div class="row"><span>${st.qty[ty.id]} × ${ty.name}</span><span>${ty.price ? TL(ty.price * st.qty[ty.id]) : '—'}</span></div>`;
    if (st.muzekart && st.qty.tam) html += `<div class="row"><span>Müzekart indirimi</span><span>−${TL(300)}</span></div>`;
    for (const a of ADDONS) if (st.add.has(a.id)) html += `<div class="row"><span>${a.name} × ${people()}</span><span>${TL(a.price * people())}</span></div>`;
  }
  $('#sumBody').innerHTML = html;
  $('#sumTotal').textContent = TL(total());
  const ok = st.step === 1 ? !!(st.date && st.slot) : st.step === 2 ? people() > 0 : st.step === 3 ? true : true;
  $('#tkNext').disabled = !ok;
  $('#tkNext').textContent = st.step === 3 ? (total() ? `Ödemeyi Tamamla · ${TL(total())}` : 'Bileti Oluştur') : st.step === 4 ? 'Takvime Dön' : 'Devam';
  $('#tkBack').hidden = st.step === 1 || st.step === 4;
}
function go(step) {
  st.step = step;
  $$('.tk-pane').forEach(p => p.classList.toggle('on', +p.dataset.step === step));
  $$('#tkSteps li').forEach((li, i) => { li.classList.toggle('on', i + 1 === step); li.classList.toggle('done', i + 1 < step); });
  if (step === 2) { if (pendingAddon) { st.add.add(pendingAddon); pendingAddon = null; } renderTypes(); }
  sum();
  const tk = $('#tk'); if (tk.getBoundingClientRect().top < 0) tk.scrollIntoView({ behavior: 'smooth' });
}
$('#tkNext').addEventListener('click', async () => {
  if (st.step === 1 || st.step === 2) return go(st.step + 1);
  if (st.step === 3) {
    const f = $('#tkForm'); let bad = false;
    for (const el of f.querySelectorAll('[required]')) { const v = el.type === 'checkbox' ? el.checked : el.value.trim() && el.checkValidity(); el.closest('label').classList.toggle('err', !v); if (!v) bad = true; }
    if (bad) { f.querySelector('.err input')?.focus(); return; }
    st.info = { name: f.name.value.trim(), email: f.email.value.trim() };
    go(4); $('#eticket').innerHTML = '<div class="processing"><div><div class="spinner"></div><p>Ödeme simüle ediliyor…</p></div></div>';
    $('#tkNext').disabled = true;
    await new Promise(r => setTimeout(r, 1600));
    renderTicket(); sum(); return;
  }
  if (st.step === 4) { reset(); }
});
$('#tkBack').addEventListener('click', () => go(st.step - 1));
$('#printTk').addEventListener('click', () => print());
$('#newTk').addEventListener('click', () => reset());
function reset() { st.date = null; st.slot = null; st.qty = { tam: 1 }; st.add.clear(); st.muzekart = false; $('#muzekart').checked = false; $('#tkForm').reset(); $('#slotTitle').textContent = 'Önce bir gün seçin'; $('#slotEx').textContent = ''; renderCal(); renderSlots(); go(1); }

function renderTicket() {
  const code = 'IZM-' + Math.floor(h32(st.info.email + st.date + st.slot + Date.now()) * 1e8).toString(36).toUpperCase().padStart(6, '0');
  const m = st.date.getMonth() + 1, e = EXHIBITS.find(x => x.m === m);
  const items = TYPES.filter(t => st.qty[t.id]).map(t => `${st.qty[t.id]} ${t.name}`).join(', ');
  $('#eticket').innerHTML = `
    <div class="et-l">
      <div class="et-brand"><svg class="logo-arch" viewBox="0 0 64 56"><path d="M6 54V24a26 26 0 0 1 52 0v30M20 54V28a12 12 0 0 1 24 0v26M32 2v14" fill="none" stroke="currentColor" stroke-width="3"/></svg><span><b>İstanbul Zaman Müzesi</b><small>Beykoz Kundura</small></span></div>
      <div class="et-ex">${e ? e.title : 'Kalıcı Sergi'}<em>${e ? e.sub : exhibitFor(m)}</em></div>
      <dl class="et-meta"><div><dt>Tarih</dt><dd>${st.date.getDate()} ${MONTHS[st.date.getMonth()]} ${st.date.getFullYear()}</dd></div><div><dt>Giriş</dt><dd>${st.slot}.00</dd></div><div><dt>Toplam</dt><dd>${TL(total())}</dd></div>
      <div style="grid-column:1/-1"><dt>Ziyaretçi</dt><dd>${st.info.name} · ${items}${st.add.size ? ' · ' + [...st.add].map(a => ADDONS.find(x => x.id === a).name).join(', ') : ''}</dd></div></dl>
    </div>
    <div class="et-r"><div><canvas id="qr" width="168" height="168"></canvas><code>${code}</code><small>Örnek kod · Giriş turnikesinde okutun</small></div></div>`;
  drawCode($('#qr'), code);
  try { localStorage.setItem('izm-last-ticket', JSON.stringify({ code, date: st.date, slot: st.slot })); } catch (_) { }
}
function drawCode(c, code) { // QR görünümlü örnek desen (gerçek QR değildir)
  const g = c.getContext('2d'), n = 25, s = c.width / n; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#2a1d18';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (h32(code + x + ',' + y) > 0.52) g.fillRect(x * s, y * s, s, s);
  for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]]) { g.fillStyle = '#fff'; g.fillRect(ox * s, oy * s, 7 * s, 7 * s); g.fillStyle = '#2a1d18'; g.fillRect(ox * s, oy * s, 7 * s, 7 * s); g.fillStyle = '#fff'; g.fillRect((ox + 1) * s, (oy + 1) * s, 5 * s, 5 * s); g.fillStyle = '#6b2329'; g.fillRect((ox + 2) * s, (oy + 2) * s, 3 * s, 3 * s); }
}
renderCal(); renderSlots(); sum();

/* ---------------- genel ---------------- */
const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
$$('.reveal').forEach(el => io.observe(el));
const cio = new IntersectionObserver((es) => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, dec = +(el.dataset.dec || 0), pre = el.dataset.pre || ''; const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / 1600), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = pre + v.toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: 0.5 });
$$('[data-count]').forEach(el => cio.observe(el));

$('#menuBtn').addEventListener('click', () => { $('#links').classList.toggle('open'); $('#nav').classList.toggle('open'); });
$$('#links a').forEach(a => a.addEventListener('click', () => { $('#links').classList.remove('open'); $('#nav').classList.remove('open'); }));
const secs = ['sergiler', 'takvim', 'plan', 'ziyaret', 'kimlik'].map(id => document.getElementById(id));
const sio = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) $$('#links a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
secs.forEach(s => sio.observe(s));

const lb = $('#lightbox');
$$('.g-item').forEach(b => b.addEventListener('click', () => { lb.querySelector('img').src = b.dataset.full; lb.hidden = false; }));
lb.addEventListener('click', () => { lb.hidden = true; });
addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.hidden = true; });
