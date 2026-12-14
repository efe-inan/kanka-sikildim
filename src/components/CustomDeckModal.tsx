import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import { useApp } from '../context/AppContext';
import { playErrorFeedback, playTapFeedback } from '../lib/feedback';
import type { GameId, GameMeta } from '../types/game';
import { CloseIcon, PlusIcon, TrashIcon } from './icons/Icons';

interface CustomDeckModalProps {
  open: boolean;
  game: GameMeta;
  initialDeckId: string | null;
  onClose: () => void;
}

const CARD_PLACEHOLDER: Record<GameId, string> = {
  'kim-daha-olasidir': 'Örn: Bu grupta kim gece 3’te ex’ini arar?',
  'kategori-bombasi': 'Örn: Bizim mahalledeki mekanlar',
  casus: 'Örn: Okul Kantini',
  'yasakli-kelime': 'Ana kelime (ör. KANTİN)',
  'iki-dogru-bir-yalan': 'Örn: Geçen yaz tatilinde başıma gelen bir olay',
  'ben-hic-yapmadim': 'Örn: Ben hiç arkadaşımın mesajını gizlice okumadım.',
  'dogruluk-cesaret': 'Örn: En son kime yalan söyledin?',
  'yakin-kelime': 'Sivil kelimesi (ör. Kahve)',
};

const EMPTY_FORBIDDEN = ['', '', '', '', ''];

