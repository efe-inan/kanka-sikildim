import genel from './genel.json';
import yemekIcecek from './yemek-icecek.json';
import diziFilmMuzik from './dizi-film-muzik.json';
import unlulerTurkiye from './unluler-turkiye.json';
import gunlukHayat from './gunluk-hayat.json';
import flortIliskiler from './flort-iliskiler.json';
import utancKaos from './utanc-kaos.json';
import nsfw from './nsfw.json';
import { collectCategoryItems } from '../collectCategoryItems';

interface RawTabooCard {
  id: string;
  word: string;
  forbidden: string[];
}

export interface YasakliKelimeItem extends RawTabooCard {
  categoryId: string;
  categoryName: string;
}

const DATA_BY_CATEGORY: Record<string, RawTabooCard[]> = {
  genel,
  'yemek-icecek': yemekIcecek,
  'dizi-film-muzik': diziFilmMuzik,
  'unluler-turkiye': unlulerTurkiye,
  'gunluk-hayat': gunlukHayat,
  'flort-iliskiler': flortIliskiler,
  'utanc-kaos': utancKaos,
  nsfw,
};

export function getYasakliKelimeItems(categoryIds: string[]): YasakliKelimeItem[] {
  return collectCategoryItems('yasakli-kelime', DATA_BY_CATEGORY, categoryIds);
}
