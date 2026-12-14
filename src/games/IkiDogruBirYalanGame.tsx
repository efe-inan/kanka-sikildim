import { useMemo, useState } from 'react';
import { DeckExhaustedCard } from '../components/DeckExhaustedCard';
import { GameCard } from '../components/GameCard';
import { MaskIcon, ReceiptIcon } from '../components/icons/Icons';
import { useApp } from '../context/AppContext';
import { getIkiDogruBirYalanItems } from '../data/iki-dogru-bir-yalan';
import { useDeck } from '../lib/deck';
import { playErrorFeedback, playSuccessFeedback, playTapFeedback } from '../lib/feedback';
import type { Player } from '../types/game';

interface GameProps {
  players: Player[];
  selectedCategoryIds: string[];
  onBackToCategories: () => void;
}

type Phase = 'tell' | 'reveal' | 'roundDone' | 'final';

export function IkiDogruBirYalanGame({
  players,
  selectedCategoryIds,
  onBackToCategories,
}: GameProps) {
  const { settings, openPenalty, getCustomDecksForGame } = useApp();
  const customDecks = getCustomDecksForGame('iki-dogru-bir-yalan');
  const pool = useMemo(
    () => getIkiDogruBirYalanItems(selectedCategoryIds, customDecks),
    [selectedCategoryIds, customDecks]
  );
  const deck = useDeck(pool, 'iki-dogru-bir-yalan');

  const [phase, setPhase] = useState<Phase>('tell');
  const [playerIndex, setPlayerIndex] = useState(0);
  const [roundSet, setRoundSet] = useState(1);
  const [playerScores, setPlayerScores] = useState<Record<string, number>>({});
  const [groupScore, setGroupScore] = useState(0);
  const [lastOutcome, setLastOutcome] = useState<'caught' | 'fooled' | null>(null);

  const currentPlayer = players.length > 0 ? players[playerIndex % players.length] : undefined;

  const sortedLeaderboard = useMemo(() => {
    return [...players].sort((a, b) => (playerScores[b.id] ?? 0) - (playerScores[a.id] ?? 0));
  }, [players, playerScores]);

  const handleGroupGuessedRight = () => {
    playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setGroupScore((prev) => prev + 1);
    setLastOutcome('caught');
    setPhase('roundDone');
  };

  const handleNarratorFooledGroup = () => {
    if (!currentPlayer) return;
    playSuccessFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setPlayerScores((prev) => ({
      ...prev,
      [currentPlayer.id]: (prev[currentPlayer.id] ?? 0) + 1,
    }));
    setLastOutcome('fooled');
    setPhase('roundDone');
  };

  const handleNext = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    deck.markCurrentUsedAndAdvance();
    if (playerIndex + 1 >= players.length) {
      setPhase('final');
    } else {
      setPlayerIndex((prev) => prev + 1);
      setLastOutcome(null);
      setPhase('tell');
    }
  };

  const playAnotherRoundSet = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setRoundSet((prev) => prev + 1);
    setPlayerIndex(0);
    setLastOutcome(null);
    setPhase('tell');
  };

  const resetAll = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setRoundSet(1);
    setPlayerIndex(0);
    setPlayerScores({});
    setGroupScore(0);
    setLastOutcome(null);
    deck.reshuffleAll();
    setPhase('tell');
  };

  if (phase === 'final') {
    return (
      <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Tur sonu sıralaması</span>
          <span className="tabular-nums">{roundSet}. tur bitti</span>
        </div>

        <div className="flex items-center justify-between border-y border-[var(--border-hairline)] py-3 text-sm">
          <span className="text-[var(--text-secondary)]">Grubun yakaladığı yalan</span>
          <span className="tabular-nums font-semibold text-[var(--semantic-positive)]">
            {groupScore} puan
          </span>
        </div>

        <ul className="divide-y divide-[var(--border-hairline)]">
          {sortedLeaderboard.map((player, index) => (
            <li key={player.id} className="flex items-center justify-between py-3 text-sm">
              <span className="flex items-center gap-3 min-w-0">
                <span className="tabular-nums w-5 text-xs text-[var(--text-muted)]">
                  {index + 1}.
                </span>
                <span className="truncate font-medium text-[var(--text-primary)]">
                  {player.name}
                </span>
              </span>
              <span className="tabular-nums text-[var(--text-secondary)]">
                {playerScores[player.id] ?? 0} puan
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={playAnotherRoundSet}
            className="tactile btn-primary h-12 w-full text-sm"
          >
            Bir tur daha oyna
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="tactile btn-secondary h-12 w-full text-sm"
          >
            Sıfırla ve baştan başla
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
      />
    );
  }

  const activeVariant = deck.current.categoryId === 'nsfw' ? 'nsfw' : 'yalan';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="tabular-nums">
          {roundSet}. tur · Oyuncu {playerIndex + 1}/{Math.max(1, players.length)} · {deck.remaining} konu
        </span>
        <span className="tabular-nums">Grup skoru: {groupScore}</span>
      </div>

      {/* ANLATMA */}
      {phase === 'tell' && currentPlayer && (
        <div className="space-y-5">
          <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <MaskIcon size={18} className="shrink-0 text-[var(--text-muted)]" />
              <div className="min-w-0">
                <p className="text-xs text-[var(--text-muted)]">Anlatıcı</p>
                <p className="font-display truncate text-lg font-medium text-[var(--text-primary)]">
                  {currentPlayer.name}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                deck.markCurrentUsedAndAdvance();
              }}
              className="tactile btn-secondary h-9 shrink-0 px-3 text-xs"
            >
              Başka konu
            </button>
          </div>

          <GameCard
            variant={activeVariant}
            categoryLabel={deck.current.categoryName}
            footerLabel="2 doğru, 1 yalan cümle söyle"
            showDeckStack
            cardKey={deck.current.id}
          >
            <h2 className="font-display py-3 text-center text-2xl leading-snug font-medium text-[var(--paper-ink)]">
              {deck.current.topic}
            </h2>
          </GameCard>

          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              setPhase('reveal');
            }}
            className="tactile btn-primary h-13 w-full text-sm"
          >
            Yalanı açıklamaya geç
          </button>
        </div>
      )}

      {/* AÇIKLAMA */}
      {phase === 'reveal' && currentPlayer && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center">
          <p className="text-xs text-[var(--text-muted)]">Karar anı</p>
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            {currentPlayer.name} yalanını açıklasın
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Grup yalanı doğru bildi mi, yoksa {currentPlayer.name} herkesi kandırdı mı?
          </p>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={handleGroupGuessedRight}
              className="tactile btn-accent h-13 w-full text-sm"
            >
              Grup doğru bildi (Grup +1)
            </button>
            <button
              type="button"
              onClick={handleNarratorFooledGroup}
              className="tactile btn-primary h-13 w-full text-sm"
            >
              Grup bilemedi ({currentPlayer.name} +1)
            </button>
          </div>
        </div>
      )}

      {/* TUR SONUCU */}
      {phase === 'roundDone' && currentPlayer && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center">
          {lastOutcome === 'caught' ? (
            <>
              <span className="stamp">Yalan yakalandı</span>
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                Grup +1 puan aldı
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {currentPlayer.name} yalanını yutturamadı.
              </p>
              {settings.penaltyMode !== 'off' && (
                <button
                  type="button"
                  onClick={() => openPenalty(currentPlayer.name)}
                  className="tactile btn-accent flex h-12 w-full items-center justify-center gap-2 text-sm"
                >
                  <ReceiptIcon size={16} />
                  <span>Ceza çek ({currentPlayer.name})</span>
                </button>
              )}
            </>
          ) : (
            <>
              <p className="text-xs font-medium text-[var(--semantic-positive)]">Yalan geçti</p>
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                {currentPlayer.name} +1 puan aldı
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Kimse çakmadı, temiz sıyrıldın.
              </p>
            </>
          )}

          <button
            type="button"
            onClick={handleNext}
            className="tactile btn-primary h-12 w-full text-sm"
          >
            {playerIndex + 1 >= players.length ? 'Genel sıralamayı gör' : 'Sıradaki oyuncu'}
          </button>
        </div>
      )}
    </div>
  );
}
