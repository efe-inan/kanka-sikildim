import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { playTapFeedback } from '../lib/feedback';
import type { PenaltyMode, TableTheme } from '../types/game';
import {
  CloseIcon,
  ReceiptIcon,
  UsersIcon,
  VibrateIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './icons/Icons';

const PENALTY_OPTIONS: { value: PenaltyMode; label: string; hint: string }[] = [
  { value: 'alcohol', label: 'Alkollü', hint: '1–3 yudum veya shot (istemezse ceza kartı çekilebilir)' },
  { value: 'sober', label: 'Alkolsüz', hint: '50 görev, itiraf, taklit, mesaj ve sosyal kartından çekilir' },
  { value: 'off', label: 'Kapalı', hint: 'Oyunlarda ceza adisyonu çıkmaz' },
];

const THEME_OPTIONS: { value: TableTheme; label: string; swatch: string }[] = [
  { value: 'club', label: 'Koyu', swatch: '#0F1012' },
  { value: 'bordeaux', label: 'Bordo', swatch: '#1D1619' },
  { value: 'daylight', label: 'Açık', swatch: '#F5F4F0' },
];

export function SettingsSheet() {
  const {
    settings,
    updateSettings,
    settingsOpen,
    setSettingsOpen,
    setPlayersSheetOpen,
    openPenalty,
    players,
    isGameActive,
  } = useApp();

  const supportsVibration =
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

  const close = useCallback(() => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    setSettingsOpen(false);
  }, [settings.soundEnabled, settings.vibrationEnabled, setSettingsOpen]);

  useEffect(() => {
    if (!settingsOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settingsOpen, close]);

  return (
    <AnimatePresence>
      {settingsOpen && (
        <motion.div
          className="fixed inset-0 z-40 flex items-end justify-center bg-[var(--bg-scrim)] sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            className="w-full max-w-[460px] rounded-t-[var(--radius-lg)] border-t border-x border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 shadow-[var(--shadow-sheet)] sm:rounded-[var(--radius-lg)] sm:border"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="settings-title" className="font-display text-xl font-medium text-[var(--text-primary)]">
                Ayarlar
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label="Ayarları kapat"
                className="tactile flex h-9 w-9 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <CloseIcon size={17} />
              </button>
            </div>

            {/* Ceza Modu */}
            <div className="mt-5">
              <p className="text-sm font-medium text-[var(--text-primary)]">Ceza modu</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {PENALTY_OPTIONS.map((option) => {
                  const active = settings.penaltyMode === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                        updateSettings({ penaltyMode: option.value });
                      }}
                      className={`tactile h-11 rounded-[var(--radius-sm)] border text-sm font-medium ${
                        active
                          ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-base)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                {PENALTY_OPTIONS.find((o) => o.value === settings.penaltyMode)?.hint}
              </p>
            </div>

            {/* Masa Teması */}
            <div className="mt-5">
              <p className="text-sm font-medium text-[var(--text-primary)]">Masa teması</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {THEME_OPTIONS.map((option) => {
                  const active = settings.tableTheme === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                        updateSettings({ tableTheme: option.value });
                      }}
                      className={`tactile flex h-10 items-center justify-center gap-2 rounded-[var(--radius-sm)] border text-xs font-medium ${
                        active
                          ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-base)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-full border border-[var(--border-strong)]"
                        style={{ backgroundColor: option.swatch }}
                      />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ses ve Titreşim */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                role="switch"
                aria-checked={settings.soundEnabled}
                onClick={() => {
                  const next = !settings.soundEnabled;
                  updateSettings({ soundEnabled: next });
                  playTapFeedback(next, settings.vibrationEnabled);
                }}
                className={`tactile flex items-center justify-between rounded-[var(--radius-sm)] border px-3.5 py-3 text-sm ${
                  settings.soundEnabled
                    ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-secondary)]'
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  {settings.soundEnabled ? <VolumeOnIcon size={17} /> : <VolumeOffIcon size={17} />}
                  <span>Ses</span>
                </span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {settings.soundEnabled ? 'Açık' : 'Kapalı'}
                </span>
              </button>

              <button
                type="button"
                role="switch"
                disabled={!supportsVibration}
                aria-checked={supportsVibration && settings.vibrationEnabled}
                onClick={() => {
                  const next = !settings.vibrationEnabled;
                  updateSettings({ vibrationEnabled: next });
                  playTapFeedback(settings.soundEnabled, next);
                }}
                className={`tactile flex items-center justify-between rounded-[var(--radius-sm)] border px-3.5 py-3 text-sm disabled:opacity-45 ${
                  supportsVibration && settings.vibrationEnabled
                    ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-secondary)]'
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  <VibrateIcon size={17} />
                  <span>Titreşim</span>
                </span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {!supportsVibration ? 'Yok' : settings.vibrationEnabled ? 'Açık' : 'Kapalı'}
                </span>
              </button>
            </div>

            {/* Kısayollar */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isGameActive}
                onClick={() => {
                  playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                  setSettingsOpen(false);
                  setPlayersSheetOpen(true);
                }}
                className="tactile btn-secondary flex h-11 items-center justify-center gap-2 text-xs disabled:opacity-40"
              >
                <UsersIcon size={16} />
                <span>Oyuncular ({players.length})</span>
              </button>

              <button
                type="button"
                disabled={settings.penaltyMode === 'off'}
                onClick={() => {
                  setSettingsOpen(false);
                  openPenalty(players[0]?.name);
                }}
                className="tactile btn-secondary flex h-11 items-center justify-center gap-2 text-xs disabled:opacity-40"
              >
                <ReceiptIcon size={16} />
                <span>Ceza önizle</span>
              </button>
            </div>

            {isGameActive && (
              <p className="mt-2.5 text-center text-xs text-[var(--text-muted)]">
                Oyun sürerken oyuncu listesi kilitlidir.
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
