# Kanka Sıkıldım — Mimari ve Tasarım Belgesi

## 1. Genel Bakış
**Kanka Sıkıldım**, arkadaş ortamında tek bir telefon veya cihaz üzerinden, sunucusuz (tamamen tarayıcıda) oynanan Türkçe parti oyunları web uygulamasıdır. Tüm oyun verileri, oyuncu listesi ve kullanıcı tercihleri istemci tarafında yaşar; backend, kullanıcı hesabı veya uzak veritabanı yoktur.

## 2. Teknoloji Yığını ve Yönlendirme
- **Çatı:** React 19 (`react`, `react-dom`) + TypeScript (`~5.7.0`)
- **Derleme & Geliştirme:** Vite 6 (`vite`, `@vitejs/plugin-react`), Vercel SPA yönlendirmesi (`vercel.json`)
- **Stil & Hareket:** Tailwind CSS v4 (`@tailwindcss/vite`), CSS custom properties (`src/styles/tokens.css`), `motion` (`motion/react`)
- **Rotalar (`src/App.tsx`):**
  - `/` → `HomePage`
  - `/oyun/:gameId` → `GameFlowPage`
  - `*` → `<Navigate to="/" replace />`

## 3. Uygulama Kabuğu ve Durum Yönetimi
- **`src/context/AppContext.tsx`**: Uygulama genelindeki paylaşılan durumu yönetir:
  - Ortak oyuncu havuzu (`players`, `playersRef` ile senkron güncelleme): `trim().toLocaleLowerCase('tr-TR')` normalize eşleşmesiyle tekrar engeli ve 24 karakter sınırı.
  - Ayarlar (`settings`: `soundEnabled` varsayılan `false`, `vibrationEnabled` varsayılan `true`, `penaltyMode` varsayılan `'sober'` — `'alcohol' | 'sober' | 'off'`).
  - Oyun bazlı kategori seçimi (`selectedCategoriesByGame` + `getSelectedCategories`, `setSelectedCategories`): İlk kurulumda boş dizi (`[]`) döndürür; `useMemo` ile referans kararlıdır ve seçim yapıldıkça `localStorage`'a yazılır.
  - Oyun kilidi (`isGameActive`, `setIsGameActive`): `GameFlowPage` `'play'` adımındayken `true` yapılır; `SettingsSheet` ve `PlayersSheet` üzerinden aktif oyun ortasında oyuncu ekleme/silmeyi kilitler.
  - Ceza sistemi (`activePenalty`, `openPenalty`, `switchPenaltyToSoberCard`, `drawAnotherSoberPenalty`, `closePenalty`): Alkolsüz ceza kartları `src/data/penalties.json` içindeki 50 karttan (`görev`, `itiraf`, `taklit`, `mesaj`, `sosyal`) oturum içi tekrar etmeyecek şekilde çekilir. Alkollü modda `1–3 YUDUM İÇ` veya miktar `1` ise `%45` olasılıkla `1 SHOT AT` üretilir; oyuncu isterse alkolsüz ceza kartına geçebilir.
- **`src/lib/storage.ts`**: `getLocalStorage()` üzerinden `window.localStorage` erişimini de `try/catch` içine alır (`ks_players_v1`, `ks_settings_v1`, `ks_categories_v2`). `loadCategorySelections` her oyun anahtarı için değerin `string[]` olduğunu doğrular.
- **`src/pages/GameFlowPage.tsx`**: 3 adımlı akış (`players` → `categories` → `play`), tekil `ksPlayGuard` geçmiş koruyucusu ve hedefe duyarlı `ExitConfirmModal` (`'back'` kategorilere, `'home'` ana sayfaya temiz çıkış yapar), `HowToPlayModal` ve `useWakeLock(step === 'play')`.

## 4. Ortak Altyapı Modülleri
- **`src/lib/deck.ts` (`useDeck`)**: Fisher-Yates karıştırma (`shuffleArray`), modül düzeyi bellek içi `sessionUsedByDeck` haritası (sayfa yenilenene kadar oyun bazlı tekrar önleme) ve `prevSignatureRef`/`cursorRef` koruması; modal veya ayar açılıp kapandığında aktif desteyi sıfırlamaz. Deste bittiğinde `DeckExhaustedCard` yeniden karıştırma, kategori değişimi veya opsiyonel ikincil aksiyon sunar.
- **`src/lib/feedback.ts` & `src/components/AppShell.tsx`**: Web Audio API ile sentetik sesler (`suspended` ve iOS Safari `'interrupted'` durumlarını toparlar, ses açıksa ilk kullanıcı dokunuşunda `unlockAudioContext()` tetikler) ve `navigator.vibrate` dokunsal geri bildirimi (desteklemeyen tarayıcılarda `SettingsSheet` titreşim anahtarı devre dışı gösterilir).
- **`src/hooks/useWakeLock.ts`**: `navigator.wakeLock.request('screen')` ile oyun sırasında ekranı açık tutar; unmount sırasında bekleyen kilit çözülürse sızıntıyı önlemek için hemen `release()` çağırır.

