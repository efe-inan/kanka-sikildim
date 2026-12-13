import type { GameId } from '../types/game';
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
