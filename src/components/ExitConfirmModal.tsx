import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';

interface ExitConfirmModalProps {
  open: boolean;
  target?: 'back' | 'home' | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ExitConfirmModal({ open, target, onCancel, onConfirm }: ExitConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  const isHome = target === 'home';
  const titleText = isHome ? 'Ana sayfaya dönülsün mü?' : 'Kategorilere dönülsün mü?';
  const confirmText = isHome ? 'Ana sayfaya dön' : 'Kategorilere dön';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-scrim)] px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onCancel}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-modal-title"
            className="w-full max-w-[360px] rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sheet)]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="exit-modal-title" className="font-display text-xl font-medium text-[var(--text-primary)]">
              {titleText}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Mevcut tur ve skorlar sıfırlanacak.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="tactile btn-secondary h-11 text-sm"
              >
                Oyuna dön
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="tactile btn-accent h-11 text-sm"
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
