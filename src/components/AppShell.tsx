import { MotionConfig } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { unlockAudioContext } from '../lib/feedback';
import type { TableTheme } from '../types/game';

const THEME_META_COLOR: Record<TableTheme, string> = {
  club: '#0F1012',
  bordeaux: '#151012',
  daylight: '#F5F4F0',
};

export function AppShell({ children }: { children: ReactNode }) {
  const { settings } = useApp();

  useEffect(() => {
    document.documentElement.dataset.theme = settings.tableTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_META_COLOR[settings.tableTheme]);
    }
  }, [settings.tableTheme]);

  useEffect(() => {
    if (!settings.soundEnabled) return;
    const handleUnlock = () => unlockAudioContext();
    window.addEventListener('pointerdown', handleUnlock, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
    };
  }, [settings.soundEnabled]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh w-full bg-[var(--bg-base)] text-[var(--text-primary)] flex flex-col">
        {children}
      </div>
    </MotionConfig>
  );
}
