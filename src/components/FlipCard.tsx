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
  cornerCode = '03',
  footerLabel = 'CASUS · MASA DESTESİ',
}: FlipCardProps) {
  const resolvedCornerCode = backVariant === 'nsfw' ? '+18' : cornerCode;
  return (
    <div className="flip-stage mx-auto w-full">
      <div className={`flip-inner min-h-[340px] ${flipped ? 'is-flipped' : ''}`}>
        {/* ÖN YÜZ: Pirinç çift çerçeveli ve köşe köşebentli kapalı kart sırtı */}
        <div
          aria-hidden={flipped}
          className="flip-face flip-front surface-table relative flex min-h-[340px] flex-col items-center justify-center rounded-[20px] border border-[var(--brass)]/25 p-6 text-center shadow-[0_24px_50px_rgba(0,0,0,0.58)]"
        >
          {/* Çift pirinç çerçeve */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-[14px] border border-[var(--brass)]/35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4.5 rounded-[10px] border border-[var(--brass)]/16"
          />

          {/* 4 köşe pirinç L-köşebent */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-4 h-3 w-3 border-t-2 border-l-2 border-[var(--brass)]/55"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-4 h-3 w-3 border-t-2 border-r-2 border-[var(--brass)]/55"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b-2 border-l-2 border-[var(--brass)]/55"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-4 bottom-4 h-3 w-3 border-r-2 border-b-2 border-[var(--brass)]/55"
          />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-6 font-mono-label text-[10px] font-medium tracking-[0.18em] text-[var(--brass)]/80"
          >
            GİZLİ KART · {cornerCode}
          </span>

          <div className="relative z-10 w-full">{front}</div>
        </div>

        {/* ARKA YÜZ: Geometrik desen çerçeveli kemik kâğıdı kart */}
        <div
          aria-hidden={!flipped}
          className={`flip-face flip-back flex min-h-[340px] rounded-[20px] p-3.5 sm:p-4 shadow-[0_24px_50px_rgba(0,0,0,0.58)] ring-1 ring-white/12 ${FRAME_CLASS[backVariant]}`}
        >
          <div className="relative flex w-full flex-col justify-between overflow-x-hidden overflow-y-auto rounded-[14px] bg-[var(--paper-bg)] px-5 py-6 text-[var(--paper-ink)] ring-1 ring-inset ring-[var(--paper-ink)]/14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-[10px] border border-[var(--paper-ink)]/10"
            />

            {/* Bilet çentikleri */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 -left-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-[#131718] ring-1 ring-inset ring-black/20"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 -right-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-[#131718] ring-1 ring-inset ring-black/20"
            />

            {/* Köşe indeksleri */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-3.5 flex items-center gap-1 font-mono-label text-[10px] font-semibold leading-none tracking-tight text-[var(--paper-ink)]/45"
            >
              <span>{resolvedCornerCode}</span>
              <span className="text-[7px]">◆</span>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 bottom-3 flex rotate-180 items-center gap-1 font-mono-label text-[10px] font-semibold leading-none tracking-tight text-[var(--paper-ink)]/45"
            >
              <span>{resolvedCornerCode}</span>
              <span className="text-[7px]">◆</span>
            </div>

            {backCategoryLabel && (
              <div className="relative z-10 text-center">
                <span className="inline-flex items-center rounded-full border border-[var(--paper-ink)]/16 bg-[var(--paper-surface)] px-2.5 py-0.5 font-mono-label text-[10px] font-medium tracking-wide text-[var(--paper-ink)]/75">
                  {backCategoryLabel}
                </span>
              </div>
            )}

            <div className="relative z-10 my-auto py-3">{back}</div>

            <div className="relative z-10 border-t border-dashed border-[var(--paper-rule)] pt-2 text-center font-mono-label text-[10.5px] font-medium tracking-wide text-[var(--paper-muted)]">
              {footerLabel}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
