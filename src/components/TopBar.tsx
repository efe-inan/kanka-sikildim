import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { playTapFeedback } from '../lib/feedback';
import { ArrowLeftIcon, HomeIcon, InfoIcon, SettingsIcon } from './icons/Icons';

interface TopBarProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  onShowHowTo?: () => void;
  confirmOnExit?: boolean;
  onRequestExit?: (action: 'back' | 'home') => void;
}

export function TopBar({
  title,
  subtitle,
  onBack,
  onShowHowTo,
  confirmOnExit = false,
  onRequestExit,
}: TopBarProps) {
  const navigate = useNavigate();
  const { settings, setSettingsOpen } = useApp();

  const handleBack = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    if (confirmOnExit && onRequestExit) {
      onRequestExit('back');
      return;
    }
    if (onBack) onBack();
    else navigate(-1);
  };

  const handleHome = () => {
    playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
    if (confirmOnExit && onRequestExit) {
      onRequestExit('home');
      return;
    }
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-base)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[560px] items-center justify-between gap-2 px-3 sm:px-5">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Geri dön"
            className="tactile flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeftIcon size={19} />
          </button>
          <button
            type="button"
            onClick={handleHome}
            aria-label="Ana sayfaya dön"
            className="tactile flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
          >
            <HomeIcon size={18} />
          </button>
          <div className="min-w-0 pl-1">
            <h1 className="font-display text-[14px] sm:text-[15px] font-medium leading-tight tracking-[-0.01em] text-[var(--text-primary)] truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="font-mono-label text-[11px] text-[var(--brass)]/85 truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onShowHowTo && (
            <button
              type="button"
              onClick={() => {
                playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
                onShowHowTo();
              }}
              aria-label="Nasıl oynanır?"
              className="tactile flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
            >
              <InfoIcon size={16} />
              <span className="hidden min-[380px]:inline">Nasıl?</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playTapFeedback(settings.soundEnabled, settings.vibrationEnabled);
              setSettingsOpen(true);
            }}
            aria-label="Ayarları aç"
            className="tactile flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
          >
            <SettingsIcon size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
