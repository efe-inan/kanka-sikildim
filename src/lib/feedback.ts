let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  const state = audioCtx.state as string;
  if (state === 'suspended' || state === 'interrupted') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudioContext(): void {
  getAudioContext();
}

function playTone(
  freq: number,
  durationSec: number,
  options: { type?: OscillatorType; gain?: number; endFreq?: number; delaySec?: number } = {}
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + (options.delaySec ?? 0);
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = options.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (options.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.endFreq), now + durationSec);
    }

    const peak = options.gain ?? 0.08;
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(peak, now + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ses çalamazsa sessizce geç
  }
}

export function triggerVibration(enabled: boolean, pattern: number | number[]): void {
  if (!enabled || typeof navigator === 'undefined') return;
  try {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Desteklenmiyorsa sessizce geç
  }
}

export function playTapFeedback(soundEnabled: boolean, vibrationEnabled: boolean): void {
  triggerVibration(vibrationEnabled, 12);
  if (!soundEnabled) return;
  playTone(540, 0.045, { type: 'triangle', gain: 0.05, endFreq: 320 });
}

export function playSuccessFeedback(soundEnabled: boolean, vibrationEnabled: boolean): void {
  triggerVibration(vibrationEnabled, [18, 30, 22]);
  if (!soundEnabled) return;
  playTone(523.25, 0.09, { type: 'triangle', gain: 0.07 });
  playTone(659.25, 0.14, { type: 'triangle', gain: 0.07, delaySec: 0.07 });
}

export function playErrorFeedback(soundEnabled: boolean, vibrationEnabled: boolean): void {
  triggerVibration(vibrationEnabled, [35, 30, 35]);
  if (!soundEnabled) return;
  playTone(220, 0.14, { type: 'sawtooth', gain: 0.06, endFreq: 140 });
}

export function playCountdownTick(soundEnabled: boolean, vibrationEnabled: boolean, finalStep = false): void {
  triggerVibration(vibrationEnabled, finalStep ? [45, 30, 70] : 22);
  if (!soundEnabled) return;
  if (finalStep) {
    playTone(880, 0.22, { type: 'triangle', gain: 0.11 });
  } else {
    playTone(440, 0.08, { type: 'sine', gain: 0.07 });
  }
}

export function playBombTick(soundEnabled: boolean, vibrationEnabled: boolean, urgency = 0.5): void {
  const pulse = Math.round(12 + urgency * 24);
  triggerVibration(vibrationEnabled, pulse);
  if (!soundEnabled) return;
  playTone(660 + urgency * 340, 0.05, { type: 'square', gain: 0.045 });
}

export function playBoomFeedback(soundEnabled: boolean, vibrationEnabled: boolean): void {
  triggerVibration(vibrationEnabled, [110, 40, 140, 40, 200]);
  if (!soundEnabled) return;
  playTone(170, 0.45, { type: 'sawtooth', gain: 0.14, endFreq: 42 });
  playTone(95, 0.5, { type: 'triangle', gain: 0.16, endFreq: 35, delaySec: 0.04 });
}

export function playReceiptFeedback(soundEnabled: boolean, vibrationEnabled: boolean): void {
  triggerVibration(vibrationEnabled, [16, 28, 16, 28, 28]);
  if (!soundEnabled) return;
  playTone(720, 0.04, { type: 'square', gain: 0.035 });
  playTone(680, 0.04, { type: 'square', gain: 0.035, delaySec: 0.07 });
  playTone(760, 0.05, { type: 'square', gain: 0.04, delaySec: 0.14 });
}
