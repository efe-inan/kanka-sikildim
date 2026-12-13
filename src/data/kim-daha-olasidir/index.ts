import genelKomik from './genel-komik.json';
import arkadaslikIhanet from './arkadaslik-ihanet.json';
import askIliskiler from './ask-iliskiler.json';
import paraIs from './para-is.json';
import utancVerici from './utanc-verici.json';
import gizliSirlar from './gizli-sirlar.json';
import nsfw from './nsfw.json';
import { collectCategoryItems } from '../collectCategoryItems';

interface RawQuestion {
  id: string;
  text: string;
}

export interface KimDahaOlasidirItem extends RawQuestion {
  categoryId: string;
  categoryName: string;
}

const DATA_BY_CATEGORY: Record<string, RawQuestion[]> = {
  'genel-komik': genelKomik,
  'arkadaslik-ihanet': arkadaslikIhanet,
  'ask-iliskiler': askIliskiler,
  'para-is': paraIs,
  'utanc-verici': utancVerici,
  'gizli-sirlar': gizliSirlar,
  nsfw,
};

export const KIM_DAHA_OLASIDIR_TITLES: string[] = [
  'Grubun Sorunlu Çocuğu',
  'Olay Yeri Baş Şüphelisi',
  'Masadaki Kırmızı Bayrak',
  'Gizli Kaos Mühendisi',
  'Gecenin Günah Keçisi',
  'Tescilli Vukuatlı',
  'Drama Mıknatısı',
  'Sabıkalı Kanka',
  'Şüphelerin Başrolü',
  'İtiraf Makinesi',
];

export function getKimDahaOlasidirItems(categoryIds: string[]): KimDahaOlasidirItem[] {
  return collectCategoryItems('kim-daha-olasidir', DATA_BY_CATEGORY, categoryIds);
}
