import genel from './genel.json';
import turkiyeGunluk from './turkiye-gunluk.json';
import yemekIcecek from './yemek-icecek.json';
import diziFilmMuzik from './dizi-film-muzik.json';
import askIliskiler from './ask-iliskiler.json';
import rezilOlduklarimiz from './rezil-olduklarimiz.json';
import nsfw from './nsfw.json';
import { collectCategoryItems } from '../collectCategoryItems';

interface RawTopic {
  id: string;
  topic: string;
}

export interface KategoriBombasiItem extends RawTopic {
  categoryId: string;
  categoryName: string;
}

const DATA_BY_CATEGORY: Record<string, RawTopic[]> = {
  genel,
  'turkiye-gunluk': turkiyeGunluk,
  'yemek-icecek': yemekIcecek,
  'dizi-film-muzik': diziFilmMuzik,
  'ask-iliskiler': askIliskiler,
  'rezil-olduklarimiz': rezilOlduklarimiz,
  nsfw,
};

export function getKategoriBombasiItems(categoryIds: string[]): KategoriBombasiItem[] {
  return collectCategoryItems('kategori-bombasi', DATA_BY_CATEGORY, categoryIds);
}
