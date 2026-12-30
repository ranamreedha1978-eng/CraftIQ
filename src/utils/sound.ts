import type { Difficulty } from '../types/game';

export interface AudioSettings {
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
  musicEnabled: boolean;
}

const AUDIO_STORAGE_KEY = 'craftiq_audio_settings';

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  masterVolume: 0.7,
  musicVolume: 0.22,
  sfxVolume: 0.8,
  muted: false,
  musicEnabled: true,
};

function clamp01(val: unknown, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(0, Math.min(1, val));
}

export function loadAudioSettings(): AudioSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIO_SETTINGS };
  try {
    const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      masterVolume: clamp01(parsed.masterVolume, DEFAULT_AUDIO_SETTINGS.masterVolume),
      musicVolume: clamp01(parsed.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume),
      sfxVolume: clamp01(parsed.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume),
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : DEFAULT_AUDIO_SETTINGS.muted,
      musicEnabled:
        typeof parsed.musicEnabled === 'boolean'
          ? parsed.musicEnabled
          : DEFAULT_AUDIO_SETTINGS.musicEnabled,
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

export function saveAudioSettings(settings: AudioSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

let currentSettings: AudioSettings = loadAudioSettings();

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;

// Focus Ambient Music Engine State
let bgRunning = false;
let bgChordTimer: number | null = null;
let bgChimeTimer: number | null = null;
let bgChordIndex = 0;
let bgAlphaOsc: OscillatorNode | null = null;
let bgAlphaGain: GainNode | null = null;
let bgFilterNode: BiquadFilterNode | null = null;

// Warm C-Lydian / Fmaj9 focus chords (soft, reflective, Minecraft-inspired calm)
const FOCUS_CHORDS: number[][] = [
  [130.81, 196.0, 293.66, 329.63], // C3, G3, D4, E4 (Cadd9)
  [174.61, 220.0, 261.63, 329.63], // F3, A3, C4, E4 (Fmaj7)
  [110.0, 164.81, 246.94, 293.66], // A2, E3, B3, D4 (Am11)
  [146.83, 220.0, 261.63, 329.63], // D3, A3, C4, E4 (Dm9)
];

const GLASS_CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5];

function applyGainLevels(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const masterTarget = currentSettings.muted ? 0.0001 : Math.max(0.0001, currentSettings.masterVolume);
  const musicTarget =
    currentSettings.muted || !currentSettings.musicEnabled
      ? 0.0001
      : Math.max(0.0001, currentSettings.musicVolume * 0.45);
  const sfxTarget = currentSettings.muted ? 0.0001 : Math.max(0.0001, currentSettings.sfxVolume);

  if (masterGain) {
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(masterTarget, now, 0.05);
  }
  if (musicGain) {
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setTargetAtTime(musicTarget, now, 0.08);
  }
  if (sfxGain) {
    sfxGain.gain.cancelScheduledValues(now);
    sfxGain.gain.setTargetAtTime(sfxTarget, now, 0.03);
  }
}

function getAudioEngine(): {
  ctx: AudioContext;
  master: GainNode;
  music: GainNode;
  sfx: GainNode;
} | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      try {
        audioCtx = new AudioContextClass();
        masterGain = audioCtx.createGain();
        musicGain = audioCtx.createGain();
        sfxGain = audioCtx.createGain();

        musicGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(audioCtx.destination);
        applyGainLevels(audioCtx);
      } catch {
        return null;
      }
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  if (!audioCtx || !masterGain || !musicGain || !sfxGain) return null;
  return { ctx: audioCtx, master: masterGain, music: musicGain, sfx: sfxGain };
}

export function syncAudioSettings(settings: AudioSettings): void {
  currentSettings = { ...settings };
  if (audioCtx) {
    applyGainLevels(audioCtx);
  }
  if (settings.musicEnabled && !settings.muted && settings.musicVolume > 0 && settings.masterVolume > 0) {
    if (audioCtx && audioCtx.state === 'running' && !bgRunning) {
      startBackgroundMusic();
    }
  }
}

function playFocusPadChord(ctx: AudioContext, dest: AudioNode, notes: number[]): void {
  const now = ctx.currentTime;
  const duration = 7.4;

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const oscDetune = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    oscDetune.type = 'sine';
    oscDetune.frequency.setValueAtTime(freq * 1.003, now);

    const peak = idx === 0 ? 0.14 : 0.075;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 1.8);
    g.gain.linearRampToValueAtTime(peak * 0.72, now + 4.8);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    oscDetune.connect(g);
    g.connect(dest);

    osc.start(now);
    oscDetune.start(now);
    osc.stop(now + duration + 0.1);
    oscDetune.stop(now + duration + 0.1);
  });
}

