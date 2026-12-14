import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { CategoryPicker } from '../components/CategoryPicker';
import { ExitConfirmModal } from '../components/ExitConfirmModal';
import { HowToPlayModal } from '../components/HowToPlayModal';
import { PlayerManager } from '../components/PlayerManager';
import { TopBar } from '../components/TopBar';
import { UsersIcon } from '../components/icons/Icons';
import { useApp } from '../context/AppContext';
import { GAMES_BY_ID } from '../data/games';
import { useWakeLock } from '../hooks/useWakeLock';
import { playErrorFeedback, playSuccessFeedback, playTapFeedback } from '../lib/feedback';
import type { GameId, GameMeta } from '../types/game';

const KimDahaOlasidirGame = lazy(() =>
  import('../games/KimDahaOlasidirGame').then((m) => ({ default: m.KimDahaOlasidirGame }))
);
const KategoriBombasiGame = lazy(() =>
  import('../games/KategoriBombasiGame').then((m) => ({ default: m.KategoriBombasiGame }))
);
const CasusGame = lazy(() =>
  import('../games/CasusGame').then((m) => ({ default: m.CasusGame }))
);
const YasakliKelimeGame = lazy(() =>
  import('../games/YasakliKelimeGame').then((m) => ({ default: m.YasakliKelimeGame }))
);
const IkiDogruBirYalanGame = lazy(() =>
  import('../games/IkiDogruBirYalanGame').then((m) => ({ default: m.IkiDogruBirYalanGame }))
);
const BenHicYapmadimGame = lazy(() =>
  import('../games/BenHicYapmadimGame').then((m) => ({ default: m.BenHicYapmadimGame }))
);
const DogrulukCesaretGame = lazy(() =>
  import('../games/DogrulukCesaretGame').then((m) => ({ default: m.DogrulukCesaretGame }))
);
const YakinKelimeGame = lazy(() =>
  import('../games/YakinKelimeGame').then((m) => ({ default: m.YakinKelimeGame }))
);

type FlowStep = 'players' | 'categories' | 'play';

function isPlayerCountValid(count: number, game: GameMeta): boolean {
  return count >= game.minPlayers && (typeof game.maxPlayers !== 'number' || count <= game.maxPlayers);
}

