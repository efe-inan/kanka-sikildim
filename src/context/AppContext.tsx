import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import penaltiesData from '../data/penalties.json';
import { GAMES, GAMES_BY_ID } from '../data/games';
import { shuffleArray } from '../lib/deck';
import { playReceiptFeedback, playTapFeedback } from '../lib/feedback';
import {
  type CategorySelectionMap,
  loadCategorySelections,
  loadCustomDecks,
  loadPlayers,
  loadSettings,
  saveCategorySelections,
  saveCustomDecks,
  savePlayers,
  saveSettings,
} from '../lib/storage';
import type {
  AppSettings,
  CustomCard,
  CustomDeck,
  GameId,
  PenaltyCard,
  PenaltyPayload,
  Player,
} from '../types/game';

const PENALTY_CARDS = penaltiesData as PenaltyCard[];

interface AppContextValue {
  players: Player[];
  addPlayer: (rawName: string) => { ok: boolean; error?: string };
  updatePlayer: (id: string, rawName: string) => { ok: boolean; error?: string };
  removePlayer: (id: string) => void;
  movePlayer: (id: string, direction: 'up' | 'down') => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  getSelectedCategories: (gameId: GameId) => string[];
  setSelectedCategories: (gameId: GameId, categoryIds: string[]) => void;
  customDecks: CustomDeck[];
  getCustomDecksForGame: (gameId: GameId) => CustomDeck[];
  createCustomDeck: (gameId: GameId, rawName: string) => { ok: boolean; deck?: CustomDeck; error?: string };
  deleteCustomDeck: (deckId: string) => void;
  addCustomCard: (deckId: string, card: Omit<CustomCard, 'id'>) => { ok: boolean; error?: string };
  removeCustomCard: (deckId: string, cardId: string) => void;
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
  const [customDecks, setCustomDecks] = useState<CustomDeck[]>(() => loadCustomDecks());
  const customDecksRef = useRef<CustomDeck[]>(customDecks);
  customDecksRef.current = customDecks;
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

