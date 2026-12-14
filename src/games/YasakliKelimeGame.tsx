import { useEffect, useMemo, useRef, useState } from 'react';
import { DeckExhaustedCard } from '../components/DeckExhaustedCard';
import { GameCard } from '../components/GameCard';
import { BanIcon, CheckIcon, ReceiptIcon } from '../components/icons/Icons';
import { useApp } from '../context/AppContext';
import { getYasakliKelimeItems } from '../data/yasakli-kelime';
import { shuffleArray, useDeck } from '../lib/deck';
import {
  playBoomFeedback,
  playCountdownTick,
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

type Phase = 'setup' | 'handoff' | 'playing' | 'turnSummary' | 'gameOver';
type EndRuleMode = 'score' | 'rounds';

const TURN_SECONDS_OPTIONS = [45, 60, 90] as const;
const TARGET_SCORE_OPTIONS = [15, 25, 35] as const;
const ROUND_COUNT_OPTIONS = [2, 3, 4] as const;
const PASS_LIMIT_PER_TURN = 3;

function splitInitialTeams(players: Player[]): [string[], string[]] {
  const shuffled = shuffleArray(players);
  const mid = Math.ceil(shuffled.length / 2);
  return [shuffled.slice(0, mid).map((p) => p.id), shuffled.slice(mid).map((p) => p.id)];
}

export function YasakliKelimeGame({
  players,
  selectedCategoryIds,
  onBackToCategories,
  isPausedByModal = false,
}: GameProps) {
  const { settings, openPenalty, getCustomDecksForGame } = useApp();
  const customDecks = getCustomDecksForGame('yasakli-kelime');
  const pool = useMemo(
    () => getYasakliKelimeItems(selectedCategoryIds, customDecks),
    [selectedCategoryIds, customDecks]
  );
  const deck = useDeck(pool, 'yasakli-kelime');

  const [phase, setPhase] = useState<Phase>('setup');
  const [teamAName, setTeamAName] = useState('Gece Tayfası');
  const [teamBName, setTeamBName] = useState('Sabahçılar');
  const [initialTeams] = useState<[string[], string[]]>(() => splitInitialTeams(players));
  const [teamAIds, setTeamAIds] = useState<string[]>(initialTeams[0]);
  const [teamBIds, setTeamBIds] = useState<string[]>(initialTeams[1]);

  const [turnSeconds, setTurnSeconds] = useState<number>(60);
  const [endRuleMode, setEndRuleMode] = useState<EndRuleMode>('score');
  const [targetScore, setTargetScore] = useState<number>(25);
  const [targetRounds, setTargetRounds] = useState<number>(3);

  const [activeTeam, setActiveTeam] = useState<'A' | 'B'>('A');
  const [teamAScore, setTeamAScore] = useState(0);
  const [teamBScore, setTeamBScore] = useState(0);
  const [teamATurns, setTeamATurns] = useState(0);
  const [teamBTurns, setTeamBTurns] = useState(0);

  const [secondsLeft, setSecondsLeft] = useState(60);
  const [passesLeft, setPassesLeft] = useState(PASS_LIMIT_PER_TURN);
  const [turnCorrect, setTurnCorrect] = useState(0);
  const [turnPass, setTurnPass] = useState(0);
  const [turnTaboo, setTurnTaboo] = useState(0);

  const secondsLeftRef = useRef(secondsLeft);
  const endAtRef = useRef(0);
  const lastBeepSecRef = useRef(-1);
  const soundRef = useRef(settings.soundEnabled);
  const vibRef = useRef(settings.vibrationEnabled);

  secondsLeftRef.current = secondsLeft;
  soundRef.current = settings.soundEnabled;
  vibRef.current = settings.vibrationEnabled;

  useEffect(() => {
    const ids = new Set(players.map((p) => p.id));
    const nextA = teamAIds.filter((id) => ids.has(id));
    const nextB = teamBIds.filter((id) => ids.has(id));
    const assigned = new Set([...nextA, ...nextB]);
    const missing = players.filter((p) => !assigned.has(p.id)).map((p) => p.id);

    for (const id of missing) {
      if (nextA.length <= nextB.length) nextA.push(id);
      else nextB.push(id);
    }

    if (
      nextA.length !== teamAIds.length ||
      nextB.length !== teamBIds.length ||
      missing.length > 0
    ) {
      setTeamAIds(nextA);
      setTeamBIds(nextB);
    }
  }, [players, teamAIds, teamBIds]);

  useEffect(() => {
    if (phase !== 'playing' || deck.isExhausted || isPausedByModal) return;

    endAtRef.current = Date.now() + secondsLeftRef.current * 1000;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setSecondsLeft((prev) => (prev === remaining ? prev : remaining));
    }, 250);

    return () => window.clearInterval(timer);
  }, [phase, deck.isExhausted, isPausedByModal]);

  useEffect(() => {
    if (phase !== 'playing' || deck.isExhausted || isPausedByModal) return;
    if (secondsLeft === 0) {
      if (lastBeepSecRef.current !== 0) {
        lastBeepSecRef.current = 0;
        playBoomFeedback(soundRef.current, vibRef.current);
        setPhase('turnSummary');
      }
      return;
    }
    if (secondsLeft <= 5 && lastBeepSecRef.current !== secondsLeft) {
      lastBeepSecRef.current = secondsLeft;
      playCountdownTick(soundRef.current, vibRef.current, false);
    }
  }, [phase, secondsLeft, deck.isExhausted, isPausedByModal]);

  const teamAPlayers = players.filter((p) => teamAIds.includes(p.id));
  const teamBPlayers = players.filter((p) => teamBIds.includes(p.id));
  const teamsValid = teamAPlayers.length >= 2 && teamBPlayers.length >= 2;

  const currentTeamName =
    activeTeam === 'A' ? teamAName.trim() || '1. Takım' : teamBName.trim() || '2. Takım';
  const opponentTeamName =
    activeTeam === 'A' ? teamBName.trim() || '2. Takım' : teamAName.trim() || '1. Takım';
  const currentTeamPlayers = activeTeam === 'A' ? teamAPlayers : teamBPlayers;
  const currentTeamTurnCount = activeTeam === 'A' ? teamATurns : teamBTurns;
  const narrator = currentTeamPlayers[currentTeamTurnCount % Math.max(1, currentTeamPlayers.length)];

  const randomizeTeams = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    const [a, b] = splitInitialTeams(players);
    setTeamAIds(a);
    setTeamBIds(b);
  };

  const togglePlayerTeam = (playerId: string) => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    if (teamAIds.includes(playerId)) {
      setTeamAIds((prev) => prev.filter((id) => id !== playerId));
      setTeamBIds((prev) => [...prev, playerId]);
    } else {
      setTeamBIds((prev) => prev.filter((id) => id !== playerId));
      setTeamAIds((prev) => [...prev, playerId]);
    }
  };

  const startMatch = () => {
    if (!teamsValid) {
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return;
    }
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setActiveTeam('A');
    setTeamAScore(0);
    setTeamBScore(0);
    setTeamATurns(0);
    setTeamBTurns(0);
    setPhase('handoff');
  };

  const startTurn = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    lastBeepSecRef.current = -1;
    secondsLeftRef.current = turnSeconds;
    setSecondsLeft(turnSeconds);
    setPassesLeft(PASS_LIMIT_PER_TURN);
    setTurnCorrect(0);
    setTurnPass(0);
    setTurnTaboo(0);
    setPhase('playing');
  };

  const handleCorrect = () => {
    playSuccessFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setTurnCorrect((prev) => prev + 1);
    if (activeTeam === 'A') setTeamAScore((prev) => prev + 1);
    else setTeamBScore((prev) => prev + 1);
    deck.markCurrentUsedAndAdvance();
  };

  const handlePass = () => {
    if (passesLeft <= 0) return;
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setPassesLeft((prev) => prev - 1);
    setTurnPass((prev) => prev + 1);
    deck.markCurrentUsedAndAdvance();
  };

  const handleTaboo = () => {
    playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setTurnTaboo((prev) => prev + 1);
    if (activeTeam === 'A') setTeamAScore((prev) => prev - 1);
    else setTeamBScore((prev) => prev - 1);
    deck.markCurrentUsedAndAdvance();
  };

  const finishTurnSummary = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    const nextATurns = activeTeam === 'A' ? teamATurns + 1 : teamATurns;
    const nextBTurns = activeTeam === 'B' ? teamBTurns + 1 : teamBTurns;
    setTeamATurns(nextATurns);
    setTeamBTurns(nextBTurns);

    const bothPlayedEqualTurns = nextATurns === nextBTurns;
    const reachedTargetScore =
      endRuleMode === 'score' &&
      bothPlayedEqualTurns &&
      (teamAScore >= targetScore || teamBScore >= targetScore) &&
      teamAScore !== teamBScore;
    const reachedRounds =
      endRuleMode === 'rounds' &&
      bothPlayedEqualTurns &&
      nextATurns >= targetRounds &&
      teamAScore !== teamBScore;

    if (reachedTargetScore || reachedRounds) {
      setPhase('gameOver');
      return;
    }

    setActiveTeam((prev) => (prev === 'A' ? 'B' : 'A'));
    setPhase('handoff');
  };

  const turnNet = turnCorrect - turnTaboo;
  const labelA = teamAName.trim() || '1. Takım';
  const labelB = teamBName.trim() || '2. Takım';
  const losingTeamName = teamAScore < teamBScore ? labelA : labelB;
  const winningTeamName = teamAScore > teamBScore ? labelA : labelB;
  const isOvertime =
    teamAScore === teamBScore &&
    teamATurns === teamBTurns &&
    ((endRuleMode === 'score' && (teamAScore >= targetScore || teamBScore >= targetScore)) ||
      (endRuleMode === 'rounds' && teamATurns >= targetRounds));
  const activeVariant = deck.current?.categoryId === 'nsfw' ? 'nsfw' : 'yasak';

  return (
    <div className="space-y-4">
      {/* KURULUM */}
      {phase === 'setup' && (
        <div className="space-y-4">
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium text-[var(--text-primary)]">
                Takımlar
              </h2>
              <button
                type="button"
                onClick={randomizeTeams}
                className="tactile btn-secondary h-8 px-3 text-xs"
              >
                Rastgele dağıt
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="team-a-name" className="text-xs text-[var(--text-muted)]">
                  1. Takım
                </label>
                <input
                  id="team-a-name"
                  name="teamAName"
                  type="text"
                  maxLength={18}
                  value={teamAName}
                  onChange={(e) => setTeamAName(e.target.value)}
                  placeholder="1. Takım"
                  className="mt-1 h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-base font-medium text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="team-b-name" className="text-xs text-[var(--text-muted)]">
                  2. Takım
                </label>
                <input
                  id="team-b-name"
                  name="teamBName"
                  type="text"
                  maxLength={18}
                  value={teamBName}
                  onChange={(e) => setTeamBName(e.target.value)}
                  placeholder="2. Takım"
                  className="mt-1 h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-base font-medium text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </div>

            <p className="text-xs text-[var(--text-secondary)]">
              İsme dokunarak takımlar arası geçiş yapabilirsin.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-2.5 space-y-1">
                <p className="px-1 text-xs font-medium text-[var(--text-secondary)] truncate">
                  {labelA} ({teamAPlayers.length})
                </p>
                {teamAPlayers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlayerTeam(p.id)}
                    className="tactile block w-full truncate rounded-[var(--radius-xs)] bg-[var(--bg-surface)] px-2.5 py-2 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)] p-2.5 space-y-1">
                <p className="px-1 text-xs font-medium text-[var(--text-secondary)] truncate">
                  {labelB} ({teamBPlayers.length})
                </p>
                {teamBPlayers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlayerTeam(p.id)}
                    className="tactile block w-full truncate rounded-[var(--radius-xs)] bg-[var(--bg-surface)] px-2.5 py-2 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            {!teamsValid && (
              <p className="text-xs font-medium text-[var(--accent)]">
                İki takımda da en az 2 oyuncu olmalı.
              </p>
            )}

            <div>
              <p className="text-xs font-medium text-[var(--text-secondary)]">Tur süresi</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {TURN_SECONDS_OPTIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                      setTurnSeconds(sec);
                    }}
                    className={`tactile tabular-nums h-10 rounded-[var(--radius-sm)] border text-xs font-medium ${
                      turnSeconds === sec
                        ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-base)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {sec} sn
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                    setEndRuleMode('score');
                  }}
                  className={`tactile h-10 rounded-[var(--radius-sm)] border text-xs font-medium ${
                    endRuleMode === 'score'
                      ? 'border-[var(--text-primary)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-secondary)]'
                  }`}
                >
                  Hedef puan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                    setEndRuleMode('rounds');
                  }}
                  className={`tactile h-10 rounded-[var(--radius-sm)] border text-xs font-medium ${
                    endRuleMode === 'rounds'
                      ? 'border-[var(--text-primary)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-secondary)]'
                  }`}
                >
                  Tur sayısı
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {endRuleMode === 'score'
                  ? TARGET_SCORE_OPTIONS.map((pts) => (
                      <button
                        key={pts}
                        type="button"
                        onClick={() => {
                          playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                          setTargetScore(pts);
                        }}
                        className={`tactile tabular-nums h-10 rounded-[var(--radius-sm)] border text-xs font-medium ${
                          targetScore === pts
                            ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-base)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {pts} puan
                      </button>
                    ))
                  : ROUND_COUNT_OPTIONS.map((rnd) => (
                      <button
                        key={rnd}
                        type="button"
                        onClick={() => {
                          playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                          setTargetRounds(rnd);
                        }}
                        className={`tactile tabular-nums h-10 rounded-[var(--radius-sm)] border text-xs font-medium ${
                          targetRounds === rnd
                            ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-base)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {rnd} tur
                      </button>
                    ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!teamsValid}
            onClick={startMatch}
            className="tactile btn-primary h-13 w-full text-sm disabled:opacity-35"
          >
            Maçı başlat
          </button>
        </div>
      )}

      {/* DEVİR */}
      {phase === 'handoff' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 divide-x divide-[var(--border-hairline)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="p-3.5 text-center">
              <p className="text-xs text-[var(--text-secondary)] truncate">{labelA}</p>
              <p className="font-display tabular-nums mt-1 text-2xl font-medium text-[var(--text-primary)]">
                {teamAScore}
              </p>
            </div>
            <div className="p-3.5 text-center">
              <p className="text-xs text-[var(--text-secondary)] truncate">{labelB}</p>
              <p className="font-display tabular-nums mt-1 text-2xl font-medium text-[var(--text-primary)]">
                {teamBScore}
              </p>
            </div>
          </div>

          <div className="surface-table space-y-4 rounded-[20px] border border-[var(--border-strong)] p-6 text-center shadow-[var(--shadow-paper)]">
            {isOvertime && (
              <span className="stamp">Beraberlik uzatması</span>
            )}
            <p className="text-xs font-medium text-[var(--text-muted)]">Sıra {currentTeamName} takımında</p>

            <div>
              <p className="text-xs text-[var(--text-secondary)]">Anlatıcı</p>
              <h2 className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
                {narrator?.name}
              </h2>
            </div>

            <p className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-base)]/80 p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="font-medium text-[var(--text-primary)]">{opponentTeamName}</strong>{' '}
              takımından biri anlatıcının yanında durup ekranı takip etsin; yasak kelime çıkarsa anında bassın.
            </p>

            <button
              type="button"
              onClick={startTurn}
              className="tactile btn-primary h-13 w-full text-sm"
            >
              Turu başlat ({turnSeconds} sn)
            </button>
          </div>
        </div>
      )}

      {/* OYNANIŞ */}
      {phase === 'playing' && (
        deck.isExhausted || !deck.current ? (
          <DeckExhaustedCard
            onReshuffle={() => deck.reshuffleAll()}
            onBackToCategories={onBackToCategories}
            secondaryAction={{
              label: 'Turu bitir',
              onClick: () => setPhase('turnSummary'),
            }}
          />
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between px-1">
              <div className="text-xs text-[var(--text-secondary)]">
                <span className="font-medium text-[var(--text-primary)]">{currentTeamName}</span>
                <span className="tabular-nums ml-2 text-[var(--text-muted)]">
                  Tur {turnNet >= 0 ? `+${turnNet}` : turnNet}
                </span>
              </div>
              <span
                className={`font-display tabular-nums text-2xl font-medium ${
                  secondsLeft <= 10 ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
                }`}
              >
                {secondsLeft} sn
              </span>
            </div>

            {/* Desenli Fiziksel Tabu Kartı */}
            <GameCard
              variant={activeVariant}
              categoryLabel={deck.current.categoryName}
              showDeckStack
              cardKey={deck.current.id}
            >
              <h2 className="font-display text-center text-[28px] leading-tight font-medium tracking-[-0.015em] text-[var(--paper-ink)]">
                {deck.current.word}
              </h2>

              <div className="my-4 paper-rule" />

              <ul className="divide-y divide-[var(--paper-rule)] text-center">
                {deck.current.forbidden.map((word) => (
                  <li
                    key={word}
                    className="py-2 text-[15px] font-medium text-[var(--paper-ink)]"
                  >
                    {word}
                  </li>
                ))}
              </ul>
            </GameCard>

            {/* Kontroller */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleTaboo}
                className="tactile btn-accent flex h-15 flex-col items-center justify-center gap-1"
              >
                <BanIcon size={18} />
                <span className="text-xs font-semibold">Yasak (-1)</span>
              </button>

              <button
                type="button"
                disabled={passesLeft <= 0}
                onClick={handlePass}
                className="tactile btn-secondary flex h-15 flex-col items-center justify-center gap-0.5 disabled:opacity-35"
              >
                <span className="tabular-nums text-sm font-semibold text-[var(--text-primary)]">
                  {passesLeft}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">Pas</span>
              </button>

              <button
                type="button"
                onClick={handleCorrect}
                className="tactile flex h-15 flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] bg-[var(--semantic-positive)] text-[#0E1612]"
              >
                <CheckIcon size={18} />
                <span className="text-xs font-semibold">Doğru (+1)</span>
              </button>
            </div>
          </div>
        )
      )}

      {/* TUR ÖZETİ */}
      {phase === 'turnSummary' && (
        <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Süre bitti</p>
            <h2 className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
              {currentTeamName} tur özeti
            </h2>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] py-3 tabular-nums">
            <div>
              <p className="text-xs text-[var(--semantic-positive)]">Doğru</p>
              <p className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
                {turnCorrect}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Pas</p>
              <p className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
                {turnPass}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--accent)]">Yasak</p>
              <p className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
                {turnTaboo}
              </p>
            </div>
          </div>

          <p className="text-sm text-[var(--text-secondary)]">
            Net tur puanı:{' '}
            <strong className="tabular-nums font-medium text-[var(--text-primary)]">
              {turnNet >= 0 ? `+${turnNet}` : turnNet}
            </strong>
          </p>

          <p className="text-xs text-[var(--text-muted)]">
            Cihazı {opponentTeamName} takımına verin.
          </p>

          <button
            type="button"
            onClick={finishTurnSummary}
            className="tactile btn-primary h-12 w-full text-sm"
          >
            Devam et
          </button>
        </div>
      )}

      {/* MAÇ BİTTİ */}
      {phase === 'gameOver' && (
        <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-center">
          <div>
            <p className="text-xs font-medium text-[var(--semantic-positive)]">Kazanan takım</p>
            <h2 className="font-display mt-1 text-3xl font-medium text-[var(--text-primary)]">
              {winningTeamName}
            </h2>
          </div>

          <div className="grid grid-cols-2 divide-x divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] py-3 tabular-nums">
            <div>
              <p className="text-xs text-[var(--text-secondary)] truncate">{labelA}</p>
              <p className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
                {teamAScore}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-secondary)] truncate">{labelB}</p>
              <p className="font-display mt-1 text-2xl font-medium text-[var(--text-primary)]">
                {teamBScore}
              </p>
            </div>
          </div>

          {settings.penaltyMode !== 'off' && (
            <button
              type="button"
              onClick={() => openPenalty(`${losingTeamName} takımı`)}
              className="tactile btn-accent flex h-12 w-full items-center justify-center gap-2 text-sm"
            >
              <ReceiptIcon size={16} />
              <span>Ceza çek ({losingTeamName})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              setPhase('setup');
            }}
            className="tactile btn-secondary h-12 w-full text-sm"
          >
            Yeni maç kur
          </button>
        </div>
      )}
    </div>
  );
}
