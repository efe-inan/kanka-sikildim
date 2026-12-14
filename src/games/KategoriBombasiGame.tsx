import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DeckExhaustedCard } from '../components/DeckExhaustedCard';
import { GameCard } from '../components/GameCard';
import { BombIcon, ReceiptIcon } from '../components/icons/Icons';
import { useApp } from '../context/AppContext';
import { getKategoriBombasiItems } from '../data/kategori-bombasi';
import { useDeck } from '../lib/deck';
import {
  playBombTick,
  playBoomFeedback,
  playErrorFeedback,
  playTapFeedback,
} from '../lib/feedback';
import type { Player } from '../types/game';

interface GameProps {
  players: Player[];
  selectedCategoryIds: string[];
  onBackToCategories: () => void;
  isPausedByModal?: boolean;
}

type Phase = 'ready' | 'running' | 'exploded';

export function KategoriBombasiGame({
  players,
  selectedCategoryIds,
  onBackToCategories,
  isPausedByModal = false,
}: GameProps) {
  const { settings, openPenalty, getCustomDecksForGame } = useApp();
  const customDecks = getCustomDecksForGame('kategori-bombasi');
  const pool = useMemo(
    () => getKategoriBombasiItems(selectedCategoryIds, customDecks),
    [selectedCategoryIds, customDecks]
  );
  const deck = useDeck(pool, 'kategori-bombasi');

  const [phase, setPhase] = useState<Phase>('ready');
  const [turnIndex, setTurnIndex] = useState(0);
  const [starterIndex, setStarterIndex] = useState(0);
  const [explosions, setExplosions] = useState<Record<string, number>>({});
  const [explodedPlayerId, setExplodedPlayerId] = useState<string | null>(null);
  const [objectionNotice, setObjectionNotice] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [urgencyLevel, setUrgencyLevel] = useState(0);
  const [explodedVariant, setExplodedVariant] = useState<'bomba' | 'nsfw'>('bomba');

  const soundRef = useRef(settings.soundEnabled);
  const vibRef = useRef(settings.vibrationEnabled);
  const turnIndexRef = useRef(turnIndex);
  const playersRef = useRef(players);
  const activeVariantRef = useRef<'bomba' | 'nsfw'>('bomba');
  const totalMsRef = useRef(0);
  const remainingMsRef = useRef(0);

  soundRef.current = settings.soundEnabled;
  vibRef.current = settings.vibrationEnabled;
  turnIndexRef.current = turnIndex;
  playersRef.current = players;
  activeVariantRef.current = deck.current?.categoryId === 'nsfw' ? 'nsfw' : 'bomba';

  useEffect(() => {
    if (phase !== 'running' || isPausedByModal) return;

    const remainingTotal = remainingMsRef.current > 0 ? remainingMsRef.current : 1000;
    const totalMs = totalMsRef.current > 0 ? totalMsRef.current : remainingTotal;
    const endAt = Date.now() + remainingTotal;
    const startAt = endAt - totalMs;

    let tickTimerId: number | null = null;
    let cancelled = false;
    let exploded = false;

    const scheduleTick = () => {
      if (cancelled) return;
      const now = Date.now();
      const remaining = endAt - now;
      if (remaining <= 0) return;

      const progress = Math.min(1, Math.max(0, (now - startAt) / totalMs));
      setUrgencyLevel(progress);
      playBombTick(soundRef.current, vibRef.current, progress);

      const nextInterval = Math.round(960 - progress * 760);
      tickTimerId = window.setTimeout(scheduleTick, Math.max(180, nextInterval));
    };

    const boomTimerId = window.setTimeout(() => {
      if (cancelled) return;
      exploded = true;
      remainingMsRef.current = 0;
      const list = playersRef.current;
      const victim = list.length > 0 ? list[turnIndexRef.current % list.length] : undefined;
      playBoomFeedback(soundRef.current, vibRef.current);
      setExplodedVariant(activeVariantRef.current);
      if (victim) {
        setExplodedPlayerId(victim.id);
        setExplosions((prev) => ({ ...prev, [victim.id]: (prev[victim.id] ?? 0) + 1 }));
      }
      setUrgencyLevel(1);
      setPhase('exploded');
    }, remainingTotal);

    scheduleTick();

    return () => {
      cancelled = true;
      if (!exploded) {
        remainingMsRef.current = Math.max(200, endAt - Date.now());
      }
      window.clearTimeout(boomTimerId);
      if (tickTimerId !== null) window.clearTimeout(tickTimerId);
    };
  }, [phase, isPausedByModal]);

  const safePlayerCount = Math.max(1, players.length);
  const currentPlayer = players.length > 0 ? players[turnIndex % players.length] : undefined;
  const explodedPlayer = players.find((p) => p.id === explodedPlayerId) ?? currentPlayer;

  const sortedExplosions = useMemo(() => {
    return [...players].sort((a, b) => (explosions[b.id] ?? 0) - (explosions[a.id] ?? 0));
  }, [players, explosions]);

  const startBomb = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    const totalMs = (20 + Math.floor(Math.random() * 41)) * 1000;
    totalMsRef.current = totalMs;
    remainingMsRef.current = totalMs;
    setTurnIndex(starterIndex % safePlayerCount);
    setObjectionNotice(false);
    setUrgencyLevel(0);
    setPhase('running');
  };

  const passToNext = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setObjectionNotice(false);
    setTurnIndex((prev) => (prev + 1) % safePlayerCount);
  };

  const triggerObjection = () => {
    playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setObjectionNotice(true);
  };

  const prepareNextRound = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    deck.markCurrentUsedAndAdvance();
    const nextStarter = (starterIndex + 1) % safePlayerCount;
    setStarterIndex(nextStarter);
    setTurnIndex(nextStarter);
    setExplodedPlayerId(null);
    setObjectionNotice(false);
    setUrgencyLevel(0);
    setPhase('ready');
  };

  if (deck.isExhausted && phase === 'ready') {
    return (
      <DeckExhaustedCard
        onReshuffle={() => deck.reshuffleAll()}
        onBackToCategories={onBackToCategories}
      />
    );
  }

  const pulseDuration = Math.max(0.28, 0.95 - urgencyLevel * 0.65);
  const activeVariant = deck.current?.categoryId === 'nsfw' ? 'nsfw' : 'bomba';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span className="tabular-nums">{deck.remaining} konu kaldı</span>
        <button
          type="button"
          onClick={() => {
            playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
            setShowStats((prev) => !prev);
          }}
          className="tactile font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          {showStats ? 'Tabloyu gizle' : 'Patlama sayıları'}
        </button>
      </div>

      {showStats && (
        <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-muted)]">Patlama tablosu</p>
          <ul className="mt-2 divide-y divide-[var(--border-hairline)]">
            {sortedExplosions.map((player) => (
              <li
                key={player.id}
                className="flex items-center justify-between py-2 text-sm"
              >
                <span className="text-[var(--text-primary)]">{player.name}</span>
                <span className="tabular-nums font-medium text-[var(--accent)]">
                  {explosions[player.id] ?? 0} kez
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* HAZIR */}
      {phase === 'ready' && deck.current && (
        <div className="surface-table space-y-5 rounded-[20px] border border-[var(--border-strong)] p-6 text-center shadow-[var(--shadow-paper)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-base)] text-[var(--accent)]">
            <BombIcon size={22} />
          </div>

          <div>
            <p className="text-xs text-[var(--text-secondary)]">İlk cevap sırası</p>
            <h2 className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
              {players[starterIndex % safePlayerCount]?.name}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
              Süre gizli (20–60 sn). Başlatınca kart açılır, tik tak hızlandıkça eli çabuk tut.
            </p>
          </div>

          <button
            type="button"
            onClick={startBomb}
            className="tactile btn-accent h-13 w-full text-sm"
          >
            Bombayı başlat
          </button>
        </div>
      )}

      {/* BOMBA ÇALIŞIYOR */}
      {phase === 'running' && deck.current && (
        <div className="space-y-4">
          <GameCard
            variant={activeVariant}
            categoryLabel={deck.current.categoryName}
            footerLabel="Kategori Bombası"
            showDeckStack
            cardKey={deck.current.id}
          >
            <h2 className="font-display py-2 text-center text-2xl leading-snug font-medium text-[var(--paper-ink)]">
              {deck.current.topic}
            </h2>
          </GameCard>

          <div className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 text-center">
            <div className="flex items-center justify-center gap-3">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: pulseDuration, repeat: Infinity, ease: 'easeInOut' }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent)]/40 text-[var(--accent)]"
              >
                <BombIcon size={18} />
              </motion.div>
              <div className="text-left">
                <p className="text-[11px] text-[var(--text-muted)]">Şu an sıra</p>
                <p className="font-display text-2xl leading-tight font-medium text-[var(--text-primary)]">
                  {currentPlayer?.name}
                </p>
              </div>
            </div>

            {isPausedByModal && (
              <p className="mt-2 font-mono-label text-[11px] text-[var(--brass)]">
                Süre duraklatıldı
              </p>
            )}

            {objectionNotice && (
              <p role="alert" className="mt-3 text-xs font-medium text-[var(--accent)]">
                İtiraz geldi — aynı kişi tekrar söylesin, bomba durmuyor.
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={passToNext}
              className="tactile btn-primary h-14 w-full text-base"
            >
              Verdim, sıradaki
            </button>

            <button
              type="button"
              onClick={triggerObjection}
              className="tactile btn-secondary h-11 w-full text-xs text-[var(--accent)]"
            >
              İtiraz (tekrar veya saçma cevap)
            </button>
          </div>
        </div>
      )}

      {/* PATLAMA */}
      {phase === 'exploded' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5"
        >
          <GameCard variant={explodedVariant} footerLabel="Süre doldu">
            <div className="py-3 text-center">
              <span className="stamp">Patladı</span>
              <h2 className="font-display mt-3 text-3xl font-medium text-[var(--paper-ink)]">
                {explodedPlayer?.name} patladı
              </h2>
              <p className="tabular-nums mt-1.5 text-xs text-[var(--paper-muted)]">
                Toplam {explodedPlayer ? explosions[explodedPlayer.id] ?? 1 : 1} kez patladı
              </p>
            </div>
          </GameCard>

          {settings.penaltyMode !== 'off' && explodedPlayer && (
            <button
              type="button"
              onClick={() => openPenalty(explodedPlayer.name)}
              className="tactile btn-accent flex h-12 w-full items-center justify-center gap-2 text-sm"
            >
              <ReceiptIcon size={16} />
              <span>Ceza çek ({explodedPlayer.name})</span>
            </button>
          )}

          <button
            type="button"
            onClick={prepareNextRound}
            className="tactile btn-primary h-12 w-full text-sm"
          >
            Yeni tur
          </button>
        </motion.div>
      )}
    </div>
  );
}
