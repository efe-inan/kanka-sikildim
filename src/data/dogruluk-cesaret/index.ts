import genel from './genel.json';
import arkadaslik from './arkadaslik.json';
import askIliskiler from './ask-iliskiler.json';
import utancCesur from './utanc-cesur.json';
import nsfw from './nsfw.json';
import { collectCategoryItems, collectCustomDeckCards } from '../collectCategoryItems';
import type { CustomDeck } from '../../types/game';

interface RawPrompt {
  id: string;
  type: string;
  text: string;
}

export interface DogrulukCesaretItem {
  id: string;
  type: 'truth' | 'dare';
  text: string;
  categoryId: string;
  categoryName: string;
}

const DATA_BY_CATEGORY: Record<string, RawPrompt[]> = {
  genel,
  arkadaslik,
  'ask-iliskiler': askIliskiler,
  'utanc-cesur': utancCesur,
  nsfw,
};

export function getDogrulukCesaretItems(
  categoryIds: string[],
  customDecks: CustomDeck[] = []
): DogrulukCesaretItem[] {
  const base = collectCategoryItems('dogruluk-cesaret', DATA_BY_CATEGORY, categoryIds).map(
    (item) => ({
      id: item.id,
      type: (item.type === 'dare' ? 'dare' : 'truth') as 'truth' | 'dare',
      text: item.text,
      categoryId: item.categoryId,
      categoryName: item.categoryName,
    })
  );
  const custom = collectCustomDeckCards(customDecks, categoryIds).map(({ card, deck }) => ({
    id: card.id,
    type: (card.secondary === 'dare' ? 'dare' : 'truth') as 'truth' | 'dare',
    text: card.primary,
    categoryId: deck.id,
    categoryName: deck.name,
  }));
  return [...base, ...custom];
}
