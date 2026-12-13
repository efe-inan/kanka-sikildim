import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import type { GameMeta } from '../types/game';
import { CloseIcon } from './icons/Icons';

interface HowToPlayModalProps {
  open: boolean;
  game: GameMeta;
  onClose: () => void;
}

export function HowToPlayModal({ open, game, onClose }: HowToPlayModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--bg-scrim)] sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="howto-title"
            className="w-full max-w-[460px] rounded-t-[var(--radius-lg)] border-t border-x border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 shadow-[var(--shadow-sheet)] sm:rounded-[var(--radius-lg)] sm:border"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Nasıl oynanır</p>
                <h2 id="howto-title" className="font-display text-xl font-medium text-[var(--text-primary)] mt-0.5">
                  {game.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Kapat"
                className="tactile flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <CloseIcon size={17} />
              </button>
            </div>

            <ol className="mt-5 space-y-3 border-t border-[var(--border-hairline)] pt-4">
              {game.howToPlay.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text-primary)]">
                  <span className="tabular-nums w-4 shrink-0 text-xs font-medium text-[var(--text-muted)] mt-0.5">
                    {index + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <p className="mt-4 rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] px-3.5 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">Ceza: </span>
              {game.penaltyHint}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="tactile btn-primary mt-5 h-12 w-full text-sm"
            >
              Anladım
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
