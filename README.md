# Kanka Sıkıldım

Arkadaş ortamında, tek bir telefon veya cihaz üzerinden oynanan beş Türkçe parti oyunu.

Backend yok, hesap açma yok, internet bağlantısı gerektirmez — her şey tarayıcıda çalışır; oyuncu isimleri, ayarlar ve kategori seçimleri `localStorage` üzerinde saklanır.

---

## Özellikler

- **5 Parti Oyunu, 1.070 Oyun Kartı + 50 Ceza Kartı:** Doğrudan Türkçe günlük konuşma dilinde hazırlanmış özgün içerik havuzları.
- **Ortak Oyuncu Havuzu:** İsimler bir kere eklenir, tüm oyunlarda paylaşılır. Aktif oyun sırasında yanlışlıkla silmeyi önlemek için oyuncu listesi kilitlenir.
- **Oyun Bazlı Kategori Seçimi:** Çoklu deste seçimi, `Hepsi` / `Temizle` kısayolları, `Cesur` ve `+18` (NSFW) desteleri, oyun bazında hatırlanan tercihler.
- **Tekrar Etmeyen Deste Sistemi:** Aynı oturum boyunca çıkan soru, konu veya kelimeler yeniden gelmez; deste bittiğinde baştan karıştırma veya kategori değiştirme sorulur.
- **Esnek Ceza Sistemi:** Ayarlardan **Alkolsüz** (50 görev, itiraf, taklit, mesaj ve sosyal kartı), **Alkollü** (`1–3 yudum` / `1 shot` + istemeyenler için ceza kartı çekme) veya **Kapalı** seçilebilir.
- **Mobil Öncelikli Masa Tasarımı:** Tek elle dikey ekran kullanımına uygun büyük butonlar, Screen Wake Lock API ile oyun sırasında ekranın kapanmaması ve opsiyonel Web Audio / titreşim geri bildirimi.

---

## Oyunlar

| No | Oyun | Oyuncu | Deste & İçerik | Kısa Özet |
| :--- | :--- | :---: | :---: | :--- |
| **01** | **Kim Daha Olasıdır?** | 3+ | 7 deste · 245 soru | 3-2-1 geri sayım sonunda herkes aynı anda gruptaki şüphelisini işaret eder; gece sonunda en çok çıkana unvan verilir. |
| **02** | **Kategori Bombası** | 2+ | 7 deste · 210 konu | 20–60 sn arası gizli zamanlayıcı ve hızlanan tik-tak ile cihaz elden ele geçer; elinde patlayan ceza çeker. |
| **03** | **Casus** | 3–12 | 7 deste · 175 mekan | 1 veya 2 casus hariç herkes aynı mekanı görür. Süre sonunda oylama yapılır; yakalanan casusun son bir mekan tahmin hakkı vardır. |
| **04** | **Yasaklı Kelime** | 4+ | 8 deste · 280 kart | İki takım halinde hedef puan veya tur sayısına oynanır. Tur başına 3 pas hakkı vardır; yasak kelimeye basan -1 alır. |
| **05** | **İki Doğru Bir Yalan** | 3+ | 8 deste · 160 konu | Anlatıcı verilen konuda 2 doğru 1 yalan söyler. Grup bilirse grup +1 ve anlatıcıya ceza; kandırırsa anlatıcıya +1 puan yazılır. |

---

## Kurulum ve Geliştirme

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev

# Tip kontrolü ve üretim derlemesi
npm run build

# Üretim derlemesini yerelde önizle
npm run preview
```

---

## İçerik Ekleme

Tüm kart ve soru havuzları `src/data/<oyun>/<kategori>.json` dosyalarında tutulur. Her kayıt benzersiz bir `id` alanına sahiptir:

```text
src/data/
├── games.ts                   # Oyun tanımları, kurallar ve kategori meta verileri
├── penalties.json             # 50 alkolsüz ceza kartı (görev, itiraf, taklit, mesaj, sosyal)
├── collectCategoryItems.ts    # Ortak kategori birleştirici yardımcı
├── kim-daha-olasidir/*.json   # { id, text }[]
├── kategori-bombasi/*.json    # { id, topic }[]
├── casus/*.json               # { id, location }[]
├── yasakli-kelime/*.json      # { id, word, forbidden: string[5] }[]
└── iki-dogru-bir-yalan/*.json # { id, topic }[]
```

Yeni soru veya kart eklemek için ilgili kategori JSON dosyasına benzersiz `id` ile yeni bir nesne eklemen yeterlidir.

---

## Teknoloji Yığını ve Yayınlama

- **Arayüz:** React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), React Router v7
- **Paketleme:** Vite 6
- **Mimari Dokümanı:** Detaylı modül sözleşmeleri için [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- **Vercel Deploy:** Depo kökündeki [`vercel.json`](./vercel.json) SPA yönlendirmesi ile doğrudan Vercel'e deploy edilebilir (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
