# Kanka Sıkıldım

Arkadaş ortamında, tek bir telefon veya cihaz üzerinden oynanan sekiz Türkçe parti oyunu.

Backend yok, hesap açma yok — her şey tarayıcıda çalışır; oyuncu isimleri, ayarlar, kategori seçimleri ve özel desteler `localStorage` üzerinde saklanır. PWA desteği sayesinde ana ekrana eklenip çevrimdışı da oynanabilir.

---

## Özellikler

- **8 Parti Oyunu, 1.520 Oyun Kartı + 50 Ceza Kartı:** Günlük Türkçe konuşma dilinde hazırlanmış özgün içerik havuzları.
- **Kendi Desteni Oluştur (`Özel Deste`):** Her oyunun kendi formatına göre (`tek metin`, `tabu 1+5 kelime`, `doğruluk/cesaret`, `yakın kelime çifti`) özel deste ekleyip standart destelerle karıştırarak oynama.
- **Ortak Oyuncu Havuzu ve Sıra Yönetimi:** İsimler bir kere eklenir, tüm oyunlarda paylaşılır ve yukarı/aşağı oklarıyla oturuş sırasına göre dizilebilir. Aktif oyun sırasında liste kilitlenir.
- **3 Masa Teması:** Ayarlardan **Kulüp** (şişe yeşili-mürekkep), **Meyhane** (bordo) ve **Gündüz** (açık parşömen kâğıt) temaları arasında tek tıkla geçiş.
- **Kararsızım, Oyun Seç:** Ana sayfada masadaki kişi sayısına uyan oyunlardan rastgele birini seçip doğrudan başlatır.
- **Tekrar Etmeyen Deste & Otomatik Sayaç Duraklatma:** Aynı oturum boyunca çıkan kartlar tekrar gelmez; sayaçlı oyunlarda herhangi bir pencere açıldığında süre otomatik duraklatılır.
- **Esnek Ceza Sistemi:** **Alkolsüz** (50 görev, itiraf, taklit, mesaj ve sosyal kartı), **Alkollü** (`1–3 yudum` / `1 shot` + istemeyenler için ceza kartı çekme) veya **Kapalı** modları.
- **Çevrimdışı / PWA & Mobil Öncelikli:** `manifest.webmanifest` + Service Worker önbelleklemesi, Screen Wake Lock API ile ekranın kapanmaması ve opsiyonel Web Audio / titreşim geri bildirimi.

---

## Oyunlar

| No | Oyun | Oyuncu | Deste & İçerik | Kısa Özet |
| :--- | :--- | :---: | :---: | :--- |
| **01** | **Kim Daha Olasıdır?** | 3+ | 7 deste · 245 soru | 3-2-1 geri sayım sonunda herkes aynı anda gruptaki şüphelisini işaret eder; gece sonunda en çok çıkana unvan verilir. |
| **02** | **Kategori Bombası** | 2+ | 7 deste · 210 konu | 20–60 sn arası gizli zamanlayıcı ve hızlanan tik-tak ile cihaz elden ele geçer; elinde patlayan ceza çeker. |
| **03** | **Casus** | 3–12 | 7 deste · 175 mekan | 1 veya 2 casus hariç herkes aynı mekanı görür. 2 casus birbirini görebilir; yakalanan son casustan sonra mekan tahmin hakkı açılır. |
| **04** | **Yasaklı Kelime** | 4+ | 8 deste · 280 kart | İki takım halinde hedef puan veya tur sayısına oynanır. Tur başına 3 pas hakkı vardır; yasak kelimeye basan -1 alır. |
| **05** | **İki Doğru Bir Yalan** | 3+ | 8 deste · 160 konu | Anlatıcı verilen konuda 2 doğru 1 yalan söyler. Grup bilirse grup +1 ve anlatıcıya ceza; kandırırsa anlatıcıya +1 puan yazılır. |
| **06** | **Ben Hiç Yapmadım** | 2+ | 6 deste · 150 kart | Herkes 5 parmakla başlar; ekrandaki itirafı yapanlar parmak indirir, 5 parmağı bitenlere ceza kesilir. |
| **07** | **Doğruluk mu Cesaret mi?** | 2+ | 5 deste · 150 kart | Sıradaki (veya rastgele seçilen) oyuncu Doğruluk ya da Cesaret seçer; yapmayan ceza adisyonunu öder. |
| **08** | **Yakın Kelime** | 3–12 | 6 deste · 150 çift | Herkese aynı kelime, aradaki 1–2 kişiye yakın başka bir kelime gelir; kimse casus olduğunu bilmeden tek kelime ipucuyla yakalar. |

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
├── games.ts                   # 8 oyun tanımı, kurallar ve kategori meta verileri
├── penalties.json             # 50 alkolsüz ceza kartı (görev, itiraf, taklit, mesaj, sosyal)
├── collectCategoryItems.ts    # Ortak kategori ve özel deste birleştirici yardımcı
├── kim-daha-olasidir/*.json   # { id, text }[]
├── kategori-bombasi/*.json    # { id, topic }[]
├── casus/*.json               # { id, location }[]
├── yasakli-kelime/*.json      # { id, word, forbidden: string[5] }[]
├── iki-dogru-bir-yalan/*.json # { id, topic }[]
├── ben-hic-yapmadim/*.json    # { id, text }[]
├── dogruluk-cesaret/*.json    # { id, type: 'truth' | 'dare', text }[]
└── yakin-kelime/*.json        # { id, civilian, spy }[]
```

Yeni soru veya kart eklemek için ilgili kategori JSON dosyasına benzersiz `id` ile yeni bir nesne ekleyebilir ya da doğrudan uygulama içindeki **Özel deste oluştur** penceresini kullanabilirsin.

---

## Teknoloji Yığını ve Yayınlama

- **Arayüz:** React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), React Router v7
- **Paketleme & Çevrimdışı:** Vite 6, `public/manifest.webmanifest`, `public/sw.js`
- **Mimari Dokümanı:** Detaylı modül sözleşmeleri için [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- **Vercel Deploy:** Depo kökündeki [`vercel.json`](./vercel.json) SPA yönlendirmesi ile doğrudan Vercel'e deploy edilebilir (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