function playFocusGlassChime(ctx: AudioContext, dest: AudioNode): void {
  if (!currentSettings.musicEnabled || currentSettings.muted || currentSettings.musicVolume <= 0) {
    return;
  }
  const now = ctx.currentTime;
  const note = GLASS_CHIME_NOTES[Math.floor(Math.random() * GLASS_CHIME_NOTES.length)];
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(note, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.065, now + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

  osc.connect(gain);
  gain.connect(dest);

  osc.start(now);
  osc.stop(now + 2.7);
}

/**
 * Starts the low-volume procedural brain-sharpening focus music loop.
 * Safe to call repeatedly — idempotent once running.
 */
export function startBackgroundMusic(): void {
  if (typeof window === 'undefined' || bgRunning) return;
  const engine = getAudioEngine();
  if (!engine) return;
  const { ctx, music } = engine;

  bgRunning = true;

  // Shared warm low-pass filter + subtle 10 Hz alpha-wave amplitude pulse
  bgFilterNode = ctx.createBiquadFilter();
  bgFilterNode.type = 'lowpass';
  bgFilterNode.frequency.setValueAtTime(640, ctx.currentTime);
  bgFilterNode.Q.setValueAtTime(0.6, ctx.currentTime);

  const pulseBus = ctx.createGain();
  pulseBus.gain.setValueAtTime(0.88, ctx.currentTime);

  bgAlphaOsc = ctx.createOscillator();
  bgAlphaOsc.type = 'sine';
  bgAlphaOsc.frequency.setValueAtTime(10, ctx.currentTime); // Gentle 10 Hz alpha focus pulse
  bgAlphaGain = ctx.createGain();
  bgAlphaGain.gain.setValueAtTime(0.06, ctx.currentTime);

  bgAlphaOsc.connect(bgAlphaGain);
  bgAlphaGain.connect(pulseBus.gain);
  bgAlphaOsc.start();

  bgFilterNode.connect(pulseBus);
  pulseBus.connect(music);

  // Trigger initial chord right away
  playFocusPadChord(ctx, bgFilterNode, FOCUS_CHORDS[bgChordIndex % FOCUS_CHORDS.length]);
  bgChordIndex += 1;

  bgChordTimer = window.setInterval(() => {
    if (!audioCtx || !bgFilterNode || audioCtx.state !== 'running') return;
    if (!currentSettings.musicEnabled || currentSettings.muted || currentSettings.musicVolume <= 0) {
      return;
    }
    playFocusPadChord(audioCtx, bgFilterNode, FOCUS_CHORDS[bgChordIndex % FOCUS_CHORDS.length]);
    bgChordIndex += 1;
  }, 6200);

  bgChimeTimer = window.setInterval(() => {
    if (!audioCtx || !bgFilterNode || audioCtx.state !== 'running') return;
    if (Math.random() < 0.7) {
      playFocusGlassChime(audioCtx, bgFilterNode);
    }
  }, 3900);
}

export function stopBackgroundMusic(): void {
  bgRunning = false;
  if (bgChordTimer !== null) {
    window.clearInterval(bgChordTimer);
    bgChordTimer = null;
  }
  if (bgChimeTimer !== null) {
    window.clearInterval(bgChimeTimer);
    bgChimeTimer = null;
  }
  if (bgAlphaOsc) {
    try {
      bgAlphaOsc.stop();
      bgAlphaOsc.disconnect();
    } catch {
      // ignore if already stopped
    }
    bgAlphaOsc = null;
  }
  if (bgAlphaGain) {
    try {
      bgAlphaGain.disconnect();
    } catch {
      // ignore
    }
    bgAlphaGain = null;
  }
  if (bgFilterNode) {
    try {
      bgFilterNode.disconnect();
    } catch {
      // ignore
    }
    bgFilterNode = null;
  }
}

interface ToneOptions {
  freq: number;
  endFreq?: number;
  durationSec: number;
  type?: OscillatorType;
  volume?: number;
  delaySec?: number;
  attackSec?: number;
  filterHz?: number;
}

function playSynthTone({
  freq,
  endFreq,
  durationSec,
  type = 'triangle',
  volume = 0.08,
  delaySec = 0,
  attackSec = 0.012,
  filterHz = 4800,
}: ToneOptions): void {
  if (currentSettings.muted || currentSettings.sfxVolume <= 0 || currentSettings.masterVolume <= 0) {
    return;
  }
  const engine = getAudioEngine();
  if (!engine) return;
  const { ctx, sfx } = engine;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), start + durationSec);
  }

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterHz, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + attackSec);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(sfx);

  osc.start(start);
  osc.stop(start + durationSec + 0.03);
}

