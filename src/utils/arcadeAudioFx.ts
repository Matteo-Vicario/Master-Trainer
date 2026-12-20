// Lightweight Web Audio API sound effects for HSK 1 Arcade minigames
// Zero external files, 100% offline, gentle pentatonic acoustic tones.

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio context edge errors on locked mobile browsers
  }
}

export function playArcadeHit(enabled: boolean, combo = 1): void {
  if (!enabled) return;
  // Pentatonic climb as combo rises (C5, D5, E5, G5, A5, C6)
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const base = scale[Math.min(scale.length - 1, Math.max(0, combo - 1))];
  playTone(base, 0.14, 'triangle', 0.075, 0);
  if (combo >= 3) {
    playTone(base * 1.25, 0.14, 'sine', 0.055, 0.06);
  }
}

export function playArcadeMiss(enabled: boolean): void {
  if (!enabled) return;
  playTone(196.0, 0.16, 'sawtooth', 0.045, 0);
  playTone(164.81, 0.2, 'triangle', 0.05, 0.08);
}

export function playArcadeWaveClear(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.14, 'triangle', 0.07, 0);
  playTone(659.25, 0.14, 'triangle', 0.07, 0.08);
  playTone(783.99, 0.18, 'triangle', 0.08, 0.16);
  playTone(1046.5, 0.28, 'sine', 0.08, 0.24);
}

export function playArcadeTick(enabled: boolean): void {
  if (!enabled) return;
  playTone(880, 0.05, 'sine', 0.03, 0);
}

export function playArcadeGameOver(enabled: boolean, isNewBest: boolean): void {
  if (!enabled) return;
  if (isNewBest) {
    playTone(523.25, 0.15, 'triangle', 0.08, 0);
    playTone(659.25, 0.15, 'triangle', 0.08, 0.09);
    playTone(783.99, 0.15, 'triangle', 0.08, 0.18);
    playTone(1046.5, 0.35, 'triangle', 0.09, 0.27);
  } else {
    playTone(392.0, 0.16, 'sine', 0.06, 0);
    playTone(329.63, 0.24, 'sine', 0.06, 0.11);
  }
}