export function CustomDeckModal({
  open,
  game,
  initialDeckId,
  onClose,
}: CustomDeckModalProps) {
  const {
    customDecks,
    createCustomDeck,
    addCustomCard,
    removeCustomCard,
    settings,
  } = useApp();

  const [activeDeckId, setActiveDeckId] = useState<string | null>(initialDeckId);
  const [deckName, setDeckName] = useState('');
  const [primary, setPrimary] = useState('');
  const [secondary, setSecondary] = useState('');
  const [dcType, setDcType] = useState<'truth' | 'dare'>('truth');
  const [forbidden, setForbidden] = useState<string[]>(EMPTY_FORBIDDEN);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setActiveDeckId(initialDeckId);
    setDeckName('');
    setPrimary('');
    setSecondary('');
    setDcType('truth');
    setForbidden(EMPTY_FORBIDDEN);
    setError(null);
  }, [open, initialDeckId]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const activeDeck = activeDeckId
    ? customDecks.find((d) => d.id === activeDeckId) ?? null
    : null;

  const isTaboo = game.id === 'yasakli-kelime';
  const isTruthDare = game.id === 'dogruluk-cesaret';
  const isCloseWord = game.id === 'yakin-kelime';

  const handleCreateDeck = (e: FormEvent) => {
    e.preventDefault();
    const res = createCustomDeck(game.id, deckName);
    if (!res.ok || !res.deck) {
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      setError(res.error ?? 'Deste oluşturulamadı.');
      return;
    }
    setActiveDeckId(res.deck.id);
    setDeckName('');
    setError(null);
  };

  const handleAddCard = (e: FormEvent) => {
    e.preventDefault();
    if (!activeDeck) return;
    const res = addCustomCard(activeDeck.id, {
      primary,
      ...(isTruthDare ? { secondary: dcType } : {}),
      ...(isCloseWord ? { secondary } : {}),
      ...(isTaboo ? { forbidden } : {}),
    });
    if (!res.ok) {
      playErrorFeedback(settings.soundEnabled, settings.vibrationEnabled);
      setError(res.error ?? 'Kart eklenemedi.');
      return;
    }
    setPrimary('');
    setSecondary('');
    setForbidden(EMPTY_FORBIDDEN);
    setError(null);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--bg-scrim)] sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="custom-deck-title"
            className="flex max-h-[88dvh] w-full max-w-[460px] flex-col rounded-t-[var(--radius-lg)] border-t border-x border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 shadow-[var(--shadow-sheet)] sm:rounded-[var(--radius-lg)] sm:border"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
              <div className="min-w-0">
                <p className="font-mono-label text-[11px] uppercase tracking-wide text-[var(--brass)]">
                  {game.title} · Özel Deste
                </p>
                <h2
                  id="custom-deck-title"
                  className="font-display mt-0.5 truncate text-xl font-medium text-[var(--text-primary)]"
                >
                  {activeDeck ? activeDeck.name : 'Yeni özel deste'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                  onClose();
                }}
                aria-label="Kapat"
                className="tactile flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <CloseIcon size={17} />
              </button>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto pr-0.5 space-y-4">
              {!activeDeck ? (
                <form onSubmit={handleCreateDeck} className="space-y-3">
                  <div>
                    <label
                      htmlFor="custom-deck-name"
                      className="text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Deste adı
                    </label>
                    <input
                      id="custom-deck-name"
                      type="text"
                      maxLength={28}
                      value={deckName}
                      onChange={(e) => {
                        setDeckName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Örn: Bizim Tayfa"
                      autoFocus
                      className="mt-1.5 h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[var(--accent)]">
                      {error}
                    </p>
                  )}

                  <button type="submit" className="tactile btn-primary h-11 w-full text-sm">
                    Deste oluştur ve kart ekle
                  </button>
                </form>
              ) : (
                <>
                  <form onSubmit={handleAddCard} className="space-y-2.5">
                    {isTruthDare && (
                      <div className="grid grid-cols-2 gap-2">
                        {(['truth', 'dare'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => {
                              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                              setDcType(mode);
                            }}
                            className={`tactile h-9 rounded-[var(--radius-sm)] border text-xs font-medium ${
                              dcType === mode
                                ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-base)]'
                                : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                            }`}
                          >
                            {mode === 'truth' ? 'Doğruluk' : 'Cesaret'}
                          </button>
                        ))}
                      </div>
                    )}

                    <label
                      htmlFor="custom-card-primary"
                      className="block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {isTaboo
                        ? 'Yeni tabu kartı ekle'
                        : isCloseWord
                          ? 'Yeni yakın kelime çifti ekle'
                          : 'Yeni kart ekle'}
                    </label>

                    <div className={isTaboo || isCloseWord ? 'space-y-2' : 'flex gap-2'}>
                      <input
                        id="custom-card-primary"
                        type="text"
                        maxLength={isTaboo || isCloseWord ? 40 : 160}
                        value={primary}
                        onChange={(e) => {
                          setPrimary(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder={CARD_PLACEHOLDER[game.id]}
                        className="h-11 w-full min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none"
                      />

                      {isCloseWord && (
                        <input
                          id="custom-card-secondary"
                          type="text"
                          maxLength={40}
                          value={secondary}
                          onChange={(e) => {
                            setSecondary(e.target.value);
                            if (error) setError(null);
                          }}
                          placeholder="Yakın kelime (ör. Çay)"
                          aria-label="Yakın kelime"
                          className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none"
                        />
                      )}

                      {isTaboo && (
                        <div className="grid grid-cols-2 gap-2">
                          {forbidden.map((word, idx) => (
                            <input
                              key={idx}
                              type="text"
                              maxLength={28}
                              value={word}
                              onChange={(e) => {
                                const next = [...forbidden];
                                next[idx] = e.target.value;
                                setForbidden(next);
                                if (error) setError(null);
                              }}
                              placeholder={`Yasak ${idx + 1}`}
                              aria-label={`Yasak kelime ${idx + 1}`}
                              className={`h-10 rounded-[var(--radius-xs)] border border-[var(--border-strong)] bg-[var(--bg-base)] px-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-primary)] focus:outline-none ${
                                idx === 4 ? 'col-span-2' : ''
                              }`}
                            />
                          ))}
                        </div>
                      )}

                      {!isTaboo && !isCloseWord && (
                        <button
                          type="submit"
                          aria-label="Kart ekle"
                          className="tactile btn-primary flex h-11 shrink-0 items-center gap-1 px-3.5 text-xs"
                        >
                          <PlusIcon size={15} />
                          <span>Ekle</span>
                        </button>
                      )}
                    </div>

                    {(isTaboo || isCloseWord) && (
                      <button
                        type="submit"
                        className="tactile btn-primary flex h-11 w-full items-center justify-center gap-1.5 text-xs"
                      >
                        <PlusIcon size={15} />
                        <span>{isCloseWord ? 'Kelime çiftini ekle' : 'Kartı ekle'}</span>
                      </button>
                    )}

                    {error && (
                      <p role="alert" className="text-xs font-medium text-[var(--accent)]">
                        {error}
                      </p>
                    )}
                  </form>

                  <div className="border-t border-[var(--border-hairline)] pt-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Kartlar
                      </span>
                      <span className="font-mono-label text-xs text-[var(--brass)]">
                        {activeDeck.cards.length} kart
                      </span>
                    </div>

                    {activeDeck.cards.length === 0 ? (
                      <p className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border-strong)] px-3 py-5 text-center text-xs text-[var(--text-muted)]">
                        Henüz kart eklemedin. Yukarıdan en az 1 kart ekle.
                      </p>
                    ) : (
                      <ul className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                        {activeDeck.cards.map((card) => (
                          <li key={card.id} className="flex items-start justify-between gap-2 py-2.5">
                            <div className="min-w-0 flex-1">
                              {isTruthDare && (
                                <span className="mr-1.5 inline-block rounded-[var(--radius-xs)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono-label text-[10px] text-[var(--brass)]">
                                  {card.secondary === 'dare' ? 'Cesaret' : 'Doğruluk'}
                                </span>
                              )}
                              <span className="text-sm font-medium text-[var(--text-primary)] break-words">
                                {isCloseWord && card.secondary
                                  ? `${card.primary} / ${card.secondary}`
                                  : card.primary}
                              </span>
                              {card.forbidden && card.forbidden.length > 0 && (
                                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                                  Yasak: {card.forbidden.join(', ')}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeCustomCard(activeDeck.id, card.id)}
                              aria-label="Kartı sil"
                              className="tactile flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                            >
                              <TrashIcon size={15} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                onClose();
              }}
              className="tactile btn-secondary mt-4 h-11 w-full shrink-0 text-sm"
            >
              Tamam
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