/** Tactile wooden/stone Minecraft UI click */
export function playClickSound(muted: boolean): void {
  if (muted) return;
  playSynthTone({
    freq: 360,
    endFreq: 210,
    durationSec: 0.055,
    type: 'triangle',
    volume: 0.085,
    attackSec: 0.004,
    filterHz: 2600,
  });
  playSynthTone({
    freq: 780,
    endFreq: 520,
    durationSec: 0.03,
    type: 'sine',
    volume: 0.035,
    attackSec: 0.002,
    filterHz: 3500,
  });
}

/** Gentle subtle tick for hover/focus or option browsing */
export function playSoftTickSound(muted: boolean): void {
  if (muted) return;
  playSynthTone({
    freq: 520,
    endFreq: 440,
    durationSec: 0.032,
    type: 'sine',
    volume: 0.03,
    attackSec: 0.003,
    filterHz: 2200,
  });
}

/** Smooth inventory-slot pop when switching tabs or theme */
export function playTabSwitchSound(muted: boolean): void {
  if (muted) return;
  playSynthTone({
    freq: 410,
    endFreq: 590,
    durationSec: 0.075,
    type: 'sine',
    volume: 0.07,
    attackSec: 0.006,
    filterHz: 3200,
  });
}

/** Chest / Modal open chime */
export function playModalOpenSound(muted: boolean): void {
  if (muted) return;
  playSynthTone({
    freq: 392,
    durationSec: 0.11,
    type: 'triangle',
    volume: 0.075,
    delaySec: 0,
    filterHz: 3000,
  });
  playSynthTone({
    freq: 587.33,
    durationSec: 0.16,
    type: 'sine',
    volume: 0.08,
    delaySec: 0.05,
    filterHz: 3800,
  });
}

/** Wooden latch close sound for modals & popups */
export function playModalCloseSound(muted: boolean): void {
  if (muted) return;
  playSynthTone({
    freq: 440,
    endFreq: 270,
    durationSec: 0.09,
    type: 'triangle',
    volume: 0.07,
    attackSec: 0.004,
    filterHz: 2400,
  });
}

/** Subtle alert tick during the 5-second exit/anti-cheat countdown */
export function playCountdownTickSound(muted: boolean, secondsLeft: number): void {
  if (muted) return;
  const freq = secondsLeft <= 1 ? 660 : 480 + (5 - secondsLeft) * 28;
  playSynthTone({
    freq,
    durationSec: 0.11,
    type: 'triangle',
    volume: 0.085,
    attackSec: 0.005,
    filterHz: 2600,
  });
}

/** First-time login welcoming Minecraft-inspired ambient chime */
export function playWelcomeFanfareSound(muted: boolean): void {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
  notes.forEach((note, idx) => {
    playSynthTone({
      freq: note,
      durationSec: idx === notes.length - 1 ? 0.55 : 0.24,
      type: idx % 2 === 0 ? 'sine' : 'triangle',
      volume: 0.075,
      delaySec: idx * 0.085,
      attackSec: 0.015,
      filterHz: 4200,
    });
  });
}

/** Signature mode launch chime scaled by difficulty */
export function playModeStartSound(muted: boolean, difficulty: Difficulty): void {
  if (muted) return;
  if (difficulty === 'easy') {
    playSynthTone({ freq: 523.25, durationSec: 0.12, type: 'sine', volume: 0.08, delaySec: 0 });
    playSynthTone({ freq: 659.25, durationSec: 0.16, type: 'sine', volume: 0.085, delaySec: 0.07 });
    return;
  }
  if (difficulty === 'normal') {
    playSynthTone({ freq: 440, durationSec: 0.12, type: 'triangle', volume: 0.08, delaySec: 0 });
    playSynthTone({ freq: 554.37, durationSec: 0.12, type: 'triangle', volume: 0.08, delaySec: 0.06 });
    playSynthTone({ freq: 659.25, durationSec: 0.22, type: 'sine', volume: 0.095, delaySec: 0.12 });
    return;
  }
  playSynthTone({ freq: 220, durationSec: 0.22, type: 'sawtooth', volume: 0.055, delaySec: 0, filterHz: 1100 });
  playSynthTone({ freq: 329.63, durationSec: 0.2, type: 'triangle', volume: 0.085, delaySec: 0.05, filterHz: 2600 });
  playSynthTone({ freq: 440, durationSec: 0.28, type: 'triangle', volume: 0.095, delaySec: 0.11, filterHz: 3400 });
  playSynthTone({ freq: 659.25, durationSec: 0.34, type: 'sine', volume: 0.085, delaySec: 0.17, filterHz: 4200 });
}

