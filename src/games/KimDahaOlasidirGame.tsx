import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { DeckExhaustedCard } from '../components/DeckExhaustedCard';
import { GameCard } from '../components/GameCard';
import { ReceiptIcon } from '../components/icons/Icons';
import { useApp } from '../context/AppContext';
import {
  getKimDahaOlasidirItems,
  KIM_DAHA_OLASIDIR_TITLES,
} from '../data/kim-daha-olasidir';
import { useDeck } from '../lib/deck';
import { playCountdownTick, playSuccessFeedback, playTapFeedback } from '../lib/feedback';
import type { Player } from '../types/game';

interface GameProps {
  players: Player[];
  selectedCategoryIds: string[];
  onBackToCategories: () => void;
}

type Phase = 'question' | 'countdown' | 'point' | 'vote' | 'roundResult' | 'leaderboard';

export function KimDahaOlasidirGame({
  players,
  selectedCategoryIds,
  onBackToCategories,
}: GameProps) {
  const { settings, openPenalty, getCustomDecksForGame } = useApp();
  const customDecks = getCustomDecksForGame('kim-daha-olasidir');
  const pool = useMemo(
    () => getKimDahaOlasidirItems(selectedCategoryIds, customDecks),
    [selectedCategoryIds, customDecks]
  );
  const deck = useDeck(pool, 'kim-daha-olasidir');

  const [phase, setPhase] = useState<Phase>('question');
  const [countdown, setCountdown] = useState(3);
  const [roundNumber, setRoundNumber] = useState(1);
  const [completedRounds, setCompletedRounds] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [lastPickedId, setLastPickedId] = useState<string | null>(null);
  const [endedFromGame, setEndedFromGame] = useState(false);
  const [awardedTitle, setAwardedTitle] = useState<string>(
    () => KIM_DAHA_OLASIDIR_TITLES[Math.floor(Math.random() * KIM_DAHA_OLASIDIR_TITLES.length)]
  );

  useEffect(() => {
    if (phase !== 'countdown') return;

    playCountdownTick(settings.soundEnabled, settings.vibrationEnabled, false);
    const timer = window.setTimeout(() => {
      if (countdown > 1) {
        setCountdown((prev) => prev - 1);
      } else {
        playCountdownTick(settings.soundEnabled, settings.vibrationEnabled, true);
        setPhase('point');
      }
    }, 800);

    return () => window.clearTimeout(timer);
  }, [phase, countdown, settings.soundEnabled, settings.vibrationEnabled]);

  const sortedPlayers = useMemo(() => {
    return [...players].sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0));
  }, [players, scores]);

  const topPlayer = sortedPlayers[0];
  const topScore = topPlayer ? scores[topPlayer.id] ?? 0 : 0;
  const topPlayers = topScore > 0 ? sortedPlayers.filter((p) => (scores[p.id] ?? 0) === topScore) : [];
  const lastPickedPlayer = players.find((p) => p.id === lastPickedId) ?? null;

  const startCountdown = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setCountdown(3);
    setPhase('countdown');
  };

  const handleSelectWinner = (playerId: string | null) => {
    if (playerId) {
      playSuccessFeedback(settings.soundEnabled, settings.vibrationEnabled);
      setScores((prev) => ({ ...prev, [playerId]: (prev[playerId] ?? 0) + 1 }));
    } else {
      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    }
    setCompletedRounds((prev) => prev + 1);
    setLastPickedId(playerId);
    setPhase('roundResult');
  };

  const handleNextQuestion = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    deck.markCurrentUsedAndAdvance();
    setRoundNumber((prev) => prev + 1);
    setLastPickedId(null);
    setPhase('question');
  };

  const openLeaderboard = (isEnd: boolean) => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    if (isEnd) {
      setAwardedTitle(
        KIM_DAHA_OLASIDIR_TITLES[Math.floor(Math.random() * KIM_DAHA_OLASIDIR_TITLES.length)]
      );
    }
    setEndedFromGame(isEnd);
    setPhase('leaderboard');
  };

  const resetAll = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setScores({});
    setRoundNumber(1);
    setCompletedRounds(0);
    setLastPickedId(null);
    setEndedFromGame(false);
    setAwardedTitle(
      KIM_DAHA_OLASIDIR_TITLES[Math.floor(Math.random() * KIM_DAHA_OLASIDIR_TITLES.length)]
    );
    deck.reshuffleAll();
    setPhase('question');
  };

  if (phase === 'leaderboard') {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Sıralama</span>
          <span className="tabular-nums">{completedRounds} tur oynandı</span>
        </div>

        {topPlayers.length > 0 ? (
          <div className="mt-4 border-y border-[var(--border-hairline)] py-5 text-center">
            <p className="text-xs text-[var(--text-secondary)]">
              {topPlayers.length > 1 ? 'Ortak unvan' : 'Gecenin unvanı'}
            </p>
            <h2 className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
              {topPlayers.map((p) => p.name).join(' & ')}
            </h2>
            <p className="mt-2 inline-block text-sm font-medium text-[var(--accent)]">
              “{awardedTitle}”
            </p>
          </div>
        ) : (
          <p className="mt-4 border-y border-[var(--border-hairline)] py-4 text-center text-sm text-[var(--text-secondary)]">
            Henüz kimseye puan yazılmadı.
          </p>
        )}

        <ul className="divide-y divide-[var(--border-hairline)]">
          {sortedPlayers.map((player, index) => {
            const pts = scores[player.id] ?? 0;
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
                <span className="tabular-nums text-[var(--text-secondary)]">{pts} kez</span>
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
                setPhase('question');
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

  if (deck.isExhausted && phase === 'question') {
    return (
      <DeckExhaustedCard
        onReshuffle={() => deck.reshuffleAll()}
        onBackToCategories={onBackToCategories}
        secondaryAction={{
          label: 'Sıralamayı gör',
          onClick: () => openLeaderboard(true),
        }}
      />
    );
  }

  const activeVariant = deck.current?.categoryId === 'nsfw' ? 'nsfw' : 'kim';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="tabular-nums">
          Soru {roundNumber} · {deck.remaining} kaldı
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openLeaderboard(false)}
            className="tactile text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Sıralama
          </button>
          <button
            type="button"
            onClick={() => openLeaderboard(true)}
            className="tactile text-xs font-medium text-[var(--accent)]"
          >
            Bitir
          </button>
        </div>
      </div>

      {/* SORU KARTI */}
      {phase === 'question' && deck.current && (
        <div className="space-y-5">
          <GameCard
            variant={activeVariant}
            categoryLabel={deck.current.categoryName}
            footerLabel="Hazır deyince 3-2-1 sayar"
            showDeckStack
            cardKey={deck.current.id}
          >
            <p className="font-display py-4 text-center text-[23px] leading-[1.32] font-medium tracking-[-0.01em] text-[var(--paper-ink)]">
              {deck.current.text}
            </p>
          </GameCard>

          <button
            type="button"
            onClick={startCountdown}
            className="tactile btn-primary h-13 w-full text-sm"
          >
            Hazır (3-2-1)
          </button>
        </div>
      )}

      {/* 3-2-1 GERİ SAYIM */}
      {phase === 'countdown' && (
        <div className="surface-table flex min-h-[320px] flex-col items-center justify-center rounded-[20px] border border-[var(--border-strong)] p-6 text-center shadow-[var(--shadow-paper)]">
          <p className="text-xs text-[var(--text-secondary)]">Parmağını hazırla</p>
          <AnimatePresence mode="wait">
            <motion.div
              key={countdown}
              initial={{ scale: 0.86, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.08, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="font-display tabular-nums mt-3 text-[88px] leading-none font-medium text-[var(--text-primary)]"
            >
              {countdown}
            </motion.div>
          </AnimatePresence>
          <p className="mt-6 max-w-[30ch] text-xs leading-relaxed text-[var(--text-muted)]">
            {deck.current?.text}
          </p>
        </div>
      )}

      {/* GÖSTERİN */}
      {phase === 'point' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5"
        >
          <GameCard variant={activeVariant} footerLabel="Herkes işaret ettiği kişide kalsın">
            <div className="flex min-h-[210px] flex-col items-center justify-center py-4 text-center">
              <span className="stamp">Şimdi</span>
              <h2 className="font-display mt-4 text-4xl font-medium tracking-[-0.02em] text-[var(--paper-ink)]">
                Gösterin
              </h2>
            </div>
          </GameCard>

          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              setPhase('vote');
            }}
            className="tactile btn-primary h-13 w-full text-sm"
          >
            Kim çıktı, seçelim
          </button>
        </motion.div>
      )}

      {/* KİM ÇIKTI */}
      {phase === 'vote' && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div>
            <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
              Kim çıktı?
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              En çok gösterilen kişiye 1 puan yazılır.
            </p>
          </div>

          <div className="border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
            {players.map((player) => (
              <button
                key={player.id}
                type="button"
                onClick={() => handleSelectWinner(player.id)}
                className="tactile flex h-13 w-full items-center justify-between px-2 text-left hover:bg-[var(--bg-elevated)]"
              >
                <span className="font-medium text-[var(--text-primary)]">{player.name}</span>
                <span className="tabular-nums text-xs text-[var(--text-muted)]">
                  {scores[player.id] ?? 0} puan
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleSelectWinner(null)}
            className="tactile btn-secondary h-11 w-full text-xs"
          >
            Kimse çıkmadı / Berabere
          </button>
        </div>
      )}

      {/* TUR SONUCU */}
      {phase === 'roundResult' && (
        <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
          {lastPickedPlayer ? (
            <div className="text-center">
              <p className="text-xs text-[var(--text-muted)]">+1 puan</p>
              <h2 className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
                {lastPickedPlayer.name} çıktı
              </h2>
              <p className="tabular-nums mt-1 text-xs text-[var(--text-secondary)]">
                Toplam {scores[lastPickedPlayer.id] ?? 0} kez seçildi
              </p>

              {settings.penaltyMode !== 'off' && (
                <button
                  type="button"
                  onClick={() => openPenalty(lastPickedPlayer.name)}
                  className="tactile btn-accent mt-5 flex h-12 w-full items-center justify-center gap-2 text-sm"
                >
                  <ReceiptIcon size={16} />
                  <span>Ceza çek ({lastPickedPlayer.name})</span>
                </button>
              )}
            </div>
          ) : (
            <div className="py-2 text-center">
              <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
                Berabere kaldı
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Bu turda kimseye puan veya ceza yazılmadı.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => openLeaderboard(true)}
              className="tactile btn-secondary h-12 text-sm"
            >
              Sıralamayı gör
            </button>
            <button
              type="button"
              onClick={handleNextQuestion}
              className="tactile btn-primary h-12 text-sm"
            >
              Sonraki soru
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
