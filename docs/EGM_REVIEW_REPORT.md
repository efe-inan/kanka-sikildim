# Kanka Sıkıldım — EGM (Elephant-Goldfish Model) İnceleme Raporu

**Tarih:** 2026-12-13  
**Kapsam:** [ARCHITECTURE.md](file:///c:/Users/Efe/Desktop/Yazılım/Vibe%20Coding/kankasikildim/docs/ARCHITECTURE.md) ve `src/` altındaki tüm kaynak dosyalar  
**Katılan Goldfish İncelemecileri (bağımsız / sıfır geçmiş bağlamı):** `egm-zoom-out`, `egm-design`, `egm-codebase-details`, `egm-comprehension`

---

## Özet Tablo

| Önem | Bulgu Sayısı | Kısa Özet |
| --- | :---: | --- |
| **Kritik / Engelleyici** | 4 | Deste sıfırlayan kararsız dizi referansı, oyun içi oyuncu kilidinin olmaması, `localStorage` getter/tip çökme riski, `popstate` geçmiş sızıntısı |
| **Yüksek / Majör** | 5 | Casus 2-casus & rol sızdıran çerçeve & zamanlayıcı sorunları, kural-kod çelişkileri ve asimetrik uzatma, Kim Daha Olasıdır sıralama/tur sayacı hatası, iOS ses & WakeLock sızıntısı, UI/modal/veri kod tekrarları |
| **Orta** | 4 | Tanımsız `--game-*` tokenları ve ölü stiller, mobil başlık kırpılması ve belirsiz etiketler, `useDeck`/`AppContext` gereksiz yeniden hesaplama, doküman-kod sapmaları |
| **Düşük / Cila** | 1 | Arama boş durumu, sabit patlama çerçevesi, eksik `placeholder`, iOS titreşim anahtarı |

---

## Kritik / Engelleyici Bulgular

### 1. `getSelectedCategories` + `useDeck` oyun ortasında desteyi sıfırlıyor
- **Dosyalar:** `src/context/AppContext.tsx:151-161`, `src/pages/GameFlowPage.tsx:86`, `src/lib/deck.ts:38-43`, tüm oyun bileşenleri
- **Sorun:** `getSelectedCategories(gameId)` her render'da `saved.filter(...)` ile yeni bir dizi referansı döndürüyor. Oyun sırasında `HowToPlayModal`, `ExitConfirmModal`, `SettingsSheet` açıldığında veya ayar değiştiğinde `GameFlowPage` yeniden render oluyor; oyunlardaki `useMemo` yeni `pool` dizisi üretiyor; `useDeck` `useEffect` bağımlılığında `items` bulunduğu için deste imleci `0`'a dönüp kalan kartları yeniden karıştırıyor (aktif soru/konu/kelime oyuncunun gözü önünde değişiyor).
- **Önerilen Düzeltme:** `AppContext` içinde oyun bazlı kategori dizilerini `useMemo` ile referans kararlı hale getirin; `src/lib/deck.ts` içindeki `useEffect` bağımlılığını ham `items` referansı yerine `[signature, deckKey]` ile sınırlayın.

### 2. Oyun ortasında `SettingsSheet → Oyuncular` üzerinden oyuncu silme/düzenleme kilidi yok
- **Dosyalar:** `src/components/TopBar.tsx:111-121`, `src/components/SettingsSheet.tsx:155-166`, `src/components/PlayersSheet.tsx:55`, tüm oyun bileşenleri
- **Sorun:** Aktif oyunda üst çubuktan `Ayarlar → Oyuncular` açılıp oyuncular silinebiliyor veya düzenlenebiliyor. Tüm oyuncular silinirse `KimDahaOlasidirGame`, `KategoriBombasiGame` ve `IkiDogruBirYalanGame` `% 0` ile `NaN` indeksine düşüyor. `KategoriBombasiGame.tsx:99` `players` dizisini bomba zamanlayıcısı `useEffect` bağımlılığında tuttuğu için aktif turda oyuncu eklemek/düzenlemek bombayı sıfırdan başlatıyor; `CasusGame` kart dağıtımında indeks kayıyor; `YasakliKelimeGame` takım üyeleri 2'nin altına inebiliyor.
- **Önerilen Düzeltme:** `step === 'play'` sırasında oyuncu ekleme/silmeyi kilitleyin (veya oyun başlarken oyuncu listesinin anlık kopyasını alın) ve `KategoriBombasiGame` zamanlayıcı `useEffect`'inden `players` bağımlılığını çıkarıp `useRef` üzerinden okuyun.

### 3. `window.localStorage` erişimi `try/catch` dışında kalıyor ve tip doğrulaması eksik
- **Dosyalar:** `src/lib/storage.ts:37, 49, 54, 70, 77, 81, 85`, `src/context/AppContext.tsx:62-64, 158`
- **Sorun:** `safeReadJson` / `safeWriteJson` içinde `try/catch` olmasına rağmen `window.localStorage` özelliği çağrı yerinde (`try/catch` dışında) okunuyor. DOM depolaması engellenen tarayıcılarda/WebView'lerde yalnızca `window.localStorage` okumak bile `SecurityError` fırlatıp `AppProvider`'ı açılışta çökertebilir. Ayrıca `loadCategorySelections` (`storage.ts:81`) değerlerin dizi olup olmadığını doğrulamadığı için bozuk veri `saved.filter is not a function` hatası verir.
- **Önerilen Düzeltme:** `window.localStorage` erişimini `try/catch` içindeki tek bir `getStorage()` yardımcısına taşıyın ve `loadCategorySelections` içinde her değerin `string[]` olduğunu doğrulayın.

### 4. `GameFlowPage` `popstate` koruyucusu tarayıcı geçmişini bozuyor
- **Dosyalar:** `src/pages/GameFlowPage.tsx:57-78, 105-114, 138`
- **Sorun:** `play` adımına girilince `{ ksPlayGuard: true }` geçmişe ekleniyor, ancak kullanıcı çıkış onayında `"Çık"` dediğinde (`setStep('categories')` veya `navigate('/', { replace: true })`) ekstra geçmiş kaydı temizlenmiyor. Sonuç olarak kategorilere dönünce tarayıcı Geri tuşu sahte bir geçmiş kaydına takılıyor; ana sayfaya dönünce Geri tuşu tekrar oyuna atabiliyor; arka arkaya hızlı geri kaydırmada mükerrer kayıt birikiyor ve `DeckExhaustedCard` üzerindeki `"Kategorileri değiştir"` çıkışı onay/geçmiş temizliği yapmıyor.
- **Önerilen Düzeltme:** Koruma kaydını tekilleştirin, çıkış onaylandığında geçmişi tutarlı temizleyin (veya React Router data router `useBlocker` kullanın) ve `DeckExhaustedCard` çıkışını da aynı temizliğe bağlayın.

---

## Yüksek / Majör Bulgular

### 5. `CasusGame`: 2 Casus kural eksikliği, rol sızdıran kart çerçevesi ve saniyede bir sıfırlanan sayaç
- **Dosyalar:** `src/games/CasusGame.tsx:56-71, 85-86, 121-151, 176-180, 415-566`, `src/components/FlipCard.tsx:31, 84-87`
- **Sorun:**
  - **2 Casus modu yarım:** 4+ oyuncuda `2 casus` seçilebiliyor ama oylama ekranı yalnızca 1 şüpheli seçtiriyor (`votedSuspectId`). İki casustan biri yakalanınca diğeri aranmadan tur bitiyor; masum seçilirse iki casus birden kazanıyor ve casuslar kart dağıtımında birbirinden haberdar edilmiyor.
  - **Çerçeve renk sızıntısı:** Normal kategorilerde siviller mavi (`casus`) çerçeve alırken casus bordo (`nsfw`) çerçeve alıyor (`CasusGame.tsx:176-180`). Yan gözle veya ekran yansımasından bordo çerçeveyi gören casusu anında anlıyor. (`FlipCard.tsx:101, 108` ise arka yüzde hâlâ sabit `03 ◆` gösteriyor.)
  - **Zamanlayıcı ve `StrictMode`:** `secondsLeft` `useEffect` bağımlılığında olduğu için `setInterval` her saniye silinip yeniden kuruluyor (zaman kayması) ve `setSecondsLeft` güncellerken içinden `playBoomFeedback` çağrılıyor.
  - **Kart kesilmesi:** `FlipCard` arka yüzü `position: absolute; inset: 0` olduğu için yüksekliği ön yüze bağımlı; 320px dar ekranda taşma riski var.
- **Önerilen Düzeltme:** Casus kartında da aynı deste çerçevesini kullanıp rolü yalnızca iç kâğıt damgasıyla ayırın; tartışma sayacını `endAtRef = Date.now() + ...` ile `[phase, timerPaused]` bağımlılığında çalıştırıp ses çağrısını state updater dışına alın; 2 casus kuralını netleştirip oylamayı veya kuralları buna göre tamamlayın.

### 6. `Yasaklı Kelime` ve `İki Doğru Bir Yalan`: kural-kod çelişkileri ve asimetrik uzatma
- **Dosyalar:** `src/data/games.ts:185-189, 247-248`, `src/games/YasakliKelimeGame.tsx:96-106, 197-212, 470-476`, `src/games/IkiDogruBirYalanGame.tsx:41-46, 208`
- **Sorun:**
  - *İki Doğru Bir Yalan:* `games.ts:248` `"Yalanı yakalanan oyuncu puan kaybeder"` diyor ancak kod yalnızca `groupScore`'u `+1` artırıyor, oyuncudan puan düşmüyor. `"Cevabı göster"` butonu ve kural metni de uygulamanın yalanı bildiği izlenimini veriyor; oysa sadece anlatıcının sözlü itiraf ekranına geçiliyor.
  - *Yasaklı Kelime:* `rounds` modunda beraberlik uzatmasına kalındığında `bothPlayedEqualTurns` kontrolü olmadığı için (`YasakliKelimeGame.tsx:203-207`) A takımı tek tur öne geçip B takımına sıra vermeden maçı bitirebiliyor. Ayrıca `howToPlay` tur başına `3` pas limitini belirtmiyor ve `howToPlay[3]` `"Tur sonunda"` ceza yazarken `penaltyHint` ile kod `"Maç sonunda"` ceza veriyor. `setSecondsLeft` içindeki ses/`setPhase` yan etkileri React `StrictMode`'da çift çalışıyor. Tur ortasında deste biterse (`DeckExhaustedCard`) karıştırmadan turu bitirme seçeneği yok.
- **Önerilen Düzeltme:** `games.ts` kural metinlerini gerçek puanlama ve 3 pas/maç sonu cezası ile eşitleyin; `YasakliKelimeGame`'de `rounds` uzatma kontrolüne `bothPlayedEqualTurns` ve `"Beraberlik uzatması"` uyarısı ekleyin; zamanlayıcı yan etkilerini `useEffect` ile ayırın.

### 7. `KimDahaOlasidirGame`: hatalı tur sayacı, tek yönlü beraberlik ve deste sonu sıralama kilidi
- **Dosyalar:** `src/games/KimDahaOlasidirGame.tsx:38-40, 58-63, 83-89, 115-129, 180-187, 368`
- **Sorun:** `roundNumber - (endedFromGame ? 0 : 1)` hesabı 1. tur bitiminde `"Sıralama"` açılınca `0 tur oynandı`, 2. tur başında `"Bitir"` denince `2 tur oynandı` yazıyor. Son sorudan sonra `"Sonraki soru"`ya basılınca doğrudan `DeckExhaustedCard` dönülüyor ve sıralama/bitirme butonları kayboluyor. Birincilik eşitliğinde `sortedPlayers[0]` her zaman listede üstte olan oyuncuya unvanı veriyor; unvan da oyun başında rastgele seçilip sabitleniyor.
- **Önerilen Düzeltme:** Tamamlanan tur sayısını ayrı sayaçta tutun; deste tükenince liderlik tablosuna geçiş butonu ekleyin; eşit puanlı birincileri ortak unvanla gösterin.

### 8. iOS Safari `AudioContext` kilidi / `'interrupted'` durumu ve `useWakeLock` sızıntısı
- **Dosyalar:** `src/lib/feedback.ts:3-50`, `src/hooks/useWakeLock.ts:16-43`
- **Sorun:** `getAudioContext()` yalnızca `'suspended'` durumunu kontrol ediyor; iOS Safari sekme değişimi/telefon araması sonrası `'interrupted'` durumuna geçtiğinde sesler kalıcı olarak susuyor. Ayrıca zamanlayıcı içinden ilk kez açılan `AudioContext` iOS'ta çalışmıyor. `useWakeLock` içinde ise `request('screen')` beklenirken bileşen kapanırsa sentinel serbest bırakılmıyor.
- **Önerilen Düzeltme:** `feedback.ts` içinde `'interrupted'` kontrolü + kullanıcı dokunuşunda global kilit açma ekleyin; `useWakeLock`'ta `request` dönüşünde `cancelled` kontrolü yapıp gerekirse hemen `release()` çağırın.

### 9. Yapısal kod ve bileşen tekrarları (Mimari Sadeleştirme)
- **Dosyalar:** `src/components/TopBar.tsx`, `src/components/GameCard.tsx`, `src/components/FlipCard.tsx`, `src/pages/HomePage.tsx`, `src/components/*Modal.tsx`/`*Sheet.tsx`, `src/data/*/index.ts`
- **Sorun:**
  - `TopBar`'daki `pendingAction`, `confirmLeave`, `hideHome` ve ikinci `<ExitConfirmModal>` dalı ölü kod (`GameFlowPage` her zaman `onRequestExit` geçiriyor).
  - 5 modal/sheet (`PlayersSheet`, `SettingsSheet`, `HowToPlayModal`, `ExitConfirmModal`, `PenaltyModal`) aynı `AnimatePresence` + karartma perdesi iskeletini tekrarlıyor ve `Escape` tuşu kapatma desteği eksik.
  - `FRAME_CLASS` haritası `GameCard`, `FlipCard` ve `HomePage` içinde 3 kez tekrarlanıyor; `FlipCard` arka yüzü `GameCard` iç yapısını kopyalıyor; 5 `src/data/*/index.ts` dosyası aynı kategori birleştirme döngüsünü tekrarlıyor.
- **Önerilen Düzeltme:** Ortak `ModalShell`, paylaşılan `FRAME_CLASS` sabiti ve tek `collectCategoryItems` yardımcısıyla tekrarı azaltın; `TopBar`'daki ölü çıkış dalını kaldırın.

---

## Orta Önemli Bulgular

### 10. Tanımsız `--game-*` tokenları, kullanılmayan stiller ve `surface-swirl` / `surface-table` ikiliği
- **Dosyalar:** `src/data/games.ts`, `src/types/game.ts:34`, `src/components/DeckExhaustedCard.tsx:7`, `src/styles/tokens.css`, `src/styles/global.css`, `src/styles/card-patterns.css`, `public/favicon.svg`
- **Sorun:** `games.ts` içinde tanımlı `'var(--game-1)'`..`'var(--game-5)'` değişkenleri `tokens.css`'de yok ve `GameMeta.accentColor` ile `DeckExhaustedCardProps.accentColor` hiç kullanılmıyor. `--space-1`..`--space-8`, `--brass-soft`, `--brass-border` ve `.paper-card` atıl durumda; 4 oyun bileşeni hâlâ eski `.surface-swirl` sınıfını kullanıyor (`HomePage` ve `FlipCard` `.surface-table` kullanıyor). `prefers-reduced-motion` kuralı `.tactile` ve `.flip-inner` geçişlerini kapatmıyor; `public/favicon.svg` eski palet renklerini (`#0E0E14`, `#FF5A1F`) taşıyor.

### 11. Dar mobilde başlık kesilmesi, alt çubuk etiketi ve kullanıcı yönlendirme eksikleri
- **Dosyalar:** `src/pages/HomePage.tsx:223, 272-279`, `src/components/TopBar.tsx:87`, `src/components/CategoryPicker.tsx:111-113`, `src/components/PlayerManager.tsx`, `src/components/SettingsSheet.tsx:16`
- **Sorun:**
  - `HomePage.tsx:223` `truncate` nedeniyle dar mobil ekranlarda (`320–390px`) `"Kim Daha Olasıdır?"` ve `"İki Doğru Bir Yalan"` başlıklarını kesiyor.
  - Mobil alt çubuktaki orta buton yalnızca `"Alkolsüz"` / `"Alkollü"` / `"Kapalı"` yazıyor (`"Ceza"` etiketi yok); ilk kez açan kullanıcı bunun ceza modu olduğunu anlamıyor.
  - `CategoryPicker`'daki `· Zor` etiketi (`isSpicy`) bilgi zorluğu gibi anlaşılıyor (`· Cesur` daha net).
  - `PlayerManager` oyuncu sırasının oyun/tur sırası olduğunu açıklamıyor ve sıra değiştirme sunmuyor.
  - `SettingsSheet.tsx:16` ceza kartı açıklamasında `mesaj` ve `sosyal` etiketlerini eksik bırakıyor.

### 12. `useDeck` & `AppContext` gereksiz yeniden hesaplamalar
- **Dosyalar:** `src/lib/deck.ts:38-64`, `src/context/AppContext.tsx:83-141`
- **Sorun:** `useDeck` kullanılmayan `drawNext` fonksiyonunu dışa aktarıyor, ilk mount sırasında zaten karıştırılmış desteyi `useEffect` ile hemen tekrar karıştırıyor. `AppContext` kalıcı verilerle geçici modal bayraklarını aynı context altında tutuyor ve `players` fonksiyonları closure'dan okuduğu için aynı tick içi ardışık eklemelerde güncelleme kaybedebilir.

### 13. `ARCHITECTURE.md` doküman-kod sapmaları
- **Dosya:** `docs/ARCHITECTURE.md`
- **Sorun:** Belge JSON veri şemalarını (`text` vs `topic` vs `location` vs `word`+`forbidden`), `penalties.json` yapısını, `isSpicy` etiketini, alkollü cezada `shot`'ın yalnızca miktar `1` iken çıktığını, `IkiDogruBirYalan`'daki tek `groupScore` mantığını, `YasakliKelime` 3 pas hakkı ve tur sayısı modunu, `Casus` `nsfw` çerçeve istisnasını ve `.surface-swirl` sınıfını eksik ya da farklı aktarıyor.

---

## Düşük / Cila Bulgular
14. **Küçük kullanıcı deneyimi pürüzleri:**
    - `CasusGame.tsx:485-511`: Casus mekan aramasında eşleşme olmayınca boş kutu yerine `"Eşleşen mekan yok"` gösterilmiyor; kart teslimi 2 yerine 3 dokunuş gerektiriyor.
    - `KategoriBombasiGame.tsx:280`: Patlama fazındaki `GameCard` `activeVariant` yerine sabit `"bomba"` varyantı kullanıyor.
    - `YasakliKelimeGame.tsx:249-272`: Takım adı girişinde değer silindiğinde `placeholder` yok.
    - `IkiDogruBirYalanGame.tsx:156-161`: Diğer oyunların aksine kalan kart sayısı (`deck.remaining`) gösterilmiyor.
    - `SettingsSheet.tsx:128-150`: `navigator.vibrate` desteklemeyen iOS Safari'de titreşim anahtarı etkisiz olduğu halde gösteriliyor.
