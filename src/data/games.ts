import type { GameId, GameMeta } from '../types/game';

export const GAMES: GameMeta[] = [
  {
    id: 'kim-daha-olasidir',
    number: '01',
    title: 'Kim Daha Olasıdır?',
    shortDesc: '3-2-1 deyince herkes aynı anda gruptaki şüphelisini işaret eder.',
    minPlayers: 3,
    howToPlay: [
      'Ekranda çıkan soruyu sesli oku, kimse henüz konuşmasın.',
      '"Hazır (3-2-1)" butonuna bas: geri sayımın sonunda "Gösterin" çıkar.',
      'Herkes aynı anda parmağıyla o tanıma en çok uyan kişiyi gösterir.',
      'En çok gösterilen kişi 1 puan alır (gecenin unvanına oynar) ve ceza açıksa fişi kesilir.',
    ],
    penaltyHint: 'Her turda en çok gösterilen kişiye ceza çıkar.',
    categories: [
      {
        id: 'genel-komik',
        name: 'Genel & Komik',
        description: 'Gündelik saçmalıklar, garip huylar ve herkesin güleceği tahminler.',
      },
      {
        id: 'arkadaslik-ihanet',
        name: 'Arkadaşlık & İhanet',
        description: 'Grup içi satmalar, gizli WhatsApp grupları ve dost kazıkları.',
        isSpicy: true,
      },
      {
        id: 'ask-iliskiler',
        name: 'Aşk & İlişkiler',
        description: 'Flört taktikleri, ex radarları ve sevgili dramaları.',
        isSpicy: true,
      },
      {
        id: 'para-is',
        name: 'Para & İş',
        description: 'Hesap kaçırma, cimrilik, lüks takıntısı ve iş kaytarmaları.',
        isSpicy: true,
      },
      {
        id: 'utanc-verici',
        name: 'Utanç Verici',
        description: 'Yerin dibine sokan anılar ve toplum içinde rezillikler.',
        isSpicy: true,
      },
      {
        id: 'gizli-sirlar',
        name: 'Gizli Sırlar & İtiraflar',
        description: 'Kimsenin kolay kolay üstüne almayacağı ağır sorular.',
        isSpicy: true,
      },
      {
        id: 'nsfw',
        name: 'NSFW',
        description: 'Yetişkinlere özel cesur, filtresiz gece yarısı soruları.',
        isSpicy: true,
        isNsfw: true,
      },
    ],
  },
  {
    id: 'kategori-bombasi',
    number: '02',
    title: 'Kategori Bombası',
    shortDesc: 'Süre görünmez, tik tak hızlanır; elinde bomba patlayan yanar.',
    minPlayers: 2,
    howToPlay: [
      'Ekranda bir kategori konusu açılır ve gizli sayaç hemen başlar.',
      'Sırası gelen kişi konuya uyan bir cevap söyleyip "Verdim, sıradaki"ye basar.',
      'Tekrar veya saçma cevap gelirse grup "İtiraz"a basar; süre durmadan aynı kişi yeniden söyler.',
      'Bomba kimin elinde patlarsa o turu kaybeder ve ceza fişini alır.',
    ],
    penaltyHint: 'Bomba kimin elinde patlarsa ceza ona yazılır.',
    categories: [
      {
        id: 'genel',
        name: 'Genel',
        description: 'Hızlı düşünüp söylemelik klasik ve tempolu başlıklar.',
      },
      {
        id: 'turkiye-gunluk',
        name: 'Türkiye & Günlük Hayat',
        description: 'Dolmuş, apartman, bayram ve memleket klasikleri.',
      },
      {
        id: 'yemek-icecek',
        name: 'Yemek & İçecek',
        description: 'Gece dürümünden kahve siparişine mutfak ve masa başlıkları.',
      },
      {
        id: 'dizi-film-muzik',
        name: 'Dizi-Film-Müzik',
        description: 'Unutulmaz karakterler, şarkılar ve kültür ikonu sahneler.',
      },
      {
        id: 'ask-iliskiler',
        name: 'Aşk & İlişkiler',
        description: 'Terk etme bahaneleri, soğutan hareketler ve flört klişeleri.',
        isSpicy: true,
      },
      {
        id: 'rezil-olduklarimiz',
        name: 'Rezil Olduklarımız',
        description: 'Panik anlarında ağzından dökülecek utandıran başlıklar.',
        isSpicy: true,
      },
      {
        id: 'nsfw',
        name: 'NSFW',
        description: '18+ gece muhabbeti, cesur ve filtre tanımayan konular.',
        isSpicy: true,
        isNsfw: true,
      },
    ],
  },
  {
    id: 'casus',
    number: '03',
    title: 'Casus',
    shortDesc: 'Herkes aynı mekanı bilirken aradaki casus çaktırmadan çözmeye çalışır.',
    minPlayers: 3,
    maxPlayers: 12,
    howToPlay: [
      'Telefon elden ele gezer; herkes gizlice kartına bakıp kapatarak sonrakine verir.',
      'Casus hariç herkes aynı mekanı görür; 2 casus varsa ayara göre birbirini bilebilir.',
      'Sayaç boyunca birbirinize ucu açık sorular sorun, casusu açık etmeden yakalayın.',
      'Oylamada yakalanan casusun son şansı mekanı tahmin etmektir; 2 casus varsa ikisi de yakalanana kadar av sürer.',
    ],
    penaltyHint: 'Kaybeden taraf (casus ya da yakalayamayan grup) ceza çeker.',
    categories: [
      {
        id: 'gunluk-mekanlar',
        name: 'Günlük Hayat Mekanları',
        description: 'AVM, dişçi, metro gibi herkesin aşina olduğu yerler.',
      },
      {
        id: 'gece-eglence',
        name: 'Gece Hayatı & Eğlence',
        description: 'Barlar, meyhaneler, konser kulisleri ve sabaha karşı mekanlar.',
      },
      {
        id: 'tatil-seyahat',
        name: 'Tatil & Seyahat',
        description: 'Havalimanı, pansiyon, kamp alanı ve yazlık mekanlar.',
      },
      {
        id: 'garip-utanc-durumlar',
        name: 'Garip & Utanç Verici Durumlar',
        description: 'İçine düşmek istemeyeceğin tuhaf sosyal senaryolar.',
        isSpicy: true,
      },
      {
        id: 'iliski-anlari',
        name: 'İlişki Anları',
        description: 'İlk buluşmadan ex ile yüzleşmeye gerilimli anlar.',
        isSpicy: true,
      },
      {
        id: 'tuhaf-meslekler',
        name: 'Tuhaf Meslekler & Karakterler',
        description: 'Farklı iş ortamları, unvanlar ve rol yapmalık yerler.',
      },
      {
        id: 'nsfw',
        name: 'NSFW',
        description: 'Yetişkin temalı mekanlar ve gece yarısı durumları.',
        isSpicy: true,
        isNsfw: true,
      },
    ],
  },
  {
    id: 'yasakli-kelime',
    number: '04',
    title: 'Yasaklı Kelime',
    shortDesc: 'Yasak kelimelere basmadan takımına anlat; karşı takım ensende.',
    minPlayers: 4,
    howToPlay: [
      'Oyuncular iki takıma bölünür; tur süresi ve bitiş hedefi (puan ya da tur sayısı) ayarlanır.',
      'Anlatıcı ekrandaki ana kelimeyi altındaki 5 yasak kelimeyi söylemeden anlatır; tur başına 3 pas hakkı vardır.',
      'Karşı takımdan biri telefonu yanından kontrol eder; yasak çıkarsa -1 basılır.',
      'Maç sonunda kaybeden takıma ceza fişi kesilir.',
    ],
    penaltyHint: 'Oyun sonunda kaybeden takıma ceza fişi çıkar.',
    categories: [
      {
        id: 'genel',
        name: 'Genel',
        description: 'Her masada akar, hızla anlatmalık temel kelimeler.',
      },
      {
        id: 'yemek-icecek',
        name: 'Yemek & İçecek',
        description: 'Sokak lezzetleri, mezeler, tatlılar ve içecekler.',
      },
      {
        id: 'dizi-film-muzik',
        name: 'Dizi-Film-Müzik',
        description: 'Kült yapımlar, şarkıcılar ve sahne terimleri.',
      },
      {
        id: 'unluler-turkiye',
        name: 'Ünlüler & Türkiye',
        description: 'Magazin, internet kültürü ve memleket figürleri.',
      },
      {
        id: 'gunluk-hayat',
        name: 'Günlük Hayat',
        description: 'Ev halleri, trafik, kargo ve küçük dertler.',
      },
      {
        id: 'flort-iliskiler',
        name: 'Flört & İlişkiler',
        description: 'İlk buluşma, ayrılık, kıskançlık ve flört jargonu.',
        isSpicy: true,
      },
      {
        id: 'utanc-kaos',
        name: 'Utanç Verici & Kaos',
        description: 'Anlatırken yüzünü kızartacak tuhaf kavramlar.',
        isSpicy: true,
      },
      {
        id: 'nsfw',
        name: 'NSFW',
        description: '18+ yetişkin temalı cesur anlatım kartları.',
        isSpicy: true,
        isNsfw: true,
      },
    ],
  },
  {
    id: 'iki-dogru-bir-yalan',
    number: '05',
    title: 'İki Doğru Bir Yalan',
    shortDesc: 'Verilen konuda iki gerçek bir kolpa söyle, bakalım grup yutacak mı?',
    minPlayers: 3,
    howToPlay: [
      'Uygulama sıradaki oyuncuyu seçer ve ona bir konu başlığı verir.',
      'Oyuncu o konuyla ilgili 2 doğru, 1 yalan cümleyi sesli söyler.',
      'Grup tartışıp tahminini belirler ve "Yalanı açıklamaya geç"e basar.',
      'Yalan yakalanırsa grup +1 puan alır ve anlatıcı ceza fişini çeker; yakalanmazsa anlatıcı +1 puan alır.',
    ],
    penaltyHint: 'Yalanı grup tarafından yakalanan oyuncuya ceza çıkar.',
    categories: [
      {
        id: 'cocukluk-okul',
        name: 'Çocukluk & Okul',
        description: 'Kopya çekmeler, mahalle maceraları ve karne travmaları.',
      },
      {
        id: 'ask-iliskiler',
        name: 'Aşk & İlişkiler',
        description: 'İlk öpücükten garip flörtlere kalp işleri.',
        isSpicy: true,
      },
      {
        id: 'exler',
        name: "Ex'ler",
        description: 'Eski sevgili vukuatları, engellemeler ve geri dönüşler.',
        isSpicy: true,
      },
      {
        id: 'para-is',
        name: 'Para & İş',
        description: 'Batırılan paralar, patron yalanları ve iş görüşmeleri.',
        isSpicy: true,
      },
      {
        id: 'gece-tatil',
        name: 'Gece Hayatı & Tatil',
        description: 'Kaybolunan geceler, otel anıları ve sabaha karşı maceralar.',
      },
      {
        id: 'utanc-verici',
        name: 'Utanç Verici',
        description: 'Yanlış anlaşılmış anlar ve kimsenin bilmediği rezillikler.',
        isSpicy: true,
      },
      {
        id: 'gizli-sirlar',
        name: 'Gizli Sırlar & İtiraflar',
        description: 'Masadaki herkesi şaşırtacak itiraf tadında başlıklar.',
        isSpicy: true,
      },
      {
        id: 'nsfw',
        name: 'NSFW',
        description: 'Yetişkinlere özel, sınırı zorlayan gece başlıkları.',
        isSpicy: true,
        isNsfw: true,
      },
    ],
  },
  {
    id: 'ben-hic-yapmadim',
    number: '06',
    title: 'Ben Hiç Yapmadım',
    shortDesc: 'Ekrandaki itirafı yapanlar parmak indirir; 5 parmağı bitene ceza kesilir.',
    minPlayers: 2,
    howToPlay: [
      'Her oyuncu 5 parmak (can) ile oyuna başlar.',
      'Ekranda çıkan "Ben hiç..." cümlesini sesli okuyun; o şeyi yapmış olanlar 1 parmak indirir.',
      'Yapanların ismine dokunarak parmak düşürün; 0’a inen veya seçilen kişiye ceza açılır.',
      'Deste bittiğinde herkesin skoru sıralanır.',
    ],
    penaltyHint: '5 parmağını bitirenlere veya her kartta yapanlara ceza fişi çekilebilir.',
    categories: [
      {
        id: 'genel',
        name: 'Genel',
        description: 'Günlük hayatın her kesiminden klasik "Ben hiç" itirafları.',
      },
      {
        id: 'okul-is',
        name: 'Okul & İş',
        description: 'Kopya, uyuklama, toplantı gafları ve iş kaytarmaları.',
      },
      {
        id: 'ask-flort',
        name: 'Aşk & Flört',
        description: 'Eski sevgili mesajları, gizli beğeniler ve flört taktikleri.',
        isSpicy: true,
      },
      {
        id: 'utanc-verici',
        name: 'Utanç Verici',
        description: 'Kalabalıkta düşmeler, yanlış mesajlar ve rezil anılar.',
        isSpicy: true,
      },
      {
        id: 'gizli-sirlar',
        name: 'Gizli Sırlar',
        description: 'İkinci hesaplar, saklanan borçlar ve masadan gizlenenler.',
        isSpicy: true,
      },
      {
        id: 'nsfw',
        name: 'NSFW',
        description: 'Yetişkinlere özel, cesur gece yarısı itirafları.',
        isSpicy: true,
        isNsfw: true,
      },
    ],
  },
  {
    id: 'yakin-kelime',
    number: '07',
    title: 'Yakın Kelime',
    shortDesc: 'Herkese aynı kelime, aradaki kişiye yakın başka bir kelime gelir; tek ipucuyla yakala.',
    minPlayers: 3,
    maxPlayers: 12,
    howToPlay: [
      'Telefon elden ele gezer; her oyuncu kartında kendi kelimesini görür (casus olduğunu bilmez).',
      'Sivillerde örneğin "Kahve", aradaki 1–2 kişide "Çay" gibi yakın bir kelime yazar.',
      'Oyuncular sırayla kelimelerini açık etmeden tek kelimelik ipucu verir.',
      'Oylamayla yanlış kelimeliyi elemeye çalışın; kaybeden taraf ceza çeker.',
    ],
    penaltyHint: 'Kaybeden tarafa (yakalanan yakın kelimeliye veya yanılan sivillere) ceza çıkar.',
    categories: [
      {
        id: 'yemek-icecek',
        name: 'Yemek & İçecek',
        description: 'Kahve-çay, lahmacun-pide gibi şaşırtmacalı mutfak ikilileri.',
      },
      {
        id: 'gunluk-hayat',
        name: 'Günlük Hayat',
        description: 'Gözlük-lens, metro-metrobüs gibi gündelik eşyalar ve ulaşım.',
      },
      {
        id: 'mekan-tatil',
        name: 'Mekan & Tatil',
        description: 'Otel-pansiyon, havuz-deniz gibi yakın ortam çiftleri.',
      },
      {
        id: 'dizi-kultur',
        name: 'Dizi & Kültür',
        description: 'Dizi-film, tavla-okey gibi kültür ve eğlence ikilileri.',
      },
      {
        id: 'ask-iliskiler',
        name: 'Aşk & İlişkiler',
        description: 'Flört-sevgili, görüldü-çevrimiçi gibi ilişki kavramları.',
        isSpicy: true,
      },
      {
        id: 'nsfw',
        name: 'NSFW',
        description: 'Yetişkinlere özel, yakın temalı cesur kelime çiftleri.',
        isSpicy: true,
        isNsfw: true,
      },
    ],
  },
];

export const GAMES_BY_ID: Record<GameId, GameMeta> = GAMES.reduce(
  (acc, game) => {
    acc[game.id] = game;
    return acc;
  },
  {} as Record<GameId, GameMeta>
);
