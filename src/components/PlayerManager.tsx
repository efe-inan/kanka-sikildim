import { useState, type FormEvent } from 'react';
import { useApp } from '../context/AppContext';
import { playErrorFeedback } from '../lib/feedback';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, CloseIcon, EditIcon, PlusIcon, TrashIcon } from './icons/Icons';

interface PlayerManagerProps {
  minPlayers?: number;
  maxPlayers?: number;
}

export function PlayerManager({ minPlayers, maxPlayers }: PlayerManagerProps) {
  const { players, addPlayer, updatePlayer, removePlayer, movePlayer, settings } = useApp();
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const atMax = typeof maxPlayers === 'number' && players.length >= maxPlayers;
  const underMin = typeof minPlayers === 'number' && players.length < minPlayers;
  const overMax = typeof maxPlayers === 'number' && players.length > maxPlayers;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (atMax) {
      setError(`Bu oyunda en fazla ${maxPlayers} kişi oynayabilir.`);
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return;
    }
    const res = addPlayer(nameInput);
    if (!res.ok) {
      setError(res.error ?? 'Eklenemedi.');
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return;
    }
    setNameInput('');
    setError(null);
  };

  const startEdit = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
    setError(null);
  };

  const saveEdit = (id: string) => {
    const res = updatePlayer(id, editingName);
    if (!res.ok) {
      setError(res.error ?? 'Güncellenemedi.');
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      return;
    }
    setEditingId(null);
    setEditingName('');
    setError(null);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-[var(--text-muted)]">
        Oyun sırası yukarıdan aşağıya ilerler; masadaki oturuş sırasına göre ekleyebilirsin.
      </p>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          id="new-player-name"
          name="playerName"
          type="text"
          value={nameInput}
          onChange={(e) => {
            setNameInput(e.target.value);
            if (error) setError(null);
          }}
          placeholder="İsim yaz"
          maxLength={24}
          aria-label="Oyuncu adı"
          className="h-12 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={atMax}
          aria-label="Oyuncu ekle"
          className="tactile btn-primary flex h-12 shrink-0 items-center gap-1.5 px-4 text-sm disabled:opacity-40"
        >
          <PlusIcon size={17} />
          <span>Ekle</span>
        </button>
      </form>

      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--accent)]">
          {error}
        </p>
      )}

      {(typeof minPlayers === 'number' || typeof maxPlayers === 'number') && (
        <p
          className={`text-xs leading-relaxed ${
            underMin || overMax ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
          }`}
        >
          {underMin &&
            `Bu oyun için en az ${minPlayers} kişi gerekli. Şu an ${players.length} kişi var, ${minPlayers! - players.length} kişi daha ekle.`}
          {overMax &&
            `Bu oyun en fazla ${maxPlayers} kişiyle oynanır. ${players.length - maxPlayers!} kişi çıkar.`}
          {!underMin && !overMax && `Masada ${players.length} kişi hazır.`}
        </p>
      )}

      {players.length === 0 ? (
        <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] px-4 py-8 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">Henüz kimse ekli değil</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            İsimleri bir kere gir, tüm oyunlarda kayıtlı kalsın.
          </p>
        </div>
      ) : (
        <ul className="border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
          {players.map((player, index) => {
            const isEditing = editingId === player.id;
            return (
              <li key={player.id} className="flex items-center gap-2 py-2.5">
                <span className="tabular-nums w-6 shrink-0 text-xs font-medium text-[var(--text-muted)]">
                  {index + 1}.
                </span>

                {isEditing ? (
                  <>
                    <input
                      id={`edit-player-${player.id}`}
                      name="editPlayerName"
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          saveEdit(player.id);
                        } else if (e.key === 'Escape') {
                          setEditingId(null);
                        }
                      }}
                      maxLength={24}
                      autoFocus
                      aria-label="Oyuncu adını düzenle"
                      className="h-10 min-w-0 flex-1 rounded-[var(--radius-xs)] border border-[var(--text-primary)] bg-[var(--bg-elevated)] px-2.5 text-base text-[var(--text-primary)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => saveEdit(player.id)}
                      aria-label="Kaydet"
                      className="tactile btn-primary flex h-10 w-10 shrink-0 items-center justify-center"
                    >
                      <CheckIcon size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="İptal"
                      className="tactile btn-secondary flex h-10 w-10 shrink-0 items-center justify-center"
                    >
                      <CloseIcon size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--text-primary)]">
                      {player.name}
                    </span>
                    {players.length > 1 && (
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => movePlayer(player.id, 'up')}
                          aria-label={`${player.name} yukarı taşı`}
                          className="tactile flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] disabled:opacity-25"
                        >
                          <ChevronUpIcon size={15} />
                        </button>
                        <button
                          type="button"
                          disabled={index === players.length - 1}
                          onClick={() => movePlayer(player.id, 'down')}
                          aria-label={`${player.name} aşağı taşı`}
                          className="tactile flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] disabled:opacity-25"
                        >
                          <ChevronDownIcon size={15} />
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => startEdit(player.id, player.name)}
                      aria-label={`${player.name} adını düzenle`}
                      className="tactile flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                    >
                      <EditIcon size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePlayer(player.id)}
                      aria-label={`${player.name} oyuncusunu sil`}
                      className="tactile flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                    >
                      <TrashIcon size={16} />
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