export function GameFlowPage() {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const {
    players,
    settings,
    getSelectedCategories,
    setSelectedCategories,
    setIsGameActive,
    settingsOpen,
    playersSheetOpen,
    activePenalty,
  } = useApp();

  const game = gameId && gameId in GAMES_BY_ID ? GAMES_BY_ID[gameId as GameId] : null;
  const [step, setStep] = useState<FlowStep>(() =>
    game && isPlayerCountValid(players.length, game) ? 'categories' : 'players'
  );
  const [howToOpen, setHowToOpen] = useState(false);
  const [exitTarget, setExitTarget] = useState<'back' | 'home' | null>(null);

  const guardPushedRef = useRef(false);
  const ignoringPopStateRef = useRef(false);
  const pendingHomeAfterPopRef = useRef(false);

  useEffect(() => {
    if (!game) return;
    setStep(isPlayerCountValid(players.length, game) ? 'categories' : 'players');
    setExitTarget(null);
    guardPushedRef.current = false;
    ignoringPopStateRef.current = false;
    pendingHomeAfterPopRef.current = false;
  }, [gameId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setIsGameActive(step === 'play');
    return () => setIsGameActive(false);
  }, [step, setIsGameActive]);

  useEffect(() => {
    if (step !== 'play') {
      return;
    }

    if (!guardPushedRef.current) {
      window.history.pushState({ ksPlayGuard: true }, '', window.location.href);
      guardPushedRef.current = true;
    }

    const handlePopState = () => {
      if (ignoringPopStateRef.current) {
        ignoringPopStateRef.current = false;
        if (pendingHomeAfterPopRef.current) {
          pendingHomeAfterPopRef.current = false;
          navigate('/', { replace: true });
        }
        return;
      }

      // Tarayıcı geri hareketi koruma kaydını tüketti
      guardPushedRef.current = false;
      setExitTarget((prev) => prev ?? 'back');
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [step, navigate]);

  useWakeLock(step === 'play');

  const cancelLeaveGame = useCallback(() => {
    setExitTarget(null);
    if (step === 'play' && !guardPushedRef.current) {
      window.history.pushState({ ksPlayGuard: true }, '', window.location.href);
      guardPushedRef.current = true;
    }
  }, [step]);

  const confirmLeaveGame = useCallback(() => {
    const target = exitTarget;
    setExitTarget(null);

    if (target === 'home') {
      if (guardPushedRef.current) {
        ignoringPopStateRef.current = true;
        pendingHomeAfterPopRef.current = true;
        guardPushedRef.current = false;
        window.history.back();
      } else {
        navigate('/', { replace: true });
      }
      return;
    }

    setStep('categories');
    if (guardPushedRef.current) {
      ignoringPopStateRef.current = true;
      guardPushedRef.current = false;
      window.history.back();
    }
  }, [exitTarget, navigate]);

  if (!game) {
    return <Navigate to="/" replace />;
  }

  const selectedCategoryIds = getSelectedCategories(game.id);
  const playerCountValid = isPlayerCountValid(players.length, game);
  const canStartGame = playerCountValid && selectedCategoryIds.length > 0;
  const isPausedByModal =
    howToOpen || exitTarget !== null || settingsOpen || playersSheetOpen || activePenalty !== null;

  const stepSubtitle =
    step === 'players' ? 'Oyuncular' : step === 'categories' ? 'Kategoriler' : undefined;

  const handleBack = () => {
    if (step === 'play') {
      setExitTarget('back');
      return;
    }
    if (step === 'categories') {
      setStep('players');
      return;
    }
    navigate('/');
  };

  const handleNextFromPlayers = () => {
    if (!playerCountValid) {
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return;
    }
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setStep('categories');
  };

  const handleStartGame = () => {
    if (!canStartGame) {
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return;
    }
    playSuccessFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setStep('play');
  };

  const renderGame = () => {
    const commonProps = {
      players,
      selectedCategoryIds,
      onBackToCategories: () => setExitTarget('back'),
    };

    return (
      <Suspense
        fallback={
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)]">
            Oyun hazırlanıyor…
          </div>
        }
      >
        {game.id === 'kim-daha-olasidir' && <KimDahaOlasidirGame {...commonProps} />}
        {game.id === 'kategori-bombasi' && (
          <KategoriBombasiGame {...commonProps} isPausedByModal={isPausedByModal} />
        )}
        {game.id === 'casus' && <CasusGame {...commonProps} isPausedByModal={isPausedByModal} />}
        {game.id === 'yasakli-kelime' && (
          <YasakliKelimeGame {...commonProps} isPausedByModal={isPausedByModal} />
        )}
        {game.id === 'iki-dogru-bir-yalan' && <IkiDogruBirYalanGame {...commonProps} />}
        {game.id === 'ben-hic-yapmadim' && <BenHicYapmadimGame {...commonProps} />}
        {game.id === 'dogruluk-cesaret' && <DogrulukCesaretGame {...commonProps} />}
        {game.id === 'yakin-kelime' && <YakinKelimeGame {...commonProps} />}
      </Suspense>
    );
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        title={game.title}
        subtitle={stepSubtitle}
        onBack={handleBack}
        onShowHowTo={() => setHowToOpen(true)}
        confirmOnExit={step === 'play'}
        onRequestExit={(action) => setExitTarget(action)}
      />

      <main className="mx-auto w-full max-w-[560px] flex-1 px-4 py-6 sm:px-5">
        {step === 'players' && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-medium tracking-[-0.015em] text-[var(--text-primary)]">
                Kimler masada?
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                İsimler ortak kayıtlıdır. Eksik varsa ekle, yoksa devam et.
              </p>
            </div>

            <PlayerManager minPlayers={game.minPlayers} maxPlayers={game.maxPlayers} />
          </div>
        )}

        {step === 'categories' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5">
              <div className="flex items-center gap-2 min-w-0 text-xs text-[var(--text-secondary)]">
                <UsersIcon size={15} className="shrink-0 text-[var(--text-muted)]" />
                <span className="truncate">
                  Masada <strong className="font-medium text-[var(--text-primary)]">{players.length} kişi</strong> hazır
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                  setStep('players');
                }}
                className="tactile shrink-0 text-xs font-medium text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-strong)] hover:decoration-[var(--text-primary)]"
              >
                Düzenle
              </button>
            </div>

            <div>
              <h2 className="font-display text-2xl font-medium tracking-[-0.015em] text-[var(--text-primary)]">
                Hangi desteler açılsın?
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                Birden fazla seçersen kartlar karışık gelir.
              </p>
            </div>

            <CategoryPicker
              game={game}
              selectedIds={selectedCategoryIds}
              onChange={(ids) => setSelectedCategories(game.id, ids)}
            />
          </div>
        )}

        {step === 'play' && renderGame()}
      </main>

      {step !== 'play' && (
        <footer className="sticky bottom-0 z-20 border-t border-[var(--border-hairline)] bg-[var(--bg-base)]/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
          <div className="mx-auto max-w-[560px]">
            {step === 'players' ? (
              <button
                type="button"
                disabled={!playerCountValid}
                onClick={handleNextFromPlayers}
                className="tactile btn-primary h-12 w-full text-sm disabled:bg-[var(--bg-elevated)] disabled:text-[var(--text-muted)]"
              >
                {playerCountValid
                  ? 'Kategorileri seç'
                  : players.length < game.minPlayers
                    ? `En az ${game.minPlayers} oyuncu gerekli`
                    : `En fazla ${game.maxPlayers} oyuncu olabilir`}
              </button>
            ) : (
              <button
                type="button"
                disabled={!canStartGame}
                onClick={handleStartGame}
                className="tactile btn-primary h-12 w-full text-sm disabled:bg-[var(--bg-elevated)] disabled:text-[var(--text-muted)]"
              >
                {selectedCategoryIds.length > 0 ? 'Oyunu başlat' : 'En az 1 kategori seç'}
              </button>
            )}
          </div>
        </footer>
      )}

      <HowToPlayModal open={howToOpen} game={game} onClose={() => setHowToOpen(false)} />
      <ExitConfirmModal
        open={exitTarget !== null}
        target={exitTarget}
        onCancel={cancelLeaveGame}
        onConfirm={confirmLeaveGame}
      />
    </div>
  );
}
