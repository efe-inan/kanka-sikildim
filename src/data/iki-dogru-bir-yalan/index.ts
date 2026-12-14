import cocuklukOkul from './cocukluk-okul.json';
import askIliskiler from './ask-iliskiler.json';
import exler from './exler.json';
import paraIs from './para-is.json';
import geceTatil from './gece-tatil.json';
import utancVerici from './utanc-verici.json';
import gizliSirlar from './gizli-sirlar.json';
import nsfw from './nsfw.json';
import { collectCategoryItems, collectCustomDeckCards } from '../collectCategoryItems';
import type { CustomDeck } from '../../types/game';

interface RawTopic {
  id: string;
  topic: string;
}

export interface IkiDogruBirYalanItem extends RawTopic {
  categoryId: string;
  categoryName: string;
}

const DATA_BY_CATEGORY: Record<string, RawTopic[]> = {
  'cocukluk-okul': cocuklukOkul,
  'ask-iliskiler': askIliskiler,
  exler,
  'para-is': paraIs,
  'gece-tatil': geceTatil,
  'utanc-verici': utancVerici,
  'gizli-sirlar': gizliSirlar,
  nsfw,
};

export function getIkiDogruBirYalanItems(
  categoryIds: string[],
  customDecks: CustomDeck[] = []
): IkiDogruBirYalanItem[] {
  const base = collectCategoryItems('iki-dogru-bir-yalan', DATA_BY_CATEGORY, categoryIds);
  const custom = collectCustomDeckCards(customDecks, categoryIds).map(({ card, deck }) => ({
    id: card.id,
    topic: card.primary,
    categoryId: deck.id,
    categoryName: deck.name,
  }));
  return [...base, ...custom];
}
