# Kanka Sıkıldım — Mimari ve Tasarım Belgesi

## 1. Genel Bakış
**Kanka Sıkıldım**, arkadaş ortamında tek bir telefon veya cihaz üzerinden, sunucusuz (tamamen tarayıcıda) oynanan 8 Türkçe parti oyunundan oluşan bir web uygulamasıdır. Tüm oyun verileri, oyuncu listesi, özel desteler ve kullanıcı tercihleri istemci tarafında yaşar; backend, kullanıcı hesabı veya uzak veritabanı yoktur.

## 2. Teknoloji Yığını, Yönlendirme ve PWA
- **Çatı:** React 19 (`react`, `react-dom`) + TypeScript (`~5.7.0`)
- **Derleme & Geliştirme:** Vite 6 (`vite`, `@vitejs/plugin-react`), Vercel SPA yönlendirmesi (`vercel.json`)
- **Stil & Hareket:** Tailwind CSS v4 (`@tailwindcss/vite`), CSS custom properties (`src/styles/tokens.css`), `motion` (`motion/react`)
- **Çevrimdışı / PWA:** `public/manifest.webmanifest`, `index.html` PWA meta etiketleri ve yalnızca üretim derlemesinde (`import.meta.env.PROD`) `src/main.tsx` tarafından kaydedilen `public/sw.js` (`ks-static-v1` önbelleği).
- **Rotalar (`src/App.tsx`):**
  - `/` → `HomePage`
  - `/oyun/:gameId` → `GameFlowPage`
  - `*` → `<Navigate to="/" replace />`

## 3. Uygulama Kabuğu ve Durum Yönetimi
- **`src/context/AppContext.tsx`**: Uygulama genelindeki paylaşılan durumu yönetir:
  - Ortak oyuncu havuzu (`players`, `playersRef` ile senkron güncelleme; `movePlayer` ile yukarı/aşağı sıralama): `trim().toLocaleLowerCase('tr-TR')` normalize eşleşmesiyle tekrar engeli ve 24 karakter sınırı.
  - Ayarlar (`settings`: `soundEnabled` varsayılan `false`, `vibrationEnabled` varsayılan `true`, `penaltyMode` varsayılan `'sober'`, `tableTheme` varsayılan `'club'` — `'club' | 'bordeaux' | 'daylight'`).
  - Oyun bazlı kategori seçimi (`selectedCategoriesByGame` + `getSelectedCategories`, `setSelectedCategories`): İlk kurulumda boş dizi (`[]`) döndürür; hem yerleşik kategorileri hem kart içeren özel desteleri `useMemo` ile referans kararlı tutar.
  - Özel desteler (`customDecks`, `getCustomDecksForGame`, `createCustomDeck`, `deleteCustomDeck`, `addCustomCard`, `removeCustomCard`): Her oyun için yerel özel deste ve kart ekleme/silme sağlar; silme sırasında kategori seçim haritasını da temizler.
  - Oyun kilidi (`isGameActive`, `setIsGameActive`): `GameFlowPage` `'play'` adımındayken `true` yapılır; `SettingsSheet` ve `PlayersSheet` üzerinden aktif oyun ortasında oyuncu düzenlemeyi kilitler.
  - Ceza sistemi (`activePenalty`, `openPenalty`, `switchPenaltyToSoberCard`, `drawAnotherSoberPenalty`, `closePenalty`): Alkolsüz ceza kartları `src/data/penalties.json` içindeki 50 karttan (`görev`, `itiraf`, `taklit`, `mesaj`, `sosyal`) oturum içi tekrar etmeyecek şekilde çekilir. Alkollü modda `1–3 YUDUM İÇ` veya miktar `1` ise `%45` olasılıkla `1 SHOT AT` üretilir; oyuncu isterse alkolsüz ceza kartına geçebilir.
