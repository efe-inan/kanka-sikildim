import type { ReactNode } from 'react';
import { FRAME_CLASS, type CardVariant } from './GameCard';

interface FlipCardProps {
  flipped: boolean;
  backVariant: CardVariant;
  front: ReactNode;
  back: ReactNode;
  backCategoryLabel?: string;
  cornerCode?: string;
  footerLabel?: string;
}

export function FlipCard({
  flipped,
  backVariant,
  front,
  back,
  backCategoryLabel,
  cornerCode = 'ROL',
  footerLabel,
}: FlipCardProps) {
  const frameClass = FRAME_CLASS[backVariant];

  return (
    <div className="flip-stage w-full">
      <div className={`flip-inner ${flipped ? 'is-flipped' : ''}`}>
        {/* Ön Yüz: Sade gizli kart kapağı */}
        <div className="flip-face relative flex min-h-[310px] flex-col justify-between overflow-hidden rounded-[20px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] shadow-[var(--shadow-paper)]">
          <p className="font-mono-label text-center text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
            GİZLİ KART · {cornerCode}
          </p>

          <div className="flex flex-1 flex-col items-center justify-center">{front}</div>

          <div className="h-4" aria-hidden="true" />
        </div>

        {/* Arka Yüz: Temiz minimalist rol / kelime kartı */}
        <div className="flip-face flip-face-back flex min-h-[310px] flex-col overflow-hidden rounded-[20px] bg-[var(--paper-bg)] text-[var(--paper-ink)] ring-1 ring-black/8 shadow-[var(--shadow-paper)]">
          <div className={`h-1.5 w-full shrink-0 ${frameClass}`} aria-hidden="true" />

          <div className="flex items-center justify-between gap-3 px-6 pt-5">
            {backCategoryLabel ? (
              <span className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--paper-muted)]">
                {backCategoryLabel}
              </span>
            ) : (
              <span />
            )}
            <span className="font-mono-label shrink-0 text-[11px] text-[var(--paper-muted)] opacity-70">
              {cornerCode}
            </span>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center px-6 py-5">
            {back}
          </div>

          {footerLabel && (
            <div className="border-t border-[var(--paper-rule)] px-6 py-3 text-center text-[11px] font-medium text-[var(--paper-muted)]">
              {footerLabel}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