  const movePlayer = useCallback(
    (id: string, direction: 'up' | 'down') => {
      const current = playersRef.current;
      const idx = current.findIndex((p) => p.id === id);
      if (idx < 0) return;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= current.length) return;
      const next = [...current];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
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

  const customDecksByGame = useMemo(() => {
    const map = {} as Record<GameId, CustomDeck[]>;
    for (const game of GAMES) {
      map[game.id] = customDecks.filter((d) => d.gameId === game.id);
    }
    return map;
  }, [customDecks]);

  const getCustomDecksForGame = useCallback(
    (gameId: GameId): CustomDeck[] => customDecksByGame[gameId] ?? [],
    [customDecksByGame]
  );

  const createCustomDeck = useCallback(
    (gameId: GameId, rawName: string) => {
      const trimmed = rawName.trim();
      if (!trimmed) {
        return { ok: false, error: 'Deste adı boş kalamaz.' };
      }
      if (trimmed.length > 28) {
        return { ok: false, error: 'Deste adı en fazla 28 karakter olsun.' };
      }
      const normalized = normalizeTr(trimmed);
      const current = customDecksRef.current;
      if (current.some((d) => d.gameId === gameId && normalizeTr(d.name) === normalized)) {
        return { ok: false, error: 'Bu oyunda aynı isimde deste zaten var.' };
      }
      const deck: CustomDeck = {
        id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        gameId,
        name: trimmed,
        cards: [],
      };
      const next = [...current, deck];
      customDecksRef.current = next;
      setCustomDecks(next);
      saveCustomDecks(next);
      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return { ok: true, deck };
    },
    [settings.soundEnabled, settings.vibrationEnabled]
  );

  const deleteCustomDeck = useCallback(
    (deckId: string) => {
      const current = customDecksRef.current;
      const target = current.find((d) => d.id === deckId);
      const next = current.filter((d) => d.id !== deckId);
      customDecksRef.current = next;
      setCustomDecks(next);
      saveCustomDecks(next);
      if (target) {
        setCategoryMap((prev) => {
          const existing = prev[target.gameId];
          if (!existing || !existing.includes(deckId)) return prev;
          const nextMap = { ...prev, [target.gameId]: existing.filter((id) => id !== deckId) };
          saveCategorySelections(nextMap);
          return nextMap;
        });
      }
      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    },
    [settings.soundEnabled, settings.vibrationEnabled]
  );

  const addCustomCard = useCallback(
    (deckId: string, card: Omit<CustomCard, 'id'>) => {
      const current = customDecksRef.current;
      const targetDeck = current.find((d) => d.id === deckId);
      if (!targetDeck) {
        return { ok: false, error: 'Deste bulunamadı.' };
      }
      const primary = card.primary.trim();
      if (!primary) {
        return { ok: false, error: 'Kart içeriği boş olamaz.' };
      }
      const secondary = card.secondary?.trim();
      if (targetDeck.gameId === 'yakin-kelime') {
        if (!secondary) {
          return { ok: false, error: 'Yakın kelime boş olamaz.' };
        }
        if (normalizeTr(secondary) === normalizeTr(primary)) {
          return { ok: false, error: 'İki kelime birbirinden farklı olmalı.' };
        }
      }
      let cleanedForbidden: string[] | undefined;
      if (card.forbidden) {
        cleanedForbidden = card.forbidden.map((w) => w.trim()).filter(Boolean);
        if (cleanedForbidden.length !== 5) {
          return { ok: false, error: 'Tam 5 yasak kelime yazmalısın.' };
        }
        const fNorms = new Set(cleanedForbidden.map((w) => normalizeTr(w)));
        if (fNorms.size !== 5) {
          return { ok: false, error: 'Yasak kelimeler birbirinden farklı olmalı.' };
        }
        if (fNorms.has(normalizeTr(primary))) {
          return { ok: false, error: 'Ana kelime yasak kelimelerde geçemez.' };
        }
      }
      const nextCard: CustomCard = {
        id: `cc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        primary,
        ...(secondary ? { secondary } : {}),
        ...(cleanedForbidden ? { forbidden: cleanedForbidden } : {}),
      };
      const next = current.map((d) =>
        d.id === deckId ? { ...d, cards: [...d.cards, nextCard] } : d
      );
      customDecksRef.current = next;
      setCustomDecks(next);
      saveCustomDecks(next);
      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return { ok: true };
    },
    [settings.soundEnabled, settings.vibrationEnabled]
  );

  const removeCustomCard = useCallback(
    (deckId: string, cardId: string) => {
      const current = customDecksRef.current;
      const targetDeck = current.find((d) => d.id === deckId);
      const next = current.map((d) =>
        d.id === deckId ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) } : d
      );
      customDecksRef.current = next;
      setCustomDecks(next);
      saveCustomDecks(next);
      if (targetDeck && targetDeck.cards.length <= 1) {
        setCategoryMap((prev) => {
          const existing = prev[targetDeck.gameId];
          if (!existing || !existing.includes(deckId)) return prev;
          const nextMap = { ...prev, [targetDeck.gameId]: existing.filter((id) => id !== deckId) };
          saveCategorySelections(nextMap);
          return nextMap;
        });
      }
      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    },
    [settings.soundEnabled, settings.vibrationEnabled]
  );

  const selectedCategoriesByGame = useMemo(() => {
    const map = {} as Record<GameId, string[]>;
    for (const game of GAMES) {
      const saved = categoryMap[game.id];
      if (!Array.isArray(saved) || saved.length === 0) {
        map[game.id] = [];
        continue;
      }
      const validIds = new Set([
        ...GAMES_BY_ID[game.id].categories.map((c) => c.id),
        ...customDecks
          .filter((d) => d.gameId === game.id && d.cards.length > 0)
          .map((d) => d.id),
      ]);
      map[game.id] = saved.filter((id) => validIds.has(id));
    }
    return map;
  }, [categoryMap, customDecks]);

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
      movePlayer,
      settings,
      updateSettings,
      getSelectedCategories,
      setSelectedCategories,
      customDecks,
      getCustomDecksForGame,
      createCustomDeck,
      deleteCustomDeck,
      addCustomCard,
      removeCustomCard,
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
      movePlayer,
      settings,
      updateSettings,
      getSelectedCategories,
      setSelectedCategories,
      customDecks,
      getCustomDecksForGame,
      createCustomDeck,
      deleteCustomDeck,
      addCustomCard,
      removeCustomCard,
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
