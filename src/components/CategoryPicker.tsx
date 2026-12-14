import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { playTapFeedback } from '../lib/feedback';
import type { GameMeta } from '../types/game';
import { CustomDeckModal } from './CustomDeckModal';
import { CheckIcon, EditIcon, PlusIcon, TrashIcon } from './icons/Icons';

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
  const { settings, getCustomDecksForGame, deleteCustomDeck } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);

  const customDecks = getCustomDecksForGame(game.id);
  const playableCustomIds = customDecks.filter((d) => d.cards.length > 0).map((d) => d.id);
  const totalSelectable = game.categories.length + playableCustomIds.length;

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
    onChange([...game.categories.map((c) => c.id), ...playableCustomIds]);
  };

  const handleClear = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    onChange([]);
  };

  const openCreateModal = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setEditingDeckId(null);
    setModalOpen(true);
  };

  const openEditModal = (deckId: string) => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setEditingDeckId(deckId);
    setModalOpen(true);
  };

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono-label text-xs text-[var(--text-secondary)]">
            <span
              className={`font-semibold ${
                selectedIds.length > 0 ? 'text-[var(--brass)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {selectedIds.length}
            </span>{' '}
            / {totalSelectable} deste seçili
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

        {/* Özel Desteler */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono-label text-[11px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
              Özel destelerim
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="tactile inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--brass)]/40 bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--brass)] hover:bg-[var(--bg-elevated)]"
            >
              <PlusIcon size={14} />
              <span>Özel deste oluştur</span>
            </button>
          </div>

          {customDecks.length > 0 && (
            <div className="border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
              {customDecks.map((deck) => {
                const active = selectedIds.includes(deck.id);
                const empty = deck.cards.length === 0;

                return (
                  <div
                    key={deck.id}
                    className={`flex items-center justify-between gap-2 px-3 py-3 transition-colors ${
                      active ? 'bg-[var(--bg-surface)]' : 'hover:bg-[var(--bg-surface)]/50'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => (empty ? openEditModal(deck.id) : toggleCategory(deck.id))}
                      className="tactile flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 shrink-0 rounded-full transition-opacity ${
                          active ? 'opacity-100' : 'opacity-45'
                        }`}
                        style={{ backgroundColor: 'var(--brass)' }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-[15px] font-medium text-[var(--text-primary)]">
                            {deck.name}
                          </span>
                          <span className="font-mono-label text-[11px] text-[var(--brass)]">
                            Özel · {deck.cards.length} kart
                          </span>
                        </div>
                        {empty && (
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                            Oynamak için dokunup kart ekle
                          </p>
                        )}
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(deck.id)}
                        aria-label={`${deck.name} destesini düzenle`}
                        className="tactile flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                      >
                        <EditIcon size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCustomDeck(deck.id)}
                        aria-label={`${deck.name} destesini sil`}
                        className="tactile flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                      >
                        <TrashIcon size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => (empty ? openEditModal(deck.id) : toggleCategory(deck.id))}
                        aria-label={`${deck.name} seç`}
                        className={`ml-1 flex h-5 w-5 items-center justify-center rounded-[var(--radius-xs)] border transition-colors ${
                          active
                            ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-base)]'
                            : 'border-[var(--border-strong)] bg-transparent text-transparent'
                        }`}
                      >
                        <CheckIcon size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <CustomDeckModal
        open={modalOpen}
        game={game}
        initialDeckId={editingDeckId}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
