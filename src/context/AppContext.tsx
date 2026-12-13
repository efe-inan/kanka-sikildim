import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import penaltiesData from '../data/penalties.json';
import { GAMES, GAMES_BY_ID } from '../data/games';
import { shuffleArray } from '../lib/deck';
import { playReceiptFeedback, playTapFeedback } from '../lib/feedback';
import {
  type CategorySelectionMap,
  loadCategorySelections,
  loadPlayers,
  loadSettings,
  saveCategorySelections,
  savePlayers,
  saveSettings,
} from '../lib/storage';
import type { AppSettings, GameId, PenaltyCard, PenaltyPayload, Player } from '../types/game';

const PENALTY_CARDS = penaltiesData as PenaltyCard[];

interface AppContextValue {
  players: Player[];
  addPlayer: (rawName: string) => { ok: boolean; error?: string };
  updatePlayer: (id: string, rawName: string) => { ok: boolean; error?: string };
  removePlayer: (id: string) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  getSelectedCategories: (gameId: GameId) => string[];
  setSelectedCategories: (gameId: GameId, categoryIds: string[]) => void;
  activePenalty: PenaltyPayload | null;
  openPenalty: (targetName?: string, forceSober?: boolean) => void;
  switchPenaltyToSoberCard: () => void;
  drawAnotherSoberPenalty: () => void;
  closePenalty: () => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  playersSheetOpen: boolean;
  setPlayersSheetOpen: (open: boolean) => void;
  isGameActive: boolean;
  setIsGameActive: (active: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function normalizeTr(value: string): string {
  return value.trim().toLocaleLowerCase('tr-TR');
}

function pickRandomDrink(): { amount: number; unit: 'yudum' | 'shot'; text: string } {
  const amount = Math.floor(Math.random() * 3) + 1;
  const isShot = amount === 1 && Math.random() < 0.45;
  const unit: 'yudum' | 'shot' = isShot ? 'shot' : 'yudum';
  const verb = isShot ? 'SHOT AT' : 'YUDUM İÇ';
  return {
    amount,
    unit,
    text: `${amount} ${verb}`,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [players, setPlayers] = useState<Player[]>(() => loadPlayers());
  const playersRef = useRef<Player[]>(players);
  playersRef.current = players;

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [categoryMap, setCategoryMap] = useState<CategorySelectionMap>(() => loadCategorySelections());
  const [activePenalty, setActivePenalty] = useState<PenaltyPayload | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [playersSheetOpen, setPlayersSheetOpen] = useState(false);
  const [isGameActive, setIsGameActive] = useState(false);

  const receiptCounterRef = useRef(1);
  const penaltyQueueRef = useRef<PenaltyCard[]>(shuffleArray(PENALTY_CARDS));
  const penaltyCursorRef = useRef(0);

  const drawNextPenaltyCard = useCallback((): PenaltyCard => {
    if (penaltyCursorRef.current >= penaltyQueueRef.current.length) {
      penaltyQueueRef.current = shuffleArray(PENALTY_CARDS);
      penaltyCursorRef.current = 0;
    }
    const card = penaltyQueueRef.current[penaltyCursorRef.current];
    penaltyCursorRef.current += 1;
    return card;
  }, []);

  const addPlayer = useCallback(
    (rawName: string) => {
      const trimmed = rawName.trim();
      if (!trimmed) {
        return { ok: false, error: 'Kanka boş isim olmaz, bir ad yaz.' };
      }
      if (trimmed.length > 24) {
        return { ok: false, error: 'İsim en fazla 24 karakter olsun.' };
      }
      const normalized = normalizeTr(trimmed);
      const current = playersRef.current;
      if (current.some((p) => normalizeTr(p.name) === normalized)) {
        return { ok: false, error: 'Bu isim zaten masada var.' };
      }
      const next: Player[] = [
        ...current,
        {
          id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          name: trimmed,
        },
      ];
      playersRef.current = next;
      setPlayers(next);
      savePlayers(next);
      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return { ok: true };
    },
    [settings.soundEnabled, settings.vibrationEnabled]
  );

  const updatePlayer = useCallback(
    (id: string, rawName: string) => {
      const trimmed = rawName.trim();
      if (!trimmed) {
        return { ok: false, error: 'İsim boş kalamaz.' };
      }
      if (trimmed.length > 24) {
        return { ok: false, error: 'İsim en fazla 24 karakter olsun.' };
      }
      const normalized = normalizeTr(trimmed);
      const current = playersRef.current;
      if (current.some((p) => p.id !== id && normalizeTr(p.name) === normalized)) {
        return { ok: false, error: 'Başka bir oyuncuda aynı isim var.' };
      }
      const next = current.map((p) => (p.id === id ? { ...p, name: trimmed } : p));
      playersRef.current = next;
      setPlayers(next);
      savePlayers(next);
      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return { ok: true };
    },
    [settings.soundEnabled, settings.vibrationEnabled]
  );

  const removePlayer = useCallback(
    (id: string) => {
      const next = playersRef.current.filter((p) => p.id !== id);
      playersRef.current = next;
      setPlayers(next);
      savePlayers(next);
      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    },
    [settings.soundEnabled, settings.vibrationEnabled]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const selectedCategoriesByGame = useMemo(() => {
    const map = {} as Record<GameId, string[]>;
    for (const game of GAMES) {
      const saved = categoryMap[game.id];
      if (!Array.isArray(saved) || saved.length === 0) {
        map[game.id] = [];
        continue;
      }
      const validIds = new Set(GAMES_BY_ID[game.id].categories.map((c) => c.id));
      map[game.id] = saved.filter((id) => validIds.has(id));
    }
    return map;
  }, [categoryMap]);

  const getSelectedCategories = useCallback(
    (gameId: GameId): string[] => selectedCategoriesByGame[gameId] ?? [],
    [selectedCategoriesByGame]
  );

  const setSelectedCategories = useCallback((gameId: GameId, categoryIds: string[]) => {
    setCategoryMap((prev) => {
      const next = { ...prev, [gameId]: categoryIds };
      saveCategorySelections(next);
      return next;
    });
  }, []);

  const openPenalty = useCallback(
    (targetName?: string, forceSober = false) => {
      if (settings.penaltyMode === 'off') return;
      const receiptNo = receiptCounterRef.current;
      receiptCounterRef.current += 1;

      playReceiptFeedback(settings.soundEnabled, settings.vibrationEnabled);

      if (settings.penaltyMode === 'alcohol' && !forceSober) {
        const drink = pickRandomDrink();
        setActivePenalty({
          receiptNo,
          targetName,
          mode: 'alcohol',
          drinkAmount: drink.amount,
          drinkUnit: drink.unit,
          drinkText: drink.text,
        });
      } else {
        setActivePenalty({
          receiptNo,
          targetName,
          mode: 'sober',
          card: drawNextPenaltyCard(),
        });
      }
    },
    [settings.penaltyMode, settings.soundEnabled, settings.vibrationEnabled, drawNextPenaltyCard]
  );

  const switchPenaltyToSoberCard = useCallback(() => {
    playReceiptFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setActivePenalty((prev) => {
      if (!prev) return null;
      return {
        receiptNo: prev.receiptNo,
        targetName: prev.targetName,
        mode: 'sober',
        card: drawNextPenaltyCard(),
      };
    });
  }, [settings.soundEnabled, settings.vibrationEnabled, drawNextPenaltyCard]);

  const drawAnotherSoberPenalty = useCallback(() => {
    playReceiptFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setActivePenalty((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        mode: 'sober',
        card: drawNextPenaltyCard(),
      };
    });
  }, [settings.soundEnabled, settings.vibrationEnabled, drawNextPenaltyCard]);

  const closePenalty = useCallback(() => {
    setActivePenalty(null);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      players,
      addPlayer,
      updatePlayer,
      removePlayer,
      settings,
      updateSettings,
      getSelectedCategories,
      setSelectedCategories,
      activePenalty,
      openPenalty,
      switchPenaltyToSoberCard,
      drawAnotherSoberPenalty,
      closePenalty,
      settingsOpen,
      setSettingsOpen,
      playersSheetOpen,
      setPlayersSheetOpen,
      isGameActive,
      setIsGameActive,
    }),
    [
      players,
      addPlayer,
      updatePlayer,
      removePlayer,
      settings,
      updateSettings,
      getSelectedCategories,
      setSelectedCategories,
      activePenalty,
      openPenalty,
      switchPenaltyToSoberCard,
      drawAnotherSoberPenalty,
      closePenalty,
      settingsOpen,
      playersSheetOpen,
      isGameActive,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
