import yemekIcecek from './yemek-icecek.json';
import gunlukHayat from './gunluk-hayat.json';
import mekanTatil from './mekan-tatil.json';
import diziKultur from './dizi-kultur.json';
import askIliskiler from './ask-iliskiler.json';
import nsfw from './nsfw.json';
import { collectCategoryItems, collectCustomDeckCards } from '../collectCategoryItems';
import type { CustomDeck } from '../../types/game';

interface RawWordPair {
  id: string;
  civilian: string;
  spy: string;
}

export interface YakinKelimeItem extends RawWordPair {
  categoryId: string;
  categoryName: string;
}

const DATA_BY_CATEGORY: Record<string, RawWordPair[]> = {
  'yemek-icecek': yemekIcecek,
  'gunluk-hayat': gunlukHayat,
  'mekan-tatil': mekanTatil,
  'dizi-kultur': diziKultur,
  'ask-iliskiler': askIliskiler,
  nsfw,
};

export function getYakinKelimeItems(
  categoryIds: string[],
  customDecks: CustomDeck[] = []
): YakinKelimeItem[] {
  const base = collectCategoryItems('yakin-kelime', DATA_BY_CATEGORY, categoryIds);
  const custom = collectCustomDeckCards(customDecks, categoryIds)
    .filter(({ card }) => Boolean(card.secondary && card.secondary.trim()))
    .map(({ card, deck }) => ({
      id: card.id,
      civilian: card.primary,
      spy: card.secondary!,
      categoryId: deck.id,
      categoryName: deck.name,
    }));
  return [...base, ...custom];
}
