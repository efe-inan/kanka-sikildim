import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import type { GameId } from '../types/game';

export type CardVariant =
  | 'kim'
  | 'bomba'
  | 'casus'
  | 'yasak'
  | 'yalan'
  | 'hic'
  | 'dc'
  | 'kelime'
  | 'nsfw'
  | 'penalty';

export const GAME_TO_CARD_VARIANT: Record<GameId, CardVariant> = {
  'kim-daha-olasidir': 'kim',
  'kategori-bombasi': 'bomba',
  casus: 'casus',
  'yasakli-kelime': 'yasak',
  'iki-dogru-bir-yalan': 'yalan',
  'ben-hic-yapmadim': 'hic',
  'dogruluk-cesaret': 'dc',
  'yakin-kelime': 'kelime',
};

export const FRAME_CLASS: Record<CardVariant, string> = {
  kim: 'card-frame-kim',
  bomba: 'card-frame-bomba',
  casus: 'card-frame-casus',
  yasak: 'card-frame-yasak',
  yalan: 'card-frame-yalan',
  hic: 'card-frame-hic',
  dc: 'card-frame-dc',
  kelime: 'card-frame-kelime',
  nsfw: 'card-frame-nsfw',
  penalty: 'card-frame-penalty',
};

const VARIANT_CODE: Record<CardVariant, string> = {
  kim: '01',
  bomba: '02',
  casus: '03',
  yasak: '04',
  yalan: '05',
  hic: '06',
  dc: '07',
  kelime: '08',
  nsfw: '+18',
  penalty: 'CZ',
};

interface GameCardProps {
  variant: CardVariant;
  categoryLabel?: string;
  footerLabel?: string;
  showDeckStack?: boolean;
  cardKey?: string | number;
  children: ReactNode;
}

export function GameCard({
  variant,
  categoryLabel,
  footerLabel,
  showDeckStack = false,
  cardKey,
  children,
}: GameCardProps) {
  const frameClass = FRAME_CLASS[variant];
  const cornerCode = VARIANT_CODE[variant];

  return (
    <div className="relative mx-auto w-full">
      {/* Alt deste kartları: şişe mürekkebi & pirinç kenarlı deste yığını */}
      {showDeckStack && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-y-2.5 rotate-[1.8deg] rounded-[20px] border border-[var(--brass)]/20 bg-[#161D20] shadow-lg"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-y-1.5 -rotate-[1.4deg] rounded-[20px] border border-[var(--brass)]/25 bg-[#1E262A] shadow-md"
          />
        </>
      )}

      {/* Üstteki geometrik desen çerçeveli kulüp kartı */}
      <motion.div
        key={cardKey}
        initial={cardKey !== undefined ? { opacity: 0.4, y: 12, rotate: -0.8 } : false}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className={`relative rounded-[20px] p-3.5 sm:p-4 shadow-[0_24px_50px_rgba(0,0,0,0.58)] ring-1 ring-white/12 ${frameClass}`}
      >
        <div className="relative overflow-hidden rounded-[14px] bg-[var(--paper-bg)] px-5 py-6 text-[var(--paper-ink)] ring-1 ring-inset ring-[var(--paper-ink)]/14">
          {/* İnce iç baskı çerçevesi */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-[10px] border border-[var(--paper-ink)]/10"
          />

          {/* Bilet koçanı yan çentikleri */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -left-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-[#131718] ring-1 ring-inset ring-black/20"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -right-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-[#131718] ring-1 ring-inset ring-black/20"
          />

          {/* Sol üst ve ters sağ alt oyun kartı köşe indeksleri */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3.5 flex items-center gap-1 font-mono-label text-[10px] font-semibold leading-none tracking-tight text-[var(--paper-ink)]/45"
          >
            <span>{cornerCode}</span>
            <span className="text-[7px]">◆</span>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 bottom-3 flex rotate-180 items-center gap-1 font-mono-label text-[10px] font-semibold leading-none tracking-tight text-[var(--paper-ink)]/45"
          >
            <span>{cornerCode}</span>
            <span className="text-[7px]">◆</span>
          </div>

          {categoryLabel && (
            <div className="relative z-10 mb-3.5 text-center">
              <span className="inline-flex items-center rounded-full border border-[var(--paper-ink)]/16 bg-[var(--paper-surface)] px-2.5 py-0.5 font-mono-label text-[10px] font-medium tracking-wide text-[var(--paper-ink)]/75">
                {categoryLabel}
              </span>
            </div>
          )}

          <div className="relative z-10">{children}</div>

          {footerLabel && (
            <div className="relative z-10 mt-4 border-t border-dashed border-[var(--paper-rule)] pt-2.5 text-center font-mono-label text-[10.5px] font-medium tracking-wide text-[var(--paper-muted)]">
              {footerLabel}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
