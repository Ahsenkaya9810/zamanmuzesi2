# İstanbul Zaman Müzesi — Model teslim rehberi

Site, kat planlarından otomatik üretilmiş bir 3D model ile çalışıyor. Detaylı modeli hazırladığında tek bir dosya koyarak bu modelin yerine geçirebilirsin. Kamera turu, kat planı üzerindeki "buradasınız" işareti, gece/gündüz, 360° inceleme ve kat seçimi aynı şekilde çalışmaya devam eder. Bunun tek şartı, modelin aşağıdaki koordinatlara oturması.

## 1. Koordinat sistemi (en önemli kısım)

| | |
|---|---|
| Birim | **metre** |
| Yukarı ekseni | **+Y** (glTF standardı; SketchUp, Blender ve Rhino'nun glTF dışa aktarımı bunu otomatik yapar) |
| Orijin (0, 0, 0) | **Aks 1** ile **kuzey cephe** çizgisinin kesiştiği nokta, **zemin kat bitmiş döşeme kotu (±0,00)** |
| +X | Aks 1 → Aks 17 yönü (doğu). Aks 17 = **x 101,85 m** |
| +Z | Denize doğru (güney). Ana bloğun güney cephesi = **z 17,18 m**, kanatların güney ucu = **z 34,35 m** |

Kontrol noktaları:
- Aks aralığı ≈ **6,375 m** (Aks 4 = 19,13 · Aks 7 = 38,18 · Aks 12 = 70,05)
- Değişen sergi halkasının merkezi ≈ **(28,65 ; 0 ; 6,15)**
- Güneybatı kanat: x 19,13–38,18 · Güneydoğu kanat: x 63,68–82,73
- Asma kat kotları: Dinlenme +4,00 · Tarih Öncesi +4,50 · Byzantion +5,00 · Konstantinopolis +5,50 · Bizans +6,00 · Osmanlı +6,50 · Cumhuriyet +7,00 · Günümüz +7,50

En kolay yol: Zemin kat planını (PDF ya da DWG) aks 1 ile kuzey cephenin kesiştiği köşe orijinde, X ekseni aks yönünde olacak şekilde yerleştirip modeli onun üstüne kurmak.

## 2. Dışa aktarma

- Biçim: **glTF Binary (.glb)**, dokular dosyanın içine gömülü
- **Draco sıkıştırma kapalı** olsun (site Draco çözücü yüklemiyor)
- Dosya boyutu tercihen **50 MB altında**: dokular en fazla 2K, tekrar eden objeler (sandalye, vitrin) instance olarak
- Işık ve kamera dışa aktarma: **kapalı** (siteninkiler kullanılıyor)

## 3. Malzeme adları

- Pencere camlarının malzeme adı **`cam`**, **`glass`**, **`pencere`** ya da **`window`** kelimelerinden birini içersin (örn. `cam_pencere`). Gece modunda bu camlar sıcak ışıkla yanar.
- Diğer malzemelerin adı serbest. PBR (Principled BSDF / Standard) malzemeler en iyi sonucu verir.

## 4. Siteye ekleme

1. Dosyayı `models/muze.glb` olarak site klasörüne koy.
2. `index.html` içinde şu satırı bul (3D kod artık bu dosyanın içinde):
   ```js
   window.MUSEUM_MODEL = null;
   ```
   ve şöyle değiştir:
   ```js
   window.MUSEUM_MODEL = 'models/muze.glb';
   ```
3. GitHub'a yükle. Model dosyası yalnızca site bir sunucudan (GitHub Pages, Render, Netlify) açıldığında yüklenir; `index.html`'e çift tıklayıp açınca tarayıcı güvenlik nedeniyle .glb dosyasını okumaz. Model açılmazsa site otomatik olarak plandan üretilen modelle açılır; tarayıcı konsolunda nedeni yazar.

Not: Deniz, ağaçlar, tepeler ve karşı kıyı siteden gelmeye devam eder. Bina, iç mekân, mobilyalar, asma kat, iskele ve vapur ise modelden gelmeli; plandan üretilen modelin bu parçaları model yüklenince gizlenir.
