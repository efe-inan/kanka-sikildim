import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { playTapFeedback } from '../lib/feedback';
import { GameCard } from './GameCard';
import { CloseIcon, DrinkIcon, ReceiptIcon } from './icons/Icons';

const TAG_LABELS: Record<string, string> = {
  görev: 'Görev',
  itiraf: 'İtiraf',
  taklit: 'Taklit',
  mesaj: 'Mesaj',
  sosyal: 'Sosyal',
};

export function PenaltyModal() {
  const {
    activePenalty,
    closePenalty,
    switchPenaltyToSoberCard,
    drawAnotherSoberPenalty,
    settings,
  } = useApp();

  const handleClose = useCallback(() => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    closePenalty();
  }, [settings.soundEnabled, settings.vibrationEnabled, closePenalty]);

  useEffect(() => {
    if (!activePenalty) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePenalty, handleClose]);

  return (
    <AnimatePresence>
      {activePenalty && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--bg-scrim)] px-4 py-8 backdrop-blur-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={handleClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="receipt-title"
            key={`${activePenalty.receiptNo}-${activePenalty.mode}-${activePenalty.card?.id ?? 'drink'}`}
            initial={{ opacity: 0, y: 16, rotate: -1 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[390px]"
            onClick={(e) => e.stopPropagation()}
          >
            <GameCard
              variant="penalty"
              categoryLabel={`Adisyon #${String(activePenalty.receiptNo).padStart(3, '0')} · ${
                activePenalty.mode === 'alcohol' ? 'İçecek' : TAG_LABELS[activePenalty.card?.tag ?? 'görev']
              }`}
              footerLabel="Kanka Sıkıldım · Ceza Adisyonu"
            >
              <div className="flex items-start justify-between gap-3">
                <h2
                  id="receipt-title"
                  className="font-display text-2xl font-medium tracking-[-0.015em] text-[var(--paper-ink)]"
                >
                  Hesap geldi
                </h2>

                <div className="flex items-center gap-2">
                  <span className="stamp">Ödenecek</span>
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Kapat"
                    className="tactile flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-[var(--paper-muted)] hover:bg-[var(--paper-surface)] hover:text-[var(--paper-ink)]"
                  >
                    <CloseIcon size={16} />
                  </button>
                </div>
              </div>

              {activePenalty.targetName && (
                <div className="mt-3.5 flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--paper-surface)] px-3.5 py-2 text-sm">
                  <span className="text-[var(--paper-muted)]">Kime çıktı</span>
                  <span className="font-semibold text-[var(--paper-ink)]">{activePenalty.targetName}</span>
                </div>
              )}

              <div className="my-4 paper-rule" />

              {activePenalty.mode === 'alcohol' ? (
                <div className="py-2 text-center">
                  <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--paper-surface)] text-[var(--accent)]">
                    <DrinkIcon size={20} />
                  </div>
                  <p className="font-display text-3xl font-medium tracking-[-0.02em] text-[var(--paper-ink)]">
                    {activePenalty.drinkText?.toLocaleLowerCase('tr-TR')}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--paper-muted)]">
                    Afiyet olsun kanka, itiraz yok.
                  </p>
                </div>
              ) : (
                <p className="text-[16px] leading-relaxed font-medium text-[var(--paper-ink)]">
                  {activePenalty.card?.text}
                </p>
              )}

              <div className="my-4 paper-rule" />

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="tactile h-12 w-full rounded-[var(--radius-sm)] bg-[var(--paper-ink)] text-sm font-semibold text-[var(--paper-bg)] hover:opacity-90"
                >
                  Tamam, kabul
                </button>

                {activePenalty.mode === 'alcohol' ? (
                  <button
                    type="button"
                    onClick={switchPenaltyToSoberCard}
                    className="tactile flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--paper-rule)] bg-transparent text-xs font-medium text-[var(--paper-ink)] hover:bg-[var(--paper-surface)]"
                  >
                    <ReceiptIcon size={15} />
                    <span>İçmek istemiyorum, ceza kartı çek</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={drawAnotherSoberPenalty}
                    className="tactile flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--paper-rule)] bg-transparent text-xs font-medium text-[var(--paper-ink)] hover:bg-[var(--paper-surface)]"
                  >
                    <ReceiptIcon size={15} />
                    <span>Başka ceza kartı çek</span>
                  </button>
                )}
              </div>
            </GameCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
