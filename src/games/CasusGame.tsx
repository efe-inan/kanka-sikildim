import { useEffect, useMemo, useRef, useState } from 'react';
import { DeckExhaustedCard } from '../components/DeckExhaustedCard';
import { FlipCard } from '../components/FlipCard';
import { LockIcon, ReceiptIcon, SpyIcon } from '../components/icons/Icons';
import { useApp } from '../context/AppContext';
import { getCasusItems, type CasusItem } from '../data/casus';
import { shuffleArray, useDeck } from '../lib/deck';
import {
  playBoomFeedback,
  playErrorFeedback,
  playSuccessFeedback,
  playTapFeedback,
} from '../lib/feedback';
import type { Player } from '../types/game';

interface GameProps {
  players: Player[];
  selectedCategoryIds: string[];
  onBackToCategories: () => void;
  isPausedByModal?: boolean;
}

type Phase = 'setup' | 'deal' | 'discuss' | 'vote' | 'spyCaughtContinue' | 'spyGuess' | 'result';
type CardState = 'locked' | 'revealed' | 'closed';

const DURATION_OPTIONS = [3, 5, 8, 10] as const;

export function CasusGame({
  players,
  selectedCategoryIds,
  onBackToCategories,
  isPausedByModal = false,
}: GameProps) {
  const { settings, openPenalty, getCustomDecksForGame } = useApp();
  const customDecks = getCustomDecksForGame('casus');
  const pool = useMemo(
    () => getCasusItems(selectedCategoryIds, customDecks),
    [selectedCategoryIds, customDecks]
  );
  const deck = useDeck(pool, 'casus');

  const [phase, setPhase] = useState<Phase>('setup');
  const [spyCount, setSpyCount] = useState<1 | 2>(1);
  const [spiesKnowEachOther, setSpiesKnowEachOther] = useState(false);
  const [discussMinutes, setDiscussMinutes] = useState<number>(5);

  const [activeLocation, setActiveLocation] = useState<CasusItem | null>(null);
  const [spyIds, setSpyIds] = useState<string[]>([]);
  const [eliminatedSpyIds, setEliminatedSpyIds] = useState<string[]>([]);
  const [dealIndex, setDealIndex] = useState(0);
  const [cardState, setCardState] = useState<CardState>('locked');

  const [secondsLeft, setSecondsLeft] = useState(300);
  const [timerPaused, setTimerPaused] = useState(false);

  const [votedSuspectId, setVotedSuspectId] = useState<string | null>(null);
  const [spyGuessedId, setSpyGuessedId] = useState<string | null>(null);
  const [locationFilter, setLocationFilter] = useState('');
  const [winnerSide, setWinnerSide] = useState<'spies' | 'citizens'>('citizens');
  const [resultReason, setResultReason] = useState('');

  const secondsLeftRef = useRef(secondsLeft);
  const endAtRef = useRef(0);
  const boomFiredRef = useRef(false);
  const soundRef = useRef(settings.soundEnabled);
  const vibRef = useRef(settings.vibrationEnabled);

  secondsLeftRef.current = secondsLeft;
  soundRef.current = settings.soundEnabled;
  vibRef.current = settings.vibrationEnabled;

  useEffect(() => {
    if (players.length < 4 && spyCount === 2) {
      setSpyCount(1);
    }
  }, [players.length, spyCount]);

  useEffect(() => {
    if (phase !== 'discuss' || timerPaused || isPausedByModal) return;
    if (secondsLeftRef.current <= 0) return;

    endAtRef.current = Date.now() + secondsLeftRef.current * 1000;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setSecondsLeft((prev) => (prev === remaining ? prev : remaining));
      if (remaining <= 0 && !boomFiredRef.current) {
        boomFiredRef.current = true;
        playBoomFeedback(soundRef.current, vibRef.current);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [phase, timerPaused, isPausedByModal]);

  const sortedLocations = useMemo(() => {
    const q = locationFilter.trim().toLocaleLowerCase('tr-TR');
    return [...pool]
      .sort((a, b) => a.location.localeCompare(b.location, 'tr-TR'))
      .filter((item) => !q || item.location.toLocaleLowerCase('tr-TR').includes(q));
  }, [pool, locationFilter]);

  const startDeal = () => {
    if (!deck.current) return;
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    const chosenLocation = deck.current;
    const shuffledPlayers = shuffleArray(players);
    const effectiveSpyCount = players.length >= 4 ? spyCount : 1;
    const chosenSpies = shuffledPlayers.slice(0, effectiveSpyCount).map((p) => p.id);

    setActiveLocation(chosenLocation);
    setSpyIds(chosenSpies);
    setEliminatedSpyIds([]);
    setDealIndex(0);
    setCardState('locked');
    setVotedSuspectId(null);
    setSpyGuessedId(null);
    setLocationFilter('');
    boomFiredRef.current = false;
    setSecondsLeft(discussMinutes * 60);
    setTimerPaused(false);
    setPhase('deal');
  };

  const handleRevealCard = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setCardState('revealed');
  };

  const handleCloseCard = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setCardState('closed');
  };

  const handleNextPlayerCard = () => {
    if (cardState !== 'closed') return;
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    if (dealIndex + 1 < players.length) {
      setDealIndex((prev) => prev + 1);
      setCardState('locked');
    } else {
      setPhase('discuss');
    }
  };

  const handleVoteConfirm = () => {
    if (!votedSuspectId) {
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return;
    }
    const caughtSpy = spyIds.includes(votedSuspectId);
    if (caughtSpy) {
      const nextEliminated = [...eliminatedSpyIds, votedSuspectId];
      setEliminatedSpyIds(nextEliminated);
      playSuccessFeedback(settings.soundEnabled, settings.vibrationEnabled);
      if (nextEliminated.length < spyIds.length) {
        setPhase('spyCaughtContinue');
      } else {
        setPhase('spyGuess');
      }
    } else {
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      setWinnerSide('spies');
      const wrongSuspect = players.find((p) => p.id === votedSuspectId)?.name ?? 'Masum biri';
      setResultReason(`${wrongSuspect} casus değildi, gerçek casus sıyrıldı.`);
      setPhase('result');
    }
  };

  const handleSpyGuessConfirm = () => {
    if (!spyGuessedId || !activeLocation) return;
    const guessedRight = spyGuessedId === activeLocation.id;
    playSuccessFeedback(settings.soundEnabled, settings.vibrationEnabled);
    if (guessedRight) {
      setWinnerSide('spies');
      setResultReason('Casus yakalandı ama mekanı nokta atışı bildi.');
    } else {
      setWinnerSide('citizens');
      setResultReason('Casus hem yakalandı hem mekanı bilemedi.');
    }
    setPhase('result');
  };

  const handleNextRound = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    deck.markCurrentUsedAndAdvance();
    setPhase('setup');
  };

  if (deck.isExhausted && phase === 'setup') {
    return (
      <DeckExhaustedCard
        onReshuffle={() => deck.reshuffleAll()}
        onBackToCategories={onBackToCategories}
      />
    );
  }

  const currentPlayer = players[dealIndex];
  const isCurrentSpy = currentPlayer ? spyIds.includes(currentPlayer.id) : false;
  const otherSpyNames =
    isCurrentSpy && spiesKnowEachOther
      ? players.filter((p) => p.id !== currentPlayer?.id && spyIds.includes(p.id)).map((p) => p.name)
      : [];
  const spyNames = players.filter((p) => spyIds.includes(p.id)).map((p) => p.name);
  const nonSpyNames = players.filter((p) => !spyIds.includes(p.id)).map((p) => p.name);
  const remainingSpiesCount = Math.max(0, spyIds.length - eliminatedSpyIds.length);
  const voteCandidates = players.filter((p) => !eliminatedSpyIds.includes(p.id));
  const lastSuspectName = players.find((p) => p.id === votedSuspectId)?.name ?? 'Şüpheli';

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  const cardBackVariant = activeLocation?.categoryId === 'nsfw' ? 'nsfw' : 'casus';

  return (
    <div className="space-y-4">
      {/* KURULUM */}
      {phase === 'setup' && (
        <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Oyun ayarları</span>
            <span className="tabular-nums">{pool.length} mekan hazır</span>
          </div>

          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Casus sayısı</p>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              {([1, 2] as const).map((count) => {
                const disabled = count === 2 && players.length < 4;
                const active = spyCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                      setSpyCount(count);
                    }}
                    className={`tactile h-11 rounded-[var(--radius-sm)] border text-sm font-medium disabled:opacity-35 ${
                      active
                        ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-base)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {count} casus
                  </button>
                );
              })}
            </div>
            {players.length < 4 ? (
              <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                2 casus için en az 4 kişi gerekir.
              </p>
            ) : (
              spyCount === 2 && (
                <div className="mt-3 space-y-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={spiesKnowEachOther}
                    onClick={() => {
                      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                      setSpiesKnowEachOther((prev) => !prev);
                    }}
                    className="tactile flex w-full items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-xs"
                  >
                    <span className="font-medium text-[var(--text-primary)]">
                      Casuslar birbirini görsün
                    </span>
                    <span className="font-mono-label text-[var(--text-secondary)]">
                      {spiesKnowEachOther ? 'Açık' : 'Kapalı'}
                    </span>
                  </button>
                  <p className="text-xs text-[var(--text-muted)]">
                    1. casus yakalanırsa grup kalan casusu aramaya devam eder.
                  </p>
                </div>
              )
            )}
          </div>

          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Tartışma süresi</p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {DURATION_OPTIONS.map((min) => {
                const active = discussMinutes === min;
                return (
                  <button
                    key={min}
                    type="button"
                    onClick={() => {
                      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                      setDiscussMinutes(min);
                    }}
                    className={`tactile tabular-nums h-10 rounded-[var(--radius-sm)] border text-xs font-medium ${
                      active
                        ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-base)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {min} dk
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={startDeal}
            className="tactile btn-primary h-13 w-full text-sm"
          >
            Kartları dağıt
          </button>
        </div>
      )}

      {/* ELDEN ELE 3D KART DAĞITIMI */}
      {phase === 'deal' && currentPlayer && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span className="tabular-nums">
              Oyuncu {dealIndex + 1} / {players.length}
            </span>
            <span>Sadece {currentPlayer.name} baksın</span>
          </div>

          <FlipCard
            flipped={cardState === 'revealed'}
            backVariant={cardBackVariant}
            backCategoryLabel={isCurrentSpy ? undefined : activeLocation?.categoryName}
            front={
              <div className="space-y-3">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[var(--bg-base)] text-[var(--text-secondary)]">
                  <LockIcon size={18} />
                </div>
                {cardState === 'locked' ? (
                  <>
                    <p className="text-xs text-[var(--text-secondary)]">Telefonu uzat</p>
                    <h2 className="font-display text-3xl font-medium text-[var(--text-primary)]">
                      {currentPlayer.name}
                    </h2>
                    <p className="mx-auto max-w-[24ch] text-xs leading-relaxed text-[var(--text-muted)]">
                      Kimse ekranına bakmıyorsa kartı çevir.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-medium text-[var(--semantic-positive)]">Kart gizlendi</p>
                    <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                      {currentPlayer.name} baktı
                    </h2>
                    <p className="mx-auto max-w-[26ch] text-xs leading-relaxed text-[var(--text-secondary)]">
                      {dealIndex + 1 < players.length
                        ? `Şimdi telefonu ${players[dealIndex + 1].name} kişisine ver.`
                        : 'Herkes kartını gördü, tartışma başlayabilir.'}
                    </p>
                  </>
                )}
              </div>
            }
            back={
              isCurrentSpy ? (
                <div className="space-y-3 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--paper-surface)] text-[var(--accent)]">
                    <SpyIcon size={20} />
                  </div>
                  <div>
                    <span className="stamp">Gizli rol</span>
                  </div>
                  <h2 className="font-display text-3xl font-medium text-[var(--paper-ink)]">
                    Sen casussun
                  </h2>
                  {otherSpyNames.length > 0 && (
                    <p className="font-mono-label text-xs font-semibold text-[var(--accent)]">
                      Diğer casus: {otherSpyNames.join(', ')}
                    </p>
                  )}
                  <p className="mx-auto max-w-[26ch] text-xs leading-relaxed text-[var(--paper-muted)]">
                    Mekanı bilmiyorsun. Sorulara çaktırmadan cevap ver, konuşmalardan çöz.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 text-center">
                  <h2 className="font-display text-2xl leading-snug font-medium text-[var(--paper-ink)]">
                    {activeLocation?.location}
                  </h2>
                  <p className="mx-auto max-w-[26ch] text-xs leading-relaxed text-[var(--paper-muted)]">
                    Casusa belli etmeden soru sor ve yabancıyı yakala.
                  </p>
                </div>
              )
            }
          />

          {cardState === 'locked' && (
            <button
              type="button"
              onClick={handleRevealCard}
              className="tactile btn-primary h-13 w-full text-sm"
            >
              Kartı göster
            </button>
          )}

          {cardState === 'revealed' && (
            <button
              type="button"
              onClick={handleCloseCard}
              className="tactile btn-accent h-13 w-full text-sm"
            >
              Kartı kapat
            </button>
          )}

          {cardState === 'closed' && (
            <button
              type="button"
              onClick={handleNextPlayerCard}
              className="tactile btn-primary h-13 w-full text-sm"
            >
              {dealIndex + 1 < players.length ? 'Sıradaki oyuncu' : 'Tartışmayı başlat'}
            </button>
          )}
        </div>
      )}

      {/* TARTIŞMA */}
      {phase === 'discuss' && (
        <div className="surface-table space-y-4 rounded-[20px] border border-[var(--border-strong)] p-6 text-center shadow-[var(--shadow-paper)]">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>{remainingSpiesCount} casus kaldı</span>
            <span>Tartışma</span>
          </div>

          <div
            className={`font-display tabular-nums py-4 text-6xl font-medium tracking-tight ${
              secondsLeft <= 30 ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
            }`}
          >
            {minutes}:{seconds}
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            {isPausedByModal
              ? 'Sayaç duraklatıldı.'
              : secondsLeft === 0
                ? 'Süre bitti, oylamaya geçin.'
                : 'Sırayla birbirinize kısa sorular sorun. Şüphelendiğiniz an oylamaya geçebilirsiniz.'}
          </p>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              disabled={secondsLeft === 0}
              onClick={() => {
                playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                setTimerPaused((prev) => !prev);
              }}
              className="tactile btn-secondary h-12 text-sm disabled:opacity-40"
            >
              {timerPaused ? 'Devam et' : 'Duraklat'}
            </button>
            <button
              type="button"
              onClick={() => {
                playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                setPhase('vote');
              }}
              className="tactile btn-primary h-12 text-sm"
            >
              Oylamaya geç
            </button>
          </div>
        </div>
      )}

      {/* OYLAMA */}
      {phase === 'vote' && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div>
            <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
              Casus kim?
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {eliminatedSpyIds.length > 0
                ? `Kalan ${remainingSpiesCount} casusu bulun.`
                : 'Grupça karar verdiğiniz şüpheliyi seçin.'}
            </p>
          </div>

          <div className="border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
            {voteCandidates.map((player) => {
              const selected = votedSuspectId === player.id;
              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => {
                    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                    setVotedSuspectId(player.id);
                  }}
                  className={`tactile flex h-13 w-full items-center justify-between px-3 text-left text-sm ${
                    selected
                      ? 'bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/50'
                  }`}
                >
                  <span>{player.name}</span>
                  {selected && <span className="text-xs text-[var(--accent)]">Seçildi</span>}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!votedSuspectId}
            onClick={handleVoteConfirm}
            className="tactile btn-primary h-12 w-full text-sm disabled:opacity-35"
          >
            Kararı açıkla
          </button>
        </div>
      )}

      {/* 1. CASUS YAKALANDI (2 CASUS MODU) */}
      {phase === 'spyCaughtContinue' && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-center">
          <span className="stamp">1. casus yakalandı</span>
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            {lastSuspectName} casus çıktı!
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Aranızda {remainingSpiesCount} casus daha var. Onu da yakalamadan oyun bitmez.
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                setVotedSuspectId(null);
                setPhase('discuss');
              }}
              className="tactile btn-secondary h-12 text-sm"
            >
              Tartışmaya dön
            </button>
            <button
              type="button"
              onClick={() => {
                playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                setVotedSuspectId(null);
                setPhase('vote');
              }}
              className="tactile btn-primary h-12 text-sm"
            >
              2. casusu oyla
            </button>
          </div>
        </div>
      )}

      {/* MEKAN TAHMİNİ */}
      {phase === 'spyGuess' && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
                Son şans: Mekan neresi?
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">{spyNames.join(' & ')}</strong>{' '}
                {spyNames.length > 1
                  ? 'yakalandı. Mekanı doğru tahmin ederlerse yine kazanırlar.'
                  : 'casustu. Mekanı bilirse yine kazanır.'}
              </p>
            </div>
            <span className="stamp">Yakalandı</span>
          </div>

          <input
            id="spy-location-search"
            name="spyLocationSearch"
            type="text"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Mekan ara"
            className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none"
          />

          <div className="max-h-60 divide-y divide-[var(--border-hairline)] overflow-y-auto border-y border-[var(--border-hairline)]">
            {sortedLocations.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-[var(--text-muted)]">
                Eşleşen mekan bulunamadı.
              </p>
            ) : (
              sortedLocations.map((item) => {
                const selected = spyGuessedId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                      setSpyGuessedId(item.id);
                    }}
                    className={`tactile flex w-full items-center justify-between px-3 py-2.5 text-left text-sm ${
                      selected
                        ? 'bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <span className="truncate">{item.location}</span>
                    {selected && <span className="text-xs text-[var(--accent)]">Seçili</span>}
                  </button>
                );
              })
            )}
          </div>

          <button
            type="button"
            disabled={!spyGuessedId}
            onClick={handleSpyGuessConfirm}
            className="tactile btn-accent h-12 w-full text-sm disabled:opacity-35"
          >
            Tahmini kilitle
          </button>
        </div>
      )}

      {/* SONUÇ */}
      {phase === 'result' && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center">
          <p
            className={`text-xs font-semibold ${
              winnerSide === 'spies' ? 'text-[var(--accent)]' : 'text-[var(--semantic-positive)]'
            }`}
          >
            {winnerSide === 'spies' ? 'Casus kazandı' : 'Yakalayanlar kazandı'}
          </p>

          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            {resultReason}
          </h2>

          <div className="border-y border-[var(--border-hairline)] py-3 text-left text-xs space-y-1.5">
            <p className="text-[var(--text-secondary)]">
              Gerçek mekan:{' '}
              <strong className="font-medium text-[var(--text-primary)]">
                {activeLocation?.location}
              </strong>
            </p>
            <p className="text-[var(--text-secondary)]">
              Casus{spyNames.length > 1 ? 'lar' : ''}:{' '}
              <strong className="font-medium text-[var(--accent)]">{spyNames.join(', ')}</strong>
            </p>
          </div>

          {settings.penaltyMode !== 'off' && (
            <button
              type="button"
              onClick={() => {
                const losers = winnerSide === 'spies' ? nonSpyNames.join(' & ') : spyNames.join(' & ');
                openPenalty(losers);
              }}
              className="tactile btn-accent flex h-12 w-full items-center justify-center gap-2 text-sm"
            >
              <ReceiptIcon size={16} />
              <span>
                Ceza çek ({winnerSide === 'spies' ? 'Casusu bulamayanlar' : spyNames.join(', ')})
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleNextRound}
            className="tactile btn-primary h-12 w-full text-sm"
          >
            Yeni tur
          </button>
        </div>
      )}
    </div>
  );
}