/** Minecraft XP-orb chime that subtly rises in pitch with active streak */
export function playCorrectSound(muted: boolean, streak = 1): void {
  if (muted) return;
  const stepSemitones = Math.min(streak - 1, 7);
  const multiplier = Math.pow(2, stepSemitones / 12);
  const base = 523.25 * multiplier;

  playSynthTone({
    freq: base,
    durationSec: 0.13,
    type: 'sine',
    volume: 0.095,
    delaySec: 0,
    filterHz: 4500,
  });
  playSynthTone({
    freq: base * 1.25,
    durationSec: 0.16,
    type: 'triangle',
    volume: 0.1,
    delaySec: 0.065,
    filterHz: 4800,
  });
  playSynthTone({
    freq: base * 1.5,
    durationSec: 0.24,
    type: 'sine',
    volume: 0.08,
    delaySec: 0.13,
    filterHz: 5200,
  });
}

/** Extra sparkling XP level-up flourish on streak milestones (3, 6, 9...) */
export function playStreakMilestoneSound(muted: boolean): void {
  if (muted) return;
  const arpeggio = [783.99, 987.77, 1174.66, 1567.98];
  arpeggio.forEach((freq, i) => {
    playSynthTone({
      freq,
      durationSec: 0.22,
      type: 'sine',
      volume: 0.065,
      delaySec: 0.18 + i * 0.055,
      filterHz: 5500,
    });
  });
}

/** Warm muted bass drop for incorrect answers */
export function playWrongSound(muted: boolean): void {
  if (muted) return;
  playSynthTone({
    freq: 210,
    endFreq: 165,
    durationSec: 0.15,
    type: 'triangle',
    volume: 0.09,
    delaySec: 0,
    filterHz: 950,
  });
  playSynthTone({
    freq: 155,
    endFreq: 112,
    durationSec: 0.26,
    type: 'sawtooth',
    volume: 0.06,
    delaySec: 0.09,
    filterHz: 700,
  });
}

/** Celebratory Round Complete / Level-up fanfare */
export function playRoundCompleteSound(muted: boolean, goodRun: boolean): void {
  if (muted) return;
  if (goodRun) {
    const fanfare = [
      { freq: 523.25, dur: 0.14, delay: 0 },
      { freq: 659.25, dur: 0.14, delay: 0.09 },
      { freq: 783.99, dur: 0.16, delay: 0.18 },
      { freq: 1046.5, dur: 0.34, delay: 0.27 },
      { freq: 1318.51, dur: 0.44, delay: 0.36 },
    ];
    for (const n of fanfare) {
      playSynthTone({
        freq: n.freq,
        durationSec: n.dur,
        type: 'triangle',
        volume: 0.095,
        delaySec: n.delay,
        filterHz: 4600,
      });
    }
    playSynthTone({
      freq: 523.25,
      durationSec: 0.45,
      type: 'sine',
      volume: 0.06,
      delaySec: 0.27,
      filterHz: 2400,
    });
  } else {
    playSynthTone({
      freq: 392.0,
      durationSec: 0.16,
      type: 'triangle',
      volume: 0.08,
      delaySec: 0,
      filterHz: 2000,
    });
    playSynthTone({
      freq: 349.23,
      durationSec: 0.22,
      type: 'sine',
      volume: 0.08,
      delaySec: 0.12,
      filterHz: 1800,
    });
    playSynthTone({
      freq: 293.66,
      durationSec: 0.3,
      type: 'sine',
      volume: 0.07,
      delaySec: 0.25,
      filterHz: 1500,
    });
  }
}

/** Crisp Smithing / Anvil chime when saving player identity & logo */
export function playSaveIdentitySound(muted: boolean): void {
  if (muted) return;
  playSynthTone({
    freq: 880,
    endFreq: 860,
    durationSec: 0.12,
    type: 'triangle',
    volume: 0.075,
    delaySec: 0,
    attackSec: 0.003,
    filterHz: 4000,
  });
  playSynthTone({
    freq: 1318.51,
    durationSec: 0.22,
    type: 'sine',
    volume: 0.085,
    delaySec: 0.07,
    filterHz: 5000,
  });
}

/** Immediate confirmation chime when unmuting sound */
export function playUnmuteSound(): void {
  const prevMuted = currentSettings.muted;
  currentSettings.muted = false;
  playSynthTone({
    freq: 659.25,
    durationSec: 0.1,
    type: 'sine',
    volume: 0.08,
    delaySec: 0,
  });
  playSynthTone({
    freq: 880,
    durationSec: 0.15,
    type: 'sine',
    volume: 0.085,
    delaySec: 0.06,
  });
  currentSettings.muted = prevMuted;
}
