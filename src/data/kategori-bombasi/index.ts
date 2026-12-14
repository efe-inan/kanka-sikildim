import genel from './genel.json';
import turkiyeGunluk from './turkiye-gunluk.json';
import yemekIcecek from './yemek-icecek.json';
import diziFilmMuzik from './dizi-film-muzik.json';
import askIliskiler from './ask-iliskiler.json';
import rezilOlduklarimiz from './rezil-olduklarimiz.json';
import nsfw from './nsfw.json';
import { collectCategoryItems, collectCustomDeckCards } from '../collectCategoryItems';
import type { CustomDeck } from '../../types/game';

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

export function getKategoriBombasiItems(
  categoryIds: string[],
  customDecks: CustomDeck[] = []
): KategoriBombasiItem[] {
  const base = collectCategoryItems('kategori-bombasi', DATA_BY_CATEGORY, categoryIds);
  const custom = collectCustomDeckCards(customDecks, categoryIds).map(({ card, deck }) => ({
    id: card.id,
    topic: card.primary,
    categoryId: deck.id,
    categoryName: deck.name,
  }));
  return [...base, ...custom];
}
