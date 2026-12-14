import type { AppSettings, CustomCard, CustomDeck, GameId, Player } from '../types/game';

const KEYS = {
  players: 'ks_players_v1',
  settings: 'ks_settings_v1',
  categories: 'ks_categories_v2',
  customDecks: 'ks_custom_decks_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: false,
  vibrationEnabled: true,
  penaltyMode: 'sober',
  tableTheme: 'club',
};

function getLocalStorage(): Storage | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function safeReadJson<T>(storage: Storage | undefined, key: string, fallback: T): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(storage: Storage | undefined, key: string, value: unknown): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Depolama dolu veya gizli modda izin yoksa sessizce geç
  }
}

export function loadPlayers(): Player[] {
  const list = safeReadJson<unknown>(getLocalStorage(), KEYS.players, []);
  if (!Array.isArray(list)) return [];
  return list.filter(
    (item): item is Player =>
      Boolean(
        item &&
          typeof item === 'object' &&
          typeof (item as Player).id === 'string' &&
          typeof (item as Player).name === 'string' &&
          (item as Player).name.trim()
      )
  );
}

export function savePlayers(players: Player[]): void {
  safeWriteJson(getLocalStorage(), KEYS.players, players);
}

export function loadSettings(): AppSettings {
  const parsed = safeReadJson<unknown>(getLocalStorage(), KEYS.settings, {});
  const obj = parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as Partial<AppSettings>)
    : {};
  return {
    soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    vibrationEnabled:
      typeof obj.vibrationEnabled === 'boolean' ? obj.vibrationEnabled : DEFAULT_SETTINGS.vibrationEnabled,
    penaltyMode:
      obj.penaltyMode === 'alcohol' || obj.penaltyMode === 'sober' || obj.penaltyMode === 'off'
        ? obj.penaltyMode
        : DEFAULT_SETTINGS.penaltyMode,
    tableTheme:
      obj.tableTheme === 'club' || obj.tableTheme === 'bordeaux' || obj.tableTheme === 'daylight'
        ? obj.tableTheme
        : DEFAULT_SETTINGS.tableTheme,
  };
}

export function saveSettings(settings: AppSettings): void {
  safeWriteJson(getLocalStorage(), KEYS.settings, settings);
}

export type CategorySelectionMap = Partial<Record<GameId, string[]>>;

export function loadCategorySelections(): CategorySelectionMap {
  const parsed = safeReadJson<unknown>(getLocalStorage(), KEYS.categories, {});
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {};
  }
  const clean: CategorySelectionMap = {};
  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (Array.isArray(value)) {
      clean[key as GameId] = value.filter((x): x is string => typeof x === 'string');
    }
  }
  return clean;
}

export function saveCategorySelections(map: CategorySelectionMap): void {
  safeWriteJson(getLocalStorage(), KEYS.categories, map);
}

export function loadCustomDecks(): CustomDeck[] {
  const raw = safeReadJson<unknown>(getLocalStorage(), KEYS.customDecks, []);
  if (!Array.isArray(raw)) return [];
  const decks: CustomDeck[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<CustomDeck>;
    if (
      typeof obj.id !== 'string' ||
      typeof obj.gameId !== 'string' ||
      typeof obj.name !== 'string' ||
      !obj.name.trim() ||
      !Array.isArray(obj.cards)
    ) {
      continue;
    }
    const validCards: CustomCard[] = [];
    for (const c of obj.cards) {
      if (!c || typeof c !== 'object') continue;
      const card = c as Partial<CustomCard>;
      if (typeof card.id !== 'string' || typeof card.primary !== 'string' || !card.primary.trim()) {
        continue;
      }
      validCards.push({
        id: card.id,
        primary: card.primary,
        secondary: typeof card.secondary === 'string' ? card.secondary : undefined,
        forbidden: Array.isArray(card.forbidden)
          ? card.forbidden.filter((x): x is string => typeof x === 'string')
          : undefined,
      });
    }
    decks.push({
      id: obj.id,
      gameId: obj.gameId as GameId,
      name: obj.name,
      cards: validCards,
    });
  }
  return decks;
}

export function saveCustomDecks(decks: CustomDeck[]): void {
  safeWriteJson(getLocalStorage(), KEYS.customDecks, decks);
}
