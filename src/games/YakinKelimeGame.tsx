import { useEffect, useMemo, useState } from 'react';
import { DeckExhaustedCard } from '../components/DeckExhaustedCard';
import { FlipCard } from '../components/FlipCard';
import { LockIcon, ReceiptIcon, WordsIcon } from '../components/icons/Icons';
import { useApp } from '../context/AppContext';
import { getYakinKelimeItems, type YakinKelimeItem } from '../data/yakin-kelime';
import { shuffleArray, useDeck } from '../lib/deck';
import { playErrorFeedback, playSuccessFeedback, playTapFeedback } from '../lib/feedback';
import type { Player } from '../types/game';

interface GameProps {
  players: Player[];
  selectedCategoryIds: string[];
  onBackToCategories: () => void;
}

type Phase = 'setup' | 'deal' | 'clue' | 'vote' | 'elimReveal' | 'result';
type CardState = 'locked' | 'revealed' | 'closed';

export function YakinKelimeGame({
  players,
  selectedCategoryIds,
  onBackToCategories,
}: GameProps) {
  const { settings, openPenalty, getCustomDecksForGame } = useApp();
  const customDecks = getCustomDecksForGame('yakin-kelime');
  const pool = useMemo(
    () => getYakinKelimeItems(selectedCategoryIds, customDecks),
    [selectedCategoryIds, customDecks]
  );
  const deck = useDeck(pool, 'yakin-kelime');

  const [phase, setPhase] = useState<Phase>('setup');
  const [spyCount, setSpyCount] = useState<1 | 2>(1);
  const [activePair, setActivePair] = useState<YakinKelimeItem | null>(null);
  const [spyIds, setSpyIds] = useState<string[]>([]);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [clueOrderIds, setClueOrderIds] = useState<string[]>([]);
  const [dealIndex, setDealIndex] = useState(0);
  const [cardState, setCardState] = useState<CardState>('locked');
  const [votedId, setVotedId] = useState<string | null>(null);
  const [lastEliminatedId, setLastEliminatedId] = useState<string | null>(null);
  const [winnerSide, setWinnerSide] = useState<'civilians' | 'undercover' | null>(null);

  useEffect(() => {
    if (players.length < 4 && spyCount === 2) {
      setSpyCount(1);
    }
  }, [players.length, spyCount]);

  const startDeal = () => {
    if (!deck.current) return;
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    const pair = deck.current;
    const effectiveSpyCount = players.length >= 4 ? spyCount : 1;
    const shuffledForRoles = shuffleArray(players);
    const chosenSpies = shuffledForRoles.slice(0, effectiveSpyCount).map((p) => p.id);

    setActivePair(pair);
    setSpyIds(chosenSpies);
    setEliminatedIds([]);
    setClueOrderIds(shuffleArray(players).map((p) => p.id));
    setDealIndex(0);
    setCardState('locked');
    setVotedId(null);
    setLastEliminatedId(null);
    setWinnerSide(null);
    setPhase('deal');
  };

  const handleNextPlayerCard = () => {
    if (cardState !== 'closed') return;
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    if (dealIndex + 1 < players.length) {
      setDealIndex((prev) => prev + 1);
      setCardState('locked');
    } else {
      setPhase('clue');
    }
  };

  const handleEliminateConfirm = () => {
    if (!votedId) {
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return;
    }

    const nextEliminated = [...eliminatedIds, votedId];
    setEliminatedIds(nextEliminated);
    setLastEliminatedId(votedId);

    const isSpy = spyIds.includes(votedId);
    const remainingSpies = spyIds.filter((id) => !nextEliminated.includes(id)).length;
    const remainingCivilians = players.filter(
      (p) => !spyIds.includes(p.id) && !nextEliminated.includes(p.id)
    ).length;

    if (isSpy) {
      playSuccessFeedback(settings.soundEnabled, settings.vibrationEnabled);
    } else {
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
    }

    if (remainingSpies === 0) {
      setWinnerSide('civilians');
    } else if (remainingSpies >= remainingCivilians) {
      setWinnerSide('undercover');
    } else {
      setWinnerSide(null);
    }
    setVotedId(null);
    setPhase('elimReveal');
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
  const currentWord = activePair ? (isCurrentSpy ? activePair.spy : activePair.civilian) : '';
  const backVariant = activePair?.categoryId === 'nsfw' ? 'nsfw' : 'kelime';

  const alivePlayers = players.filter((p) => !eliminatedIds.includes(p.id));
  const aliveClueOrder = clueOrderIds
    .filter((id) => !eliminatedIds.includes(id))
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));

  const lastEliminatedPlayer = players.find((p) => p.id === lastEliminatedId);
  const lastEliminatedWasSpy = lastEliminatedId ? spyIds.includes(lastEliminatedId) : false;
  const spyNames = players.filter((p) => spyIds.includes(p.id)).map((p) => p.name);
  const civilianNames = players.filter((p) => !spyIds.includes(p.id)).map((p) => p.name);

  return (
    <div className="space-y-4">
      {/* KURULUM */}
      {phase === 'setup' && (
        <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Oyun ayarları</span>
            <span className="tabular-nums">{pool.length} kelime çifti hazır</span>
          </div>

          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Yakın kelime sayısı</p>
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
                    {count} kişi
                  </button>
                );
              })}
            </div>
            {players.length < 4 ? (
              <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                2 kişi için en az 4 oyuncu gerekir.
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                Kimse kartında casus olduğunu görmez; her oyuncu sadece kendi kelimesini görür.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={startDeal}
            className="tactile btn-primary h-13 w-full text-sm"
          >
            Kelimeleri dağıt
          </button>
        </div>
      )}

      {/* ELDEN ELE KELİME DAĞITIMI */}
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
            backVariant={backVariant}
            backCategoryLabel={activePair?.categoryName}
            cornerCode="08"
            footerLabel="YAKIN KELİME · MASA DESTESİ"
            front={
              <div className="space-y-3">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-base)] text-[var(--text-secondary)]">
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
                        : 'Herkes kelimesini gördü, ipucu turu başlıyor.'}
                    </p>
                  </>
                )}
              </div>
            }
            back={
              <div className="space-y-3 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[var(--paper-surface)] text-[var(--paper-ink)]">
                  <WordsIcon size={18} />
                </div>
                <p className="font-mono-label text-[11px] font-medium uppercase tracking-wide text-[var(--paper-muted)]">
                  Senin kelimen
                </p>
                <h2 className="font-display text-3xl leading-snug font-medium text-[var(--paper-ink)]">
                  {currentWord}
                </h2>
                <p className="mx-auto max-w-[26ch] text-xs leading-relaxed text-[var(--paper-muted)]">
                  Kelimeyi söylemeden tek kelimelik bir ipucu ver. Farklı kelime sende olabilir.
                </p>
              </div>
            }
          />

          {cardState === 'locked' && (
            <button
              type="button"
              onClick={() => {
                playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                setCardState('revealed');
              }}
              className="tactile btn-primary h-13 w-full text-sm"
            >
              Kelimeyi göster
            </button>
          )}

          {cardState === 'revealed' && (
            <button
              type="button"
              onClick={() => {
                playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                setCardState('closed');
              }}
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
              {dealIndex + 1 < players.length ? 'Sıradaki oyuncu' : 'İpucu turuna başla'}
            </button>
          )}
        </div>
      )}

      {/* İPUCU TURU */}
      {phase === 'clue' && (
        <div className="surface-table space-y-5 rounded-[20px] border border-[var(--border-strong)] p-6 shadow-[var(--shadow-paper)]">
          <div className="text-center">
            <p className="font-mono-label text-[11px] uppercase tracking-wider text-[var(--brass)]">
              İpucu sırası
            </p>
            <h2 className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
              Herkes tek kelime söylesin
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Aşağıdaki sırayla kelimenizi çağrıştıran 1 kelime söyleyin, sonra şüpheliyi oylayın.
            </p>
          </div>

          <ol className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {aliveClueOrder.map((player, idx) => (
              <li key={player.id} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="font-mono-label w-5 text-xs text-[var(--brass)]">{idx + 1}.</span>
                <span className="font-medium text-[var(--text-primary)]">{player.name}</span>
              </li>
            ))}
          </ol>

          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              setPhase('vote');
            }}
            className="tactile btn-primary h-12 w-full text-sm"
          >
            Oylamaya geç
          </button>
        </div>
      )}

      {/* OYLAMA */}
      {phase === 'vote' && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div>
            <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
              Farklı kelime kimde?
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Grupça elediğiniz oyuncuyu seçin.
            </p>
          </div>

          <div className="border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
            {alivePlayers.map((player) => {
              const selected = votedId === player.id;
              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => {
                    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                    setVotedId(player.id);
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
            disabled={!votedId}
            onClick={handleEliminateConfirm}
            className="tactile btn-primary h-12 w-full text-sm disabled:opacity-35"
          >
            Elenen kişiyi aç
          </button>
        </div>
      )}

      {/* ELEME SONUCU */}
      {phase === 'elimReveal' && lastEliminatedPlayer && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-center">
          <span className="stamp">
            {lastEliminatedWasSpy ? 'Yakın kelimeli elendi' : 'Yanlış kişi elendi'}
          </span>
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            {lastEliminatedPlayer.name}{' '}
            {lastEliminatedWasSpy ? 'farklı kelimeye sahipti!' : 'sivildi!'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {winnerSide === null
              ? 'Oyun devam ediyor — kalan oyuncularla bir ipucu turu daha atın.'
              : winnerSide === 'civilians'
                ? 'Tüm yakın kelimeliler elendi!'
                : 'Yakın kelimeliler çoğunluğu ya da eşitliği yakaladı!'}
          </p>

          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              setPhase(winnerSide ? 'result' : 'clue');
            }}
            className="tactile btn-primary h-12 w-full text-sm"
          >
            {winnerSide ? 'Kelimeleri gör' : 'Yeni ipucu turuna geç'}
          </button>
        </div>
      )}

      {/* SONUÇ */}
      {phase === 'result' && activePair && (
        <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center">
          <p
            className={`text-xs font-semibold ${
              winnerSide === 'undercover' ? 'text-[var(--accent)]' : 'text-[var(--semantic-positive)]'
            }`}
          >
            {winnerSide === 'undercover' ? 'Yakın kelimeliler kazandı' : 'Siviller kazandı'}
          </p>

          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            {activePair.civilian} / {activePair.spy}
          </h2>

          <div className="space-y-1.5 border-y border-[var(--border-hairline)] py-3 text-left text-xs">
            <p className="text-[var(--text-secondary)]">
              Sivil kelimesi:{' '}
              <strong className="font-medium text-[var(--text-primary)]">{activePair.civilian}</strong>
            </p>
            <p className="text-[var(--text-secondary)]">
              Yakın kelime:{' '}
              <strong className="font-medium text-[var(--accent)]">{activePair.spy}</strong>
              {' '}({spyNames.join(', ')})
            </p>
          </div>

          {settings.penaltyMode !== 'off' && (
            <button
              type="button"
              onClick={() => {
                const losers =
                  winnerSide === 'undercover' ? civilianNames.join(' & ') : spyNames.join(' & ');
                openPenalty(losers);
              }}
              className="tactile btn-accent flex h-12 w-full items-center justify-center gap-2 text-sm"
            >
              <ReceiptIcon size={16} />
              <span>
                Ceza çek ({winnerSide === 'undercover' ? 'Siviller' : spyNames.join(', ')})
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
