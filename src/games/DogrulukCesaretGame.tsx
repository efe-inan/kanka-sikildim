import { useMemo, useState } from 'react';
import { DeckExhaustedCard } from '../components/DeckExhaustedCard';
import { GameCard } from '../components/GameCard';
import { CheckIcon, DiceIcon, FlameIcon, ReceiptIcon } from '../components/icons/Icons';
import { useApp } from '../context/AppContext';
import { getDogrulukCesaretItems } from '../data/dogruluk-cesaret';
import { useDeck } from '../lib/deck';
import { playErrorFeedback, playSuccessFeedback, playTapFeedback } from '../lib/feedback';
import type { Player } from '../types/game';

interface GameProps {
  players: Player[];
  selectedCategoryIds: string[];
  onBackToCategories: () => void;
}

type Phase = 'choose' | 'card' | 'scoreboard';
type PromptMode = 'truth' | 'dare';

export function DogrulukCesaretGame({
  players,
  selectedCategoryIds,
  onBackToCategories,
}: GameProps) {
  const { settings, openPenalty, getCustomDecksForGame } = useApp();
  const customDecks = getCustomDecksForGame('dogruluk-cesaret');
  const pool = useMemo(
    () => getDogrulukCesaretItems(selectedCategoryIds, customDecks),
    [selectedCategoryIds, customDecks]
  );

  const truthPool = useMemo(() => pool.filter((item) => item.type === 'truth'), [pool]);
  const darePool = useMemo(() => pool.filter((item) => item.type === 'dare'), [pool]);

  const truthDeck = useDeck(truthPool, 'dogruluk-cesaret-truth');
  const dareDeck = useDeck(darePool, 'dogruluk-cesaret-dare');

  const [phase, setPhase] = useState<Phase>('choose');
  const [activeMode, setActiveMode] = useState<PromptMode>('truth');
  const [playerIndex, setPlayerIndex] = useState(0);
  const [truthCounts, setTruthCounts] = useState<Record<string, number>>({});
  const [dareCounts, setDareCounts] = useState<Record<string, number>>({});

  const safeLen = Math.max(1, players.length);
  const currentPlayer = players.length > 0 ? players[playerIndex % players.length] : undefined;

  const sortedPlayers = useMemo(() => {
    return [...players].sort(
      (a, b) =>
        (truthCounts[b.id] ?? 0) +
        (dareCounts[b.id] ?? 0) -
        ((truthCounts[a.id] ?? 0) + (dareCounts[a.id] ?? 0))
    );
  }, [players, truthCounts, dareCounts]);

  const pickRandomPlayer = () => {
    if (players.length <= 1) return;
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    let next = Math.floor(Math.random() * players.length);
    if (next === playerIndex % players.length) {
      next = (next + 1) % players.length;
    }
    setPlayerIndex(next);
  };

  const startPrompt = (mode: PromptMode) => {
    const targetDeck = mode === 'truth' ? truthDeck : dareDeck;
    if (targetDeck.totalInPool === 0) {
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return;
    }
    if (targetDeck.isExhausted) {
      targetDeck.reshuffleAll();
    }
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setActiveMode(mode);
    setPhase('card');
  };

  const activeDeck = activeMode === 'truth' ? truthDeck : dareDeck;

  const advanceTurn = () => {
    activeDeck.markCurrentUsedAndAdvance();
    setPlayerIndex((prev) => (prev + 1) % safeLen);
    setPhase('choose');
  };

  const handleCompleted = () => {
    if (!currentPlayer) return;
    playSuccessFeedback(settings.soundEnabled, settings.vibrationEnabled);
    if (activeMode === 'truth') {
      setTruthCounts((prev) => ({ ...prev, [currentPlayer.id]: (prev[currentPlayer.id] ?? 0) + 1 }));
    } else {
      setDareCounts((prev) => ({ ...prev, [currentPlayer.id]: (prev[currentPlayer.id] ?? 0) + 1 }));
    }
    advanceTurn();
  };

  const handlePassWithPenalty = () => {
    if (settings.penaltyMode !== 'off' && currentPlayer) {
      openPenalty(currentPlayer.name);
    } else {
      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    }
    advanceTurn();
  };

  if (pool.length === 0) {
    return (
      <DeckExhaustedCard
        onReshuffle={() => {
          truthDeck.reshuffleAll();
          dareDeck.reshuffleAll();
        }}
        onBackToCategories={onBackToCategories}
      />
    );
  }

  if (phase === 'scoreboard') {
    return (
      <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Tamamlananlar</span>
          <span>Doğruluk / Cesaret</span>
        </div>

        <ul className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {sortedPlayers.map((player, index) => {
            const t = truthCounts[player.id] ?? 0;
            const d = dareCounts[player.id] ?? 0;
            return (
              <li key={player.id} className="flex items-center justify-between py-3 text-sm">
                <span className="flex items-center gap-3 min-w-0">
                  <span className="tabular-nums w-5 text-xs text-[var(--text-muted)]">
                    {index + 1}.
                  </span>
                  <span className="truncate font-medium text-[var(--text-primary)]">
                    {player.name}
                  </span>
                </span>
                <span className="font-mono-label text-xs text-[var(--text-secondary)]">
                  {t}D · {d}C
                </span>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={() => {
            playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
            setPhase('choose');
          }}
          className="tactile btn-primary h-12 w-full text-sm"
        >
          Oyuna dön
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="tabular-nums">
          {truthDeck.remaining} doğruluk · {dareDeck.remaining} cesaret
        </span>
        <button
          type="button"
          onClick={() => {
            playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
            setPhase('scoreboard');
          }}
          className="tactile text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          Skor tablosu
        </button>
      </div>

      {/* SEÇİM EKRANI */}
      {phase === 'choose' && currentPlayer && (
        <div className="surface-table space-y-5 rounded-[20px] border border-[var(--border-strong)] p-6 text-center shadow-[var(--shadow-paper)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-base)] text-[var(--accent)]">
            <FlameIcon size={22} />
          </div>

          <div>
            <p className="text-xs text-[var(--text-secondary)]">Sıradaki oyuncu</p>
            <h2 className="font-display mt-1 text-3xl font-medium text-[var(--text-primary)]">
              {currentPlayer.name}
            </h2>
            {players.length > 1 && (
              <button
                type="button"
                onClick={pickRandomPlayer}
                className="tactile mt-3 inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--brass)]/35 bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--brass)] hover:bg-[var(--bg-elevated)]"
              >
                <DiceIcon size={14} />
                <span>Rastgele seç</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              disabled={truthPool.length === 0}
              onClick={() => startPrompt('truth')}
              className="tactile btn-primary flex h-14 flex-col items-center justify-center gap-0.5 text-sm disabled:opacity-35"
            >
              <span>Doğruluk</span>
              <span className="font-mono-label text-[10px] opacity-75">
                {truthPool.length === 0 ? 'Kart yok' : `${truthDeck.remaining} kart`}
              </span>
            </button>

            <button
              type="button"
              disabled={darePool.length === 0}
              onClick={() => startPrompt('dare')}
              className="tactile btn-accent flex h-14 flex-col items-center justify-center gap-0.5 text-sm disabled:opacity-35"
            >
              <span>Cesaret</span>
              <span className="font-mono-label text-[10px] opacity-85">
                {darePool.length === 0 ? 'Kart yok' : `${dareDeck.remaining} kart`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* KART EKRANI */}
      {phase === 'card' && (
        activeDeck.isExhausted || !activeDeck.current ? (
          <DeckExhaustedCard
            onReshuffle={() => activeDeck.reshuffleAll()}
            onBackToCategories={onBackToCategories}
            secondaryAction={{
              label: 'Diğer seçime dön',
              onClick: () => setPhase('choose'),
            }}
          />
        ) : (
          <div className="space-y-4">
            <GameCard
              variant={activeDeck.current.categoryId === 'nsfw' ? 'nsfw' : 'dc'}
              categoryLabel={activeDeck.current.categoryName}
              footerLabel={`${currentPlayer?.name ?? ''} sırası`}
              showDeckStack
              cardKey={activeDeck.current.id}
            >
              <div className="py-2 text-center">
                <span className="stamp">
                  {activeMode === 'truth' ? 'Doğruluk' : 'Cesaret'}
                </span>
                <p className="font-display mt-4 text-[22px] leading-[1.34] font-medium text-[var(--paper-ink)]">
                  {activeDeck.current.text}
                </p>
              </div>
            </GameCard>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleCompleted}
                className="tactile btn-primary flex h-13 w-full items-center justify-center gap-2 text-sm"
              >
                <CheckIcon size={17} />
                <span>Yaptım (+1)</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                    activeDeck.markCurrentUsedAndAdvance();
                  }}
                  className="tactile btn-secondary h-11 text-xs"
                >
                  Başka kart
                </button>

                <button
                  type="button"
                  onClick={handlePassWithPenalty}
                  className="tactile btn-accent flex h-11 items-center justify-center gap-1.5 text-xs"
                >
                  <ReceiptIcon size={15} />
                  <span>{settings.penaltyMode !== 'off' ? 'Pas → Ceza çek' : 'Pas geç'}</span>
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
