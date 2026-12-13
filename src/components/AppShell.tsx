import { MotionConfig } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { unlockAudioContext } from '../lib/feedback';

export function AppShell({ children }: { children: ReactNode }) {
  const { settings } = useApp();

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