- **`src/lib/storage.ts`**: `getLocalStorage()` üzerinden `window.localStorage` erişimini de `try/catch` içine alır (`ks_players_v1`, `ks_settings_v1`, `ks_categories_v2`, `ks_custom_decks_v1`).
- **`src/pages/GameFlowPage.tsx`**: 3 adımlı akış (`players` → `categories` → `play`), tekil `ksPlayGuard` geçmiş koruyucusu, hedefe duyarlı `ExitConfirmModal`, `HowToPlayModal`, `useWakeLock(step === 'play')` ve herhangi bir modal/pencere açıldığında sayaçlı oyunlara iletilen `isPausedByModal` bayrağı.

## 4. Ortak Altyapı Modülleri
- **`src/lib/deck.ts` (`useDeck`)**: Fisher-Yates karıştırma (`shuffleArray`), modül düzeyi bellek içi `sessionUsedByDeck` haritası ve `prevSignatureRef`/`cursorRef` koruması; modal veya ayar açılıp kapandığında aktif desteyi sıfırlamaz. Deste bittiğinde `DeckExhaustedCard` yeniden karıştırma, kategori değişimi veya ikincil aksiyon sunar.
- **`src/lib/feedback.ts` & `src/components/AppShell.tsx`**: Web Audio API ile sentetik sesler (`suspended` ve iOS Safari `'interrupted'` durumlarını toparlar, ilk dokunuşta `unlockAudioContext()` tetikler) ve `navigator.vibrate` dokunsal geri bildirimi. `AppShell` ayrıca `document.documentElement.dataset.theme` ile `meta[name="theme-color"]` değerlerini aktif `tableTheme` ile senkronize eder.
- **`src/hooks/useWakeLock.ts`**: `navigator.wakeLock.request('screen')` ile oyun sırasında ekranı açık tutar; unmount sırasında bekleyen kilit çözülürse `release()` çağırır.

## 5. Görsel Sistem ve Kart Anatomisi
- **3 Masa Teması (`src/styles/tokens.css`, `src/styles/card-patterns.css`)**:
  - `club`: Şişe yeşili-mürekkep (`#0D1112`), pirinç (`#CFA95E`), kemik kâğıdı (`#F6F0E4`).
  - `bordeaux`: Bordo meyhane (`#150C0E`), sıcak altın pirinç (`#E0B86A`).
  - `daylight`: Gündüz parşömen kâğıdı (`#EFE9DD`), koyu mürekkep metin (`#171614`), antika pirinç (`#9A6B1F`).
- **Geometrik Baskı Yüzeyleri (`src/styles/card-patterns.css`)**: Masa dokusu (`.surface-table`) her tema için uyarlanmış baklava kafesi SVG deseni içerir; 8 oyun + `nsfw` + `penalty` için 10 ayrı geometrik kart çerçevesi `GameCard.tsx` `FRAME_CLASS` üzerinden paylaşılır.
- **Kart ve Özel Deste Bileşenleri**:
  - `src/components/GameCard.tsx`: Deste yığını, geometrik dış çerçeve, yan bilet koçanı çentikleri, sol üst ve ters sağ alt köşe indeksleri (`01 ◆`..`08 ◆`, `+18 ◆`, `CZ ◆`), yuvarlak kategori etiketi ve alt şerit.
  - `src/components/FlipCard.tsx`: `cornerCode` ve `footerLabel` prop'larıyla hem `CasusGame` (`03`) hem `YakinKelimeGame` (`08`) tarafından paylaşılan çift yönlü gizli kart.
  - `src/components/CustomDeckModal.tsx` & `src/components/CategoryPicker.tsx`: Oyun tipine göre uyarlanan (`yasakli-kelime`, `dogruluk-cesaret`, `yakin-kelime`, tek metinli oyunlar) özel deste/kart oluşturucu.
- **Ana Sayfa (`src/pages/HomePage.tsx`)**: Masaüstünde sol sabit kulüp masası + yelpaze 3'lü deste önizlemesi, sağda `"Kararsızım, oyun seç"` rastgele seçici ve 2 kart yığınlı mini deste ikonlu 8 oyun listesi; mobilde 3 kartlı mini yelpaze ve altta `Oyuncular` / `Ceza: ...` / `Ayarlar` başparmak kontrol çubuğu.

