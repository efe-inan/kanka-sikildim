import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { playTapFeedback } from '../lib/feedback';
import { PlayerManager } from './PlayerManager';
import { CloseIcon } from './icons/Icons';

export function PlayersSheet() {
  const { playersSheetOpen, setPlayersSheetOpen, settings, isGameActive } = useApp();

  const close = useCallback(() => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setPlayersSheetOpen(false);
  }, [settings.soundEnabled, settings.vibrationEnabled, setPlayersSheetOpen]);

  useEffect(() => {
    if (!playersSheetOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playersSheetOpen, close]);

  return (
    <AnimatePresence>
      {playersSheetOpen && (
        <motion.div
          className="fixed inset-0 z-40 flex items-end justify-center bg-[var(--bg-scrim)] sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="players-sheet-title"
            className="flex max-h-[85dvh] w-full max-w-[460px] flex-col rounded-t-[var(--radius-lg)] border-t border-x border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 shadow-[var(--shadow-sheet)] sm:rounded-[var(--radius-lg)] sm:border"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <div>
                <h2 id="players-sheet-title" className="font-display text-xl font-medium text-[var(--text-primary)]">
                  Oyuncular
                </h2>
                <p className="text-xs text-[var(--text-muted)]">Beş oyunda da ortak kullanılır</p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Oyuncular panelini kapat"
                className="tactile flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <CloseIcon size={17} />
              </button>
            </div>

            <div className="overflow-y-auto pr-0.5">
              {isGameActive ? (
                <p className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-4 text-sm text-[var(--text-secondary)]">
                  Oyun sürerken oyuncu listesi düzenlenemez. Değişiklik için önce oyundan çık.
                </p>
              ) : (
                <PlayerManager />
              )}
            </div>

            <button
              type="button"
              onClick={close}
              className="tactile btn-secondary mt-4 h-11 w-full shrink-0 text-sm"
            >
              Tamam
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
