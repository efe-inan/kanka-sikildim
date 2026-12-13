import { useApp } from '../context/AppContext';
import { playTapFeedback } from '../lib/feedback';

interface DeckExhaustedCardProps {
  onReshuffle: () => void;
  onBackToCategories?: () => void;
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

export function DeckExhaustedCard({
  onReshuffle,
  onBackToCategories,
  secondaryAction,
}: DeckExhaustedCardProps) {
  const { settings } = useApp();

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-center">
      <p className="text-xs font-medium text-[var(--text-muted)]">Deste bitti</p>
      <h2 className="font-display mt-2 text-2xl font-medium text-[var(--text-primary)]">
        Hepsi bitti, baştan karıştıralım mı?
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        Seçili kategorilerdeki bütün kartlar döndü. Tekrar karışık açabilir veya başka kategori seçebilirsin.
      </p>

      <div className="mt-6 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
            onReshuffle();
          }}
          className="tactile btn-primary h-12 w-full text-sm"
        >
          Baştan karıştır
        </button>

        {secondaryAction && (
          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              secondaryAction.onClick();
            }}
            className="tactile btn-secondary h-11 w-full text-sm"
          >
            {secondaryAction.label}
          </button>
        )}

        {onBackToCategories && (
          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              onBackToCategories();
            }}
            className="tactile btn-secondary h-11 w-full text-sm"
          >
            Kategorileri değiştir
          </button>
        )}
      </div>
    </div>
  );
}
