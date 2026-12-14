import genel from './genel.json';
import okulIs from './okul-is.json';
import askFlort from './ask-flort.json';
import utancVerici from './utanc-verici.json';
import gizliSirlar from './gizli-sirlar.json';
import nsfw from './nsfw.json';
import { collectCategoryItems, collectCustomDeckCards } from '../collectCategoryItems';
import type { CustomDeck } from '../../types/game';

interface RawStatement {
  id: string;
  text: string;
}

export interface BenHicYapmadimItem extends RawStatement {
  categoryId: string;
  categoryName: string;
}

const DATA_BY_CATEGORY: Record<string, RawStatement[]> = {
  genel,
  'okul-is': okulIs,
  'ask-flort': askFlort,
  'utanc-verici': utancVerici,
  'gizli-sirlar': gizliSirlar,
  nsfw,
};

export function getBenHicYapmadimItems(
  categoryIds: string[],
  customDecks: CustomDeck[] = []
): BenHicYapmadimItem[] {
  const base = collectCategoryItems('ben-hic-yapmadim', DATA_BY_CATEGORY, categoryIds);
  const custom = collectCustomDeckCards(customDecks, categoryIds).map(({ card, deck }) => ({
    id: card.id,
    text: card.primary,
    categoryId: deck.id,
    categoryName: deck.name,
  }));
  return [...base, ...custom];
}