## 6. Veri Sözleşmeleri ve Oyun Modülleri
Tüm yerleşik oyun verileri `src/data/<oyun>/<kategori>.json` dosyalarında tutulur; `src/data/collectCategoryItems.ts` hem yerleşik kategorileri hem `CustomDeck` kartlarını birleştirir.

- **JSON Şemaları (1.520 yerleşik oyun kartı + 50 ceza kartı):**
  - `kim-daha-olasidir`: `{ id, text }[]` (7 kategori, 245 soru)
  - `kategori-bombasi`: `{ id, topic }[]` (7 kategori, 210 konu)
  - `casus`: `{ id, location }[]` (7 kategori, 175 mekan/durum)
  - `yasakli-kelime`: `{ id, word, forbidden: string[5] }[]` (8 kategori, 280 kart)
  - `iki-dogru-bir-yalan`: `{ id, topic }[]` (8 kategori, 160 konu)
  - `ben-hic-yapmadim`: `{ id, text }[]` (6 kategori, 150 kart)
  - `dogruluk-cesaret`: `{ id, type: 'truth' | 'dare', text }[]` (5 kategori, 150 kart)
  - `yakin-kelime`: `{ id, civilian, spy }[]` (6 kategori, 150 çift)
  - `penalties.json`: `{ id, text, tag: 'görev' | 'itiraf' | 'taklit' | 'mesaj' | 'sosyal' }[]` (50 kart)

- **Oyunlar:**
  1. **01 — Kim Daha Olasıdır? (`KimDahaOlasidirGame.tsx`)**: Min. 3 oyuncu. 3-2-1 geri sayım → "Gösterin" → `completedRounds` sayacı, eşit birincilikte ortak unvan, deste bitince sıralamaya geçiş.
  2. **02 — Kategori Bombası (`KategoriBombasiGame.tsx`)**: Min. 2 oyuncu. 20–60 sn gizli zamanlayıcı (`remainingMsRef` ile `isPausedByModal` duraklatması), hızlanan tik-tak, "İtiraz" ve aktif deste çerçeveli sonuç kartı.
  3. **03 — Casus (`CasusGame.tsx`)**: 3–12 oyuncu, 1 veya 2 casus, opsiyonel `"Casuslar birbirini görsün"` ayarı, 1. casus yakalanınca `spyCaughtContinue` ara adımı ve devam oylaması, rol sızdırmayan deste çerçevesi, `isPausedByModal` ile duraklayan tartışma sayacı.
  4. **04 — Yasaklı Kelime (`YasakliKelimeGame.tsx`)**: Min. 4 oyuncu (2 takım). Hedef puan / tur sayısı modu, 3 pas hakkı, `bothPlayedEqualTurns` eşit tur uzatması, `"Beraberlik uzatması"` rozeti ve `isPausedByModal` sayaç duraklatması.
  5. **05 — İki Doğru Bir Yalan (`IkiDogruBirYalanGame.tsx`)**: Min. 3 oyuncu. Sırayla konu seçimi (`deck.remaining` görünür) → "Yalanı açıklamaya geç" → grup bilirse `groupScore +1` ve anlatıcıya ceza, kandırırsa anlatıcıya `+1`.
  6. **06 — Ben Hiç Yapmadım (`BenHicYapmadimGame.tsx`)**: Min. 2 oyuncu. 5 parmak can sistemi, geri alınabilir parmak dokunuşu, 0'a düşenlere/yapanlara ceza ve sıralama ekranı.
  7. **07 — Doğruluk mu Cesaret mi? (`DogrulukCesaretGame.tsx`)**: Min. 2 oyuncu. Sırayla veya rastgele oyuncu seçimi, ayrı `truth` / `dare` desteleri, pas geçince ceza ve `D / C` skor tablosu.
  8. **08 — Yakın Kelime (`YakinKelimeGame.tsx`)**: 3–12 oyuncu, 1 veya 2 yakın kelimeli oyuncu. `FlipCard` üzerinde rolünü belli etmeden kelime gösterimi, karışık ipucu sırası, eleme açıklaması ve finalde iki kelimenin açılması.
