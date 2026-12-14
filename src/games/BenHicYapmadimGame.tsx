import { useMemo, useState } from 'react';
import { DeckExhaustedCard } from '../components/DeckExhaustedCard';
import { GameCard } from '../components/GameCard';
import { ReceiptIcon } from '../components/icons/Icons';
import { useApp } from '../context/AppContext';
import { getBenHicYapmadimItems } from '../data/ben-hic-yapmadim';
import { useDeck } from '../lib/deck';
import { playErrorFeedback, playSuccessFeedback, playTapFeedback } from '../lib/feedback';
import type { Player } from '../types/game';

interface GameProps {
  players: Player[];
  selectedCategoryIds: string[];
  onBackToCategories: () => void;
}

const STARTING_FINGERS = 5;

export function BenHicYapmadimGame({
  players,
  selectedCategoryIds,
  onBackToCategories,
}: GameProps) {
  const { settings, openPenalty, getCustomDecksForGame } = useApp();
  const customDecks = getCustomDecksForGame('ben-hic-yapmadim');
  const pool = useMemo(
    () => getBenHicYapmadimItems(selectedCategoryIds, customDecks),
    [selectedCategoryIds, customDecks]
  );
  const deck = useDeck(pool, 'ben-hic-yapmadim');

  const [lives, setLives] = useState<Record<string, number>>({});
  const [tappedThisCard, setTappedThisCard] = useState<string[]>([]);
  const [cardNumber, setCardNumber] = useState(1);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [endedFromGame, setEndedFromGame] = useState(false);

  const getFingers = (playerId: string) => lives[playerId] ?? STARTING_FINGERS;

  const sortedPlayers = useMemo(() => {
    return [...players].sort((a, b) => getFingers(b.id) - getFingers(a.id));
  }, [players, lives]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleDidIt = (playerId: string) => {
    const already = tappedThisCard.includes(playerId);
    if (already) {
      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
      setTappedThisCard((prev) => prev.filter((id) => id !== playerId));
      setLives((prev) => ({
        ...prev,
        [playerId]: Math.min(STARTING_FINGERS, (prev[playerId] ?? STARTING_FINGERS) + 1),
      }));
    } else {
      const nextFingers = Math.max(0, getFingers(playerId) - 1);
      if (nextFingers === 0) {
        playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      } else {
        playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
      }
      setTappedThisCard((prev) => [...prev, playerId]);
      setLives((prev) => ({
        ...prev,
        [playerId]: nextFingers,
      }));
    }
  };

  const handleNextCard = () => {
    playSuccessFeedback(settings.soundEnabled, settings.vibrationEnabled);
    deck.markCurrentUsedAndAdvance();
    setTappedThisCard([]);
    setCardNumber((prev) => prev + 1);
  };

  const openBoard = (isEnd: boolean) => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setEndedFromGame(isEnd);
    setShowLeaderboard(true);
  };

  const resetAll = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setLives({});
    setTappedThisCard([]);
    setCardNumber(1);
    setEndedFromGame(false);
    setShowLeaderboard(false);
    deck.reshuffleAll();
  };

  if (showLeaderboard) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Parmak durumu</span>
          <span className="tabular-nums">{cardNumber - 1} kart oynandı</span>
        </div>

        <ul className="mt-4 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {sortedPlayers.map((player, index) => {
            const fingers = getFingers(player.id);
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
                <span
                  className={`font-mono-label text-xs font-medium ${
                    fingers === 0 ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {fingers}/{STARTING_FINGERS} parmak
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 space-y-2.5">
          {!endedFromGame && !deck.isExhausted && (
            <button
              type="button"
              onClick={() => {
                playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                setShowLeaderboard(false);
              }}
              className="tactile btn-primary h-12 w-full text-sm"
            >
              Oyuna devam et
            </button>
          )}
          <button
            type="button"
            onClick={resetAll}
            className="tactile btn-secondary h-12 w-full text-sm"
          >
            Sıfırla ve yeniden başla
          </button>
        </div>
      </div>
    );
  }

  if (deck.isExhausted || !deck.current) {
    return (
      <DeckExhaustedCard
        onReshuffle={() => deck.reshuffleAll()}
        onBackToCategories={onBackToCategories}
        secondaryAction={{
          label: 'Sıralamayı gör',
          onClick: () => openBoard(true),
        }}
      />
    );
  }

  const tappedPlayers = players.filter((p) => tappedThisCard.includes(p.id));
  const outPlayers = tappedPlayers.filter((p) => getFingers(p.id) === 0);
  const activeVariant = deck.current.categoryId === 'nsfw' ? 'nsfw' : 'hic';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="tabular-nums">
          Kart {cardNumber} · {deck.remaining} kaldı
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openBoard(false)}
            className="tactile text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Sıralama
          </button>
          <button
            type="button"
            onClick={() => openBoard(true)}
            className="tactile text-xs font-medium text-[var(--accent)]"
          >
            Bitir
          </button>
        </div>
      </div>

      <GameCard
        variant={activeVariant}
        categoryLabel={deck.current.categoryName}
        footerLabel="Yapanlar parmağını indirsin"
        showDeckStack
        cardKey={deck.current.id}
      >
        <p className="font-display py-4 text-center text-[22px] leading-[1.34] font-medium tracking-[-0.01em] text-[var(--paper-ink)]">
          {deck.current.text}
        </p>
      </GameCard>

      <div className="space-y-2.5 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <p className="text-xs font-medium text-[var(--text-secondary)]">
          Yapanlara dokun (geri almak için tekrar bas)
        </p>
        <div className="grid grid-cols-2 gap-2">
          {players.map((player) => {
            const fingers = getFingers(player.id);
            const selected = tappedThisCard.includes(player.id);
            return (
              <button
                key={player.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleDidIt(player.id)}
                className={`tactile flex h-11 items-center justify-between rounded-[var(--radius-sm)] border px-3 text-left text-sm ${
                  selected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                }`}
              >
                <span className="truncate font-medium">{player.name}</span>
                <span
                  className={`font-mono-label ml-2 shrink-0 text-xs ${
                    fingers === 0 ? 'font-semibold text-[var(--accent)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {fingers}/{STARTING_FINGERS}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {settings.penaltyMode !== 'off' && tappedPlayers.length > 0 && (
        <button
          type="button"
          onClick={() => {
            const target = (outPlayers.length > 0 ? outPlayers : tappedPlayers)
              .map((p) => p.name)
              .join(' & ');
            openPenalty(target);
          }}
          className="tactile btn-accent flex h-12 w-full items-center justify-center gap-2 text-sm"
        >
          <ReceiptIcon size={16} />
          <span>
            {outPlayers.length > 0
              ? `5 parmağı bitenlere ceza çek (${outPlayers.map((p) => p.name).join(', ')})`
              : `Yapanlara ceza çek (${tappedPlayers.map((p) => p.name).join(', ')})`}
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={handleNextCard}
        className="tactile btn-primary h-13 w-full text-sm"
      >
        Sonraki kart
      </button>
    </div>
  );
}
