import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FRAME_CLASS, GAME_TO_CARD_VARIANT, type CardVariant } from '../components/GameCard';
import {
  ArrowRightIcon,
  DiceIcon,
  GameIcon,
  ReceiptIcon,
  SettingsIcon,
  UsersIcon,
} from '../components/icons/Icons';
import { useApp } from '../context/AppContext';
import { GAMES } from '../data/games';
import { playSuccessFeedback, playTapFeedback } from '../lib/feedback';
import type { GameId } from '../types/game';

const PENALTY_MODE_LABELS = {
  alcohol: 'Alkollü',
  sober: 'Alkolsüz',
  off: 'Kapalı',
} as const;

export function HomePage() {
  const navigate = useNavigate();
  const { players, settings, updateSettings, setSettingsOpen, setPlayersSheetOpen } = useApp();
  const [hoveredGameId, setHoveredGameId] = useState<GameId | null>(null);

  const pickRandomGame = () => {
    const eligible = GAMES.filter(
      (g) =>
        players.length >= g.minPlayers &&
        (typeof g.maxPlayers !== 'number' || players.length <= g.maxPlayers)
    );
    const pool = eligible.length > 0 ? eligible : GAMES;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    playSuccessFeedback(settings.soundEnabled, settings.vibrationEnabled);
    navigate(`/oyun/${chosen.id}`);
  };

  const cyclePenaltyMode = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    const order = ['alcohol', 'sober', 'off'] as const;
    const next = order[(order.indexOf(settings.penaltyMode) + 1) % order.length];
    updateSettings({ penaltyMode: next });
  };

  const featuredVariant: CardVariant = hoveredGameId
    ? GAME_TO_CARD_VARIANT[hoveredGameId]
    : 'yasak';
  const featuredGame = GAMES.find((g) => g.id === hoveredGameId) ?? GAMES[3];

  return (
    <div className="relative z-10 flex min-h-dvh flex-col lg:grid lg:grid-cols-12">
      {/* SOL PANEL: Sade mat yan panel + tek minimalist önizleme kartı + masa kontrolleri */}
      <header className="surface-table border-b border-[var(--border-hairline)] px-5 pt-7 pb-6 lg:col-span-5 lg:sticky lg:top-0 lg:flex lg:min-h-dvh lg:flex-col lg:justify-between lg:border-b-0 lg:border-r lg:px-10 lg:py-12">
        <div>
          <p className="mb-2.5 font-mono-label text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
            7 PARTİ OYUNU
          </p>
          <h1 className="font-display text-[36px] leading-[1.03] font-medium tracking-[-0.025em] text-[var(--text-primary)] sm:text-[46px]">
            Kanka Sıkıldım
          </h1>
          <p className="mt-3 max-w-[32ch] text-sm leading-relaxed text-[var(--text-secondary)]">
            Tek telefondan, masadaki herkesle oynanan yedi parti oyunu.
          </p>
        </div>

        {/* Masaüstü Tek Sade Kart Önizlemesi */}
        <div className="my-8 hidden lg:flex lg:items-center lg:justify-center" aria-hidden="true">
          <div className="w-64 overflow-hidden rounded-[20px] bg-[var(--paper-bg)] text-[var(--paper-ink)] ring-1 ring-black/8 shadow-[var(--shadow-paper)] transition-all duration-300">
            <div className={`h-1.5 w-full transition-colors duration-300 ${FRAME_CLASS[featuredVariant]}`} />
            <div className="flex items-center justify-between px-5 pt-4 font-mono-label text-[10px] text-[var(--paper-muted)]">
              <span>{featuredGame.categories.length} DESTE</span>
              <span className="opacity-70">{featuredGame.number}</span>
            </div>
            <div className="px-5 pt-5 pb-6 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-[11px] bg-[var(--paper-surface)] text-[var(--paper-ink)]">
                <GameIcon gameId={featuredGame.id} size={18} />
              </div>
              <p className="font-display text-[19px] leading-snug font-medium tracking-[-0.015em]">
                {featuredGame.title}
              </p>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--paper-muted)]">
                {featuredGame.shortDesc}
              </p>
            </div>
            <div className="border-t border-[var(--paper-rule)] px-5 py-2.5 text-center font-mono-label text-[10px] text-[var(--paper-muted)] tabular-nums">
              {featuredGame.maxPlayers
                ? `${featuredGame.minPlayers}–${featuredGame.maxPlayers} kişi`
                : `${featuredGame.minPlayers}+ kişi`}
            </div>
          </div>
        </div>

        {/* Masaüstü Masa Kontrolleri */}
        <div className="hidden border-t border-[var(--border-hairline)] lg:block">
          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              setPlayersSheetOpen(true);
            }}
            className="tactile flex w-full items-center justify-between border-b border-[var(--border-hairline)] py-3.5 text-left text-sm hover:text-[var(--text-primary)]"
          >
            <span className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <UsersIcon size={17} />
              <span>Masadaki oyuncular</span>
            </span>
            <span className="tabular-nums font-medium text-[var(--text-primary)]">
              {players.length} kişi
            </span>
          </button>

          <button
            type="button"
            onClick={cyclePenaltyMode}
            className="tactile flex w-full items-center justify-between border-b border-[var(--border-hairline)] py-3.5 text-left text-sm hover:text-[var(--text-primary)]"
          >
            <span className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <ReceiptIcon size={17} />
              <span>Ceza modu</span>
            </span>
            <span className="font-medium text-[var(--text-primary)]">
              {PENALTY_MODE_LABELS[settings.penaltyMode]}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              setSettingsOpen(true);
            }}
            className="tactile flex w-full items-center justify-between border-b border-[var(--border-hairline)] py-3.5 text-left text-sm hover:text-[var(--text-primary)]"
          >
            <span className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <SettingsIcon size={17} />
              <span>Ses, titreşim ve ayarlar</span>
            </span>
            <ArrowRightIcon size={16} className="text-[var(--text-muted)]" />
          </button>
        </div>
      </header>

      {/* SAĞ PANEL: Minimalist 7 Oyun Menüsü */}
      <main className="flex-1 px-5 pt-4 pb-24 lg:col-span-7 lg:flex lg:flex-col lg:justify-center lg:px-14 lg:py-12">
        <div className="mx-auto mb-3 flex w-full max-w-2xl items-center justify-between gap-3">
          <span className="font-mono-label text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Oyun seç
          </span>
          <button
            type="button"
            onClick={pickRandomGame}
            className="tactile inline-flex h-9 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <DiceIcon size={15} />
            <span>Kararsızım, oyun seç</span>
          </button>
        </div>

        <div className="mx-auto w-full max-w-2xl border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
          {GAMES.map((game) => {
            const variant = GAME_TO_CARD_VARIANT[game.id];
            const playerRange = game.maxPlayers
              ? `${game.minPlayers}–${game.maxPlayers} kişi`
              : `${game.minPlayers}+ kişi`;

            return (
              <Link
                key={game.id}
                to={`/oyun/${game.id}`}
                onMouseEnter={() => setHoveredGameId(game.id)}
                onMouseLeave={() => setHoveredGameId(null)}
                onFocus={() => setHoveredGameId(game.id)}
                onClick={() => playTapFeedback(settings.soundEnabled, settings.vibrationEnabled)}
                className="tactile group flex items-center justify-between gap-4 py-4.5 transition-colors hover:bg-[var(--bg-surface)]/80 lg:px-4 lg:-mx-4 lg:rounded-[var(--radius-sm)]"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {/* Sade mat ikon kutusu */}
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] text-white shadow-sm transition-transform duration-200 group-hover:scale-[1.03] ${FRAME_CLASS[variant]}`}
                  >
                    <GameIcon gameId={game.id} size={18} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono-label text-[11px] font-medium text-[var(--text-muted)]">
                        {game.number}
                      </span>
                      <h2 className="font-display text-[20px] leading-snug font-medium tracking-[-0.015em] text-[var(--text-primary)] sm:text-[22px]">
                        {game.title}
                      </h2>
                    </div>
                    <p className="mt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {game.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <div className="text-right">
                    <span className="block font-mono-label text-xs font-medium text-[var(--text-secondary)]">
                      {playerRange}
                    </span>
                    <span className="block font-mono-label text-[10px] text-[var(--text-muted)]">
                      {game.categories.length} deste
                    </span>
                  </div>
                  <ArrowRightIcon
                    size={16}
                    className="text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      {/* MOBİL ALT BAŞPARMAK ÇUBUĞU */}
      <nav
        aria-label="Hızlı masa kontrolleri"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border-hairline)] bg-[var(--bg-base)]/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-sm lg:hidden"
      >
        <div className="mx-auto grid max-w-[560px] grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              setPlayersSheetOpen(true);
            }}
            className="tactile flex h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-primary)]"
          >
            <UsersIcon size={16} className="text-[var(--text-secondary)]" />
            <span>Oyuncular</span>
            <span className="font-mono-label text-[var(--text-secondary)]">{players.length}</span>
          </button>

          <button
            type="button"
            onClick={cyclePenaltyMode}
            className="tactile flex h-11 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-primary)]"
          >
            <ReceiptIcon size={16} className="text-[var(--text-secondary)]" />
            <span className="truncate">Ceza: {PENALTY_MODE_LABELS[settings.penaltyMode]}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              setSettingsOpen(true);
            }}
            className="tactile flex h-11 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-primary)]"
          >
            <SettingsIcon size={16} className="text-[var(--text-secondary)]" />
            <span>Ayarlar</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
