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
  'yakin-kelime': 'kelime',
};

export const FRAME_CLASS: Record<CardVariant, string> = {
  kim: 'card-frame-kim',
  bomba: 'card-frame-bomba',
  casus: 'card-frame-casus',
  yasak: 'card-frame-yasak',
  yalan: 'card-frame-yalan',
  hic: 'card-frame-hic',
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
  kelime: '07',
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
  const code = VARIANT_CODE[variant];

  return (
    <div className="relative">
      {showDeckStack && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 -bottom-2 top-3 rounded-[20px] border border-[var(--border-hairline)] bg-[var(--paper-surface)] opacity-45"
        />
      )}

      <motion.div
        key={cardKey}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[20px] bg-[var(--paper-bg)] text-[var(--paper-ink)] ring-1 ring-black/8 shadow-[var(--shadow-paper)]"
      >
        <div className={`h-1.5 w-full ${frameClass}`} aria-hidden="true" />

        <div className="flex items-center justify-between gap-3 px-6 pt-5">
          {categoryLabel ? (
            <span className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--paper-muted)]">
              {categoryLabel}
            </span>
          ) : (
            <span />
          )}
          <span className="font-mono-label shrink-0 text-[11px] text-[var(--paper-muted)] opacity-70">
            {code}
          </span>
        </div>

        <div className="px-6 pt-4 pb-6">{children}</div>

        {footerLabel && (
          <div className="border-t border-[var(--paper-rule)] px-6 py-3 text-center text-[11px] font-medium text-[var(--paper-muted)]">
            {footerLabel}
          </div>
        )}
      </motion.div>
    </div>
  );
}
