# İstanbul Zaman Müzesi · Beykoz Kundura

İç mimarlık bitirme projesi için hazırlanmış müze web sitesi.

- **3B rampa turu:** Kaydırdıkça kamera, zemin kat planından modellenen mekânda rampalar boyunca ilerler (Karşılama → Dijital Alan → Değişen Sergi spiral rampası → Kalıcı Sergi topografya maketi → Görünür Depo → Atölye & Jüri → Kafe & İskele).
- **Render Galerisi:** 3B sahneden tarayıcıda üretilen yüksek çözünürlüklü görüntüler.
- **Sergiler, etkinlik takvimi, interaktif zemin kat planı, ziyaret bilgileri.**
- **Online bilet (prototip):** tarih/saat, bilet türleri, atölye ekleme, e-bilet. Ödeme simülasyondur; kart bilgisi istenmez.

Teknoloji: HTML, CSS, JavaScript, [three.js](https://threejs.org) (CDN üzerinden). Derleme adımı yoktur.

## Yerelde çalıştırma

```bash
node tools/serve.mjs
```

Ardından `http://localhost:5173` adresini açın. (`index.html` dosyaya çift tıklanarak açıldığında 3B tur çalışmaz; bir sunucu gerekir.)
