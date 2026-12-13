import { useApp } from '../context/AppContext';
import { playTapFeedback } from '../lib/feedback';
import type { GameMeta } from '../types/game';
import { CheckIcon } from './icons/Icons';

interface CategoryPickerProps {
  game: GameMeta;
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
}

const SWATCH_COLORS = [
  '#0F766E',
  '#B45309',
  '#C84B31',
  '#1D4ED8',
  '#15803D',
  '#9333EA',
  '#B91C1C',
];

export function CategoryPicker({ game, selectedIds, onChange }: CategoryPickerProps) {
  const { settings } = useApp();

  const toggleCategory = (catId: string) => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    const exists = selectedIds.includes(catId);
    if (exists) {
      onChange(selectedIds.filter((id) => id !== catId));
    } else {
      onChange([...selectedIds, catId]);
    }
  };

  const handleSelectAll = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    onChange(game.categories.map((c) => c.id));
  };

  const handleClear = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    onChange([]);
  };

  return (
    <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono-label text-xs text-[var(--text-secondary)]">
            <span
              className={`font-semibold ${
                selectedIds.length > 0 ? 'text-[var(--brass)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {selectedIds.length}
            </span>{' '}
            / {game.categories.length} deste seçili
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSelectAll}
              className="tactile btn-secondary h-8 px-3 text-xs"
            >
              Hepsi
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="tactile h-8 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Temizle
            </button>
          </div>
        </div>

        <div className="border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
          {game.categories.map((cat, idx) => {
            const active = selectedIds.includes(cat.id);
            const dotColor = cat.isNsfw
              ? '#991B1B'
              : SWATCH_COLORS[idx % SWATCH_COLORS.length];

            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleCategory(cat.id)}
                className={`tactile flex w-full items-start justify-between gap-4 px-3 py-3.5 text-left transition-colors ${
                  active ? 'bg-[var(--bg-surface)]' : 'hover:bg-[var(--bg-surface)]/50'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full transition-opacity ${
                      active ? 'opacity-100' : 'opacity-35'
                    }`}
                    style={{ backgroundColor: dotColor }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-medium text-[var(--text-primary)]">
                        {cat.name}
                      </span>
                      {cat.isNsfw ? (
                        <span className="inline-flex items-center rounded-[var(--radius-xs)] border border-[var(--accent)]/50 px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                          +18
                        </span>
                      ) : (
                        cat.isSpicy && (
                          <span className="text-xs font-medium text-[var(--text-muted)]">· Cesur</span>
                        )
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <span
                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-[var(--radius-xs)] border transition-colors ${
                    active
                      ? cat.isNsfw
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                        : 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-base)]'
                      : 'border-[var(--border-strong)] bg-transparent text-transparent'
                  }`}
                >
                  <CheckIcon size={13} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
  );
}