## 5. Görsel Sistem ve Kart Anatomisi
- **Tema Tokenları (`src/styles/tokens.css`, `index.html`)**: Şişe yeşili-mürekkep masa rampası (`#0D1112`–`#242E32`), kemik kâğıdı yüzeyi (`#F6F0E4`), ana vurgu (`#E24D2E`), pirinç baskı vurgusu (`--brass: #CFA95E`) ve 3 font ailesi (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`).
- **Geometrik Baskı Yüzeyleri (`src/styles/card-patterns.css`)**: Masa yüzeyi (`.surface-table`) için baklava kafes SVG deseni; oyunlar ve ceza adisyonu için ayrı SVG geometrik kart çerçeveleri (`FRAME_CLASS` tek merkezden `GameCard.tsx` üzerinden paylaşılır) ve 3D kart çevirme CSS sahnesi.
- **Kart Bileşenleri**:
  - `src/components/GameCard.tsx`: Deste yığını arka katmanları, geometrik dış çerçeve, kemik kâğıdı iç yüzey, yan bilet koçanı çentikleri, sol üst ve 180° ters sağ alt köşe indeksleri (`01 ◆`..`05 ◆`, `+18 ◆`, `CZ ◆`), yuvarlak kategori etiketi ve alt şerit.
  - `src/components/FlipCard.tsx`: Ön yüzde pirinç çift çerçeveli & köşe L-köşebentli kapalı kart (`GİZLİ KART · 03`), arka yüzde `backVariant` ile uyumlu (`03 ◆` veya `+18 ◆`) açılan mekan/rol kartı.
- **Ana Sayfa (`src/pages/HomePage.tsx`)**: Masaüstünde sol sabit kulüp masası + yelpaze 3'lü deste önizlemesi, sağda 2 kart yığınlı mini deste ikonlu 5 oyun listesi; mobilde 3 kartlı mini yelpaze ve altta `Oyuncular` / `Ceza: ...` / `Ayarlar` başparmak kontrol çubuğu.

## 6. Veri Sözleşmeleri ve Oyun Modülleri
Tüm oyun verileri `src/data/<oyun>/<kategori>.json` dosyalarında tutulur ve `src/data/collectCategoryItems.ts` yardımcısıyla yüklenir. Her kayıt benzersiz `id` taşır. `CategoryPicker` üzerinde `isSpicy` desteleri `· Cesur`, yetişkin desteleri yalnızca `+18` rozeti taşır (ek onay penceresi açmaz).

- **JSON Şemaları:**
  - `kim-daha-olasidir`: `{ id: string, text: string }[]` (7 kategori, 245 soru)
  - `kategori-bombasi`: `{ id: string, topic: string }[]` (7 kategori, 210 konu)
  - `casus`: `{ id: string, location: string }[]` (7 kategori, 175 mekan/durum)
  - `yasakli-kelime`: `{ id: string, word: string, forbidden: string[5] }[]` (8 kategori, 280 kart)
  - `iki-dogru-bir-yalan`: `{ id: string, topic: string }[]` (8 kategori, 160 konu)
  - `penalties.json`: `{ id: string, text: string, tag: 'görev' | 'itiraf' | 'taklit' | 'mesaj' | 'sosyal' }[]` (50 kart)

- **Oyunlar:**
  1. **01 — Kim Daha Olasıdır? (`KimDahaOlasidirGame.tsx`)**: Min. 3 oyuncu. 3-2-1 geri sayım → "Gösterin" → en çok seçilene +1 puan (tamamlanan turlar `completedRounds` ile takip edilir) → eşit birincilikte ortak unvan, deste bitince sıralamaya geçiş.
  2. **02 — Kategori Bombası (`KategoriBombasiGame.tsx`)**: Min. 2 oyuncu. 20–60 sn gizli zamanlayıcı (`playersRef` ile korunur), hızlanan tik-tak (`>=180ms` taban), "Verdim, sıradaki" ve "İtiraz" akışı, patlama sayacı ve aktif deste çerçeveli sonuç kartı.
  3. **03 — Casus (`CasusGame.tsx`)**: 3–12 oyuncu, 1 veya 2 casus (2 casus birbirini bilmez; bir casus yakalanırsa son tahmin hakkı açılır). Rol ne olursa olsun deste çerçevesi sızdırılmaz (`casus` veya `nsfw`); tartışma sayacı `Date.now()` tabanlı çalışır.
  4. **04 — Yasaklı Kelime (`YasakliKelimeGame.tsx`)**: Min. 4 oyuncu (2 takım). Hedef puan (`15/25/35`) veya tur sayısı (`2/3/4`) modu, tur başına 3 pas hakkı, `bothPlayedEqualTurns` eşit tur uzatma kuralı, `"Beraberlik uzatması"` uyarısı ve maç sonunda kaybeden takıma ceza.
  5. **05 — İki Doğru Bir Yalan (`IkiDogruBirYalanGame.tsx`)**: Min. 3 oyuncu. Sırayla konu seçimi (`deck.remaining` görünür) → "Yalanı açıklamaya geç" → grup doğru bilirse tekil `groupScore +1` ve anlatıcıya ceza, kandırırsa anlatıcıya `+1`.
