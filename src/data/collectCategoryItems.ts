import type { CustomCard, CustomDeck, GameId } from '../types/game';
import { GAMES_BY_ID } from './games';

export function collectCategoryItems<TRaw extends object>(
  gameId: GameId,
  dataByCategory: Record<string, TRaw[]>,
  categoryIds: string[]
): Array<TRaw & { categoryId: string; categoryName: string }> {
  const categories = GAMES_BY_ID[gameId].categories;
  const result: Array<TRaw & { categoryId: string; categoryName: string }> = [];

  for (const catId of categoryIds) {
    const items = dataByCategory[catId];
    if (!items) continue;
    const catName = categories.find((c) => c.id === catId)?.name ?? catId;
    for (const item of items) {
      result.push({
        ...item,
        categoryId: catId,
        categoryName: catName,
      });
    }
  }

  return result;
}

export function collectCustomDeckCards(
  customDecks: CustomDeck[],
  categoryIds: string[]
): Array<{ card: CustomCard; deck: CustomDeck }> {
  const selectedSet = new Set(categoryIds);
  const result: Array<{ card: CustomCard; deck: CustomDeck }> = [];
  for (const deck of customDecks) {
    if (!selectedSet.has(deck.id)) continue;
    for (const card of deck.cards) {
      result.push({ card, deck });
    }
  }
  return result;
}
