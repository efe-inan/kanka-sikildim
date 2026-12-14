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
      {/* SOL PANEL: Geometrik kulüp masası + baskı şeridi + yelpaze deste + masa kontrolleri */}
      <header className="surface-table border-b border-[var(--border-hairline)] px-5 pt-7 pb-6 lg:col-span-5 lg:sticky lg:top-0 lg:flex lg:min-h-dvh lg:flex-col lg:justify-between lg:border-b-0 lg:border-r lg:px-10 lg:py-12">
        <div className="flex items-start justify-between gap-4 lg:block">
          <div>
            <div className="mb-2.5 flex items-center gap-2 font-mono-label text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--brass)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brass)]" aria-hidden="true" />
              <span>MASA BASKISI · 8 OYUN</span>
            </div>
            <h1 className="font-display text-[36px] leading-[1.03] font-medium tracking-[-0.025em] text-[var(--text-primary)] sm:text-[46px]">
              Kanka Sıkıldım
            </h1>
            <p className="mt-3 max-w-[32ch] text-sm leading-relaxed text-[var(--text-secondary)]">
              Tek telefondan, masadaki herkesle oynanan sekiz parti oyunu.
            </p>
          </div>

          {/* Mobil kompakt 3 kartlı mini yelpaze */}
          <div className="relative mt-1 flex h-14 w-18 shrink-0 items-center justify-center lg:hidden" aria-hidden="true">
            <div className="card-frame-casus absolute h-12 w-9 -translate-x-3.5 -rotate-15 rounded-[7px] p-1 shadow-md ring-1 ring-[var(--brass)]/25">
              <div className="h-full w-full rounded-[4px] bg-[var(--paper-bg)]" />
            </div>
            <div className="card-frame-yasak absolute h-12 w-9 translate-x-3.5 rotate-15 rounded-[7px] p-1 shadow-md ring-1 ring-[var(--brass)]/25">
              <div className="h-full w-full rounded-[4px] bg-[var(--paper-bg)]" />
            </div>
            <div className="card-frame-kim relative h-12 w-9 rounded-[7px] p-1 shadow-lg ring-1 ring-[var(--brass)]/40">
              <div className="flex h-full w-full items-center justify-center rounded-[4px] bg-[var(--paper-bg)] font-mono-label text-[8px] font-semibold text-[var(--paper-ink)]/70">
                01
              </div>
            </div>
          </div>
        </div>

        {/* Masaüstü Yelpaze Kart Destesi Önizlemesi */}
        <div className="my-8 hidden lg:flex lg:items-center lg:justify-center" aria-hidden="true">
          <div className="relative h-56 w-68">
            {/* Sol arka kart */}
            <div className="card-frame-kim absolute left-2 top-5 h-44 w-32 -rotate-12 rounded-[14px] p-2 shadow-[0_18px_36px_rgba(0,0,0,0.52)] ring-1 ring-[var(--brass)]/20 transition-transform duration-300">
              <div className="flex h-full w-full flex-col justify-between rounded-[9px] bg-[var(--paper-bg)] p-2.5 text-[var(--paper-ink)]">
                <span className="font-mono-label text-[9px] font-semibold leading-none text-[var(--paper-ink)]/45">01 ◆</span>
                <span className="font-display text-xs leading-tight font-medium">Kim daha olasıdır?</span>
                <span className="rotate-180 text-left font-mono-label text-[9px] font-semibold leading-none text-[var(--paper-ink)]/45">01 ◆</span>
              </div>
            </div>

            {/* Sağ arka kart */}
            <div className="card-frame-casus absolute right-2 top-5 h-44 w-32 rotate-12 rounded-[14px] p-2 shadow-[0_18px_36px_rgba(0,0,0,0.52)] ring-1 ring-[var(--brass)]/20 transition-transform duration-300">
              <div className="flex h-full w-full flex-col justify-between rounded-[9px] bg-[var(--paper-bg)] p-2.5 text-[var(--paper-ink)]">
                <span className="font-mono-label text-[9px] font-semibold leading-none text-[var(--paper-ink)]/45">03 ◆</span>
                <span className="font-display text-xs leading-tight font-medium">Aranızda casus var</span>
                <span className="rotate-180 text-left font-mono-label text-[9px] font-semibold leading-none text-[var(--paper-ink)]/45">03 ◆</span>
              </div>
            </div>

            {/* Ortadaki öne çıkan kart (hover edilen oyuna göre değişir) */}
            <div
              className={`absolute left-1/2 top-1 h-48 w-36 -translate-x-1/2 rounded-[16px] p-2.5 shadow-[0_24px_48px_rgba(0,0,0,0.68)] ring-1 ring-[var(--brass)]/35 transition-all duration-300 ${FRAME_CLASS[featuredVariant]}`}
            >
              <div className="relative flex h-full w-full flex-col justify-between rounded-[10px] bg-[var(--paper-bg)] p-3 text-[var(--paper-ink)] ring-1 ring-inset ring-[var(--paper-ink)]/12">
                <div className="flex items-center justify-between font-mono-label text-[9px] text-[var(--paper-muted)]">
                  <span>{featuredGame.number} ◆</span>
                  <span>{featuredGame.categories.length} DESTE</span>
                </div>
                <div className="text-center">
                  <div className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--paper-surface)] text-[var(--paper-ink)] ring-1 ring-[var(--paper-ink)]/10">
                    <GameIcon gameId={featuredGame.id} size={15} />
                  </div>
                  <p className="font-display text-sm leading-tight font-medium">
                    {featuredGame.title}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-dashed border-[var(--paper-rule)] pt-1.5 font-mono-label text-[9px] text-[var(--paper-muted)]">
                  <span className="tabular-nums">
                    {featuredGame.maxPlayers
                      ? `${featuredGame.minPlayers}–${featuredGame.maxPlayers} kişi`
                      : `${featuredGame.minPlayers}+ kişi`}
                  </span>
                  <span className="rotate-180">{featuredGame.number} ◆</span>
                </div>
              </div>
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

      {/* SAĞ PANEL: Minyatür Desenli Kart Kapaklı 5 Oyun Menüsü */}
      <main className="flex-1 px-5 pt-4 pb-24 lg:col-span-7 lg:flex lg:flex-col lg:justify-center lg:px-14 lg:py-12">
        <div className="mx-auto mb-3 flex w-full max-w-2xl items-center justify-between gap-3">
          <span className="font-mono-label text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Oyun seç
          </span>
          <button
            type="button"
            onClick={pickRandomGame}
            className="tactile inline-flex h-9 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--brass)]/35 bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--brass)] hover:bg-[var(--bg-elevated)]"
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
                  {/* İki kartlı mini deste ikonu */}
                  <div className="relative h-15 w-11 shrink-0">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 translate-x-1 translate-y-0.5 rotate-[6deg] rounded-[9px] border border-[var(--brass)]/20 bg-[#1B2326] transition-transform duration-200 group-hover:rotate-[10deg] group-hover:translate-x-1.5"
                    />
                    <div
                      className={`relative flex h-full w-full items-center justify-center rounded-[9px] p-1 shadow-[0_8px_18px_rgba(0,0,0,0.45)] ring-1 ring-[var(--brass)]/25 transition-transform duration-200 group-hover:-rotate-3 group-hover:-translate-y-0.5 ${FRAME_CLASS[variant]}`}
                    >
                      <div className="flex h-full w-full items-center justify-center rounded-[5px] bg-[var(--paper-bg)] text-[var(--paper-ink)]">
                        <GameIcon gameId={game.id} size={17} />
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono-label text-[11px] font-semibold text-[var(--brass)]">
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
                    className="text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--brass)]"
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
            <span className="font-mono-label text-[var(--brass)]">{players.length}</span>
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
