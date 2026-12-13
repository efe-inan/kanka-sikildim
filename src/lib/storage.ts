import type { AppSettings, GameId, Player } from '../types/game';

const KEYS = {
  players: 'ks_players_v1',
  settings: 'ks_settings_v1',
  categories: 'ks_categories_v2',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: false,
  vibrationEnabled: true,
  penaltyMode: 'sober',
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
