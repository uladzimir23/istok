/**
 * UI sound engine — синтез тонов через Web Audio API.
 *
 * Без ассетов: короткие envelope'ы (attack/decay) с oscillator'ами.
 * Пресеты подогнаны под конкретные UI-события.
 *
 * Правила:
 *   - AudioContext создаётся лениво при первом play() — Chrome требует user-gesture
 *   - Громкость пресета + глобальный volume + mute
 *   - prefers-reduced-motion не глушит (это motion, не звук), но
 *     respectReducedMotion опция отдельно, если хочется
 */

export type SoundPresetName =
  | "click"
  | "clickSoft"
  | "hover"
  | "success"
  | "error"
  | "warning"
  | "notify"
  | "select"
  | "toggleOn"
  | "toggleOff"
  | "open"
  | "close"
  | "delete";

interface ToneStep {
  freq: number;
  dur: number; // seconds
  type?: OscillatorType; // default "sine"
  gain?: number; // 0..1 default 0.25
  attack?: number; // seconds
  release?: number; // seconds
  /** Задержка от начала пресета. */
  delay?: number;
}

interface SoundPreset {
  steps: ToneStep[];
  volume?: number;
}

/** Пресеты — короткие (< 400ms), discreet. */
const PRESETS: Record<SoundPresetName, SoundPreset> = {
  // Tight высокий tick — primary click.
  click: {
    steps: [
      { freq: 880, dur: 0.05, type: "triangle", gain: 0.2, attack: 0.001, release: 0.04 },
    ],
  },
  // Чуть ниже и мягче — для secondary / ghost кнопок.
  clickSoft: {
    steps: [
      { freq: 660, dur: 0.06, type: "sine", gain: 0.14, attack: 0.002, release: 0.05 },
    ],
  },
  // Еле слышный hover (включать опционально — быстро утомляет).
  hover: {
    steps: [
      { freq: 1200, dur: 0.03, type: "sine", gain: 0.08, attack: 0.001, release: 0.025 },
    ],
  },
  // Two-note ascending — success / commit / save.
  success: {
    steps: [
      { freq: 660, dur: 0.08, type: "triangle", gain: 0.2, attack: 0.002, release: 0.06 },
      { freq: 988, dur: 0.12, type: "triangle", gain: 0.22, attack: 0.002, release: 0.1, delay: 0.07 },
    ],
  },
  // Dissonant низкий тон — ошибка / отмена.
  error: {
    steps: [
      { freq: 220, dur: 0.1, type: "square", gain: 0.18, attack: 0.005, release: 0.08 },
      { freq: 185, dur: 0.14, type: "square", gain: 0.18, attack: 0.005, release: 0.12, delay: 0.09 },
    ],
  },
  // Warning — mid pulse.
  warning: {
    steps: [
      { freq: 440, dur: 0.1, type: "triangle", gain: 0.2, attack: 0.003, release: 0.08 },
      { freq: 440, dur: 0.1, type: "triangle", gain: 0.2, attack: 0.003, release: 0.08, delay: 0.14 },
    ],
  },
  // Два тона — notification (нежная).
  notify: {
    steps: [
      { freq: 784, dur: 0.1, type: "sine", gain: 0.2, attack: 0.003, release: 0.08 },
      { freq: 1047, dur: 0.14, type: "sine", gain: 0.22, attack: 0.003, release: 0.12, delay: 0.1 },
    ],
  },
  // Lower tick — select / menu-item.
  select: {
    steps: [
      { freq: 520, dur: 0.05, type: "sine", gain: 0.16, attack: 0.001, release: 0.04 },
    ],
  },
  // Up-pitch — toggle on.
  toggleOn: {
    steps: [
      { freq: 587, dur: 0.06, type: "triangle", gain: 0.18, attack: 0.002, release: 0.05 },
      { freq: 784, dur: 0.07, type: "triangle", gain: 0.2, attack: 0.002, release: 0.06, delay: 0.05 },
    ],
  },
  // Down-pitch — toggle off.
  toggleOff: {
    steps: [
      { freq: 784, dur: 0.06, type: "triangle", gain: 0.18, attack: 0.002, release: 0.05 },
      { freq: 587, dur: 0.07, type: "triangle", gain: 0.2, attack: 0.002, release: 0.06, delay: 0.05 },
    ],
  },
  // Soft sweep up — модал/drawer open.
  open: {
    steps: [
      { freq: 440, dur: 0.14, type: "sine", gain: 0.18, attack: 0.02, release: 0.1 },
      { freq: 659, dur: 0.18, type: "sine", gain: 0.18, attack: 0.02, release: 0.14, delay: 0.08 },
    ],
  },
  // Soft sweep down — close.
  close: {
    steps: [
      { freq: 659, dur: 0.12, type: "sine", gain: 0.16, attack: 0.01, release: 0.1 },
      { freq: 440, dur: 0.14, type: "sine", gain: 0.16, attack: 0.01, release: 0.12, delay: 0.06 },
    ],
  },
  // Низкий thud — удаление / destructive confirm.
  delete: {
    steps: [
      { freq: 147, dur: 0.14, type: "sawtooth", gain: 0.18, attack: 0.003, release: 0.12 },
    ],
  },
};

// ── Audio engine ───────────────────────────────────────────────────

const STORAGE_KEY_MUTED = "clariva.sound.muted";
const STORAGE_KEY_VOLUME = "clariva.sound.volume";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted: boolean;
  private volume: number;
  private listeners = new Set<() => void>();

  constructor() {
    this.muted =
      typeof window !== "undefined" && window.localStorage?.getItem(STORAGE_KEY_MUTED) === "1";
    const raw =
      typeof window !== "undefined" ? window.localStorage?.getItem(STORAGE_KEY_VOLUME) : null;
    const v = raw ? Number(raw) : 0.7;
    this.volume = Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0.7;
  }

  private failed = false;

  private ensureCtx(): boolean {
    if (this.failed) return false;
    if (typeof window === "undefined") return false;
    if (!this.ctx) {
      try {
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) {
          this.failed = true;
          return false;
        }
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        this.master.connect(this.ctx.destination);
      } catch {
        // AudioContext creation может упасть в sandboxed iframe / restrictive
        // browser policy — "disable" движок, но UI не падает.
        this.failed = true;
        return false;
      }
    }
    try {
      if (this.ctx.state === "suspended") void this.ctx.resume();
    } catch {
      // ignore
    }
    return true;
  }

  private emit() {
    for (const l of this.listeners) l();
  }

  isMuted(): boolean {
    return this.muted;
  }

  getVolume(): number {
    return this.volume;
  }

  setMuted(v: boolean): void {
    this.muted = v;
    if (typeof window !== "undefined") window.localStorage?.setItem(STORAGE_KEY_MUTED, v ? "1" : "0");
    this.emit();
  }

  setVolume(v: number): void {
    const clamped = Math.max(0, Math.min(1, v));
    this.volume = clamped;
    if (this.master) this.master.gain.value = clamped;
    if (typeof window !== "undefined") window.localStorage?.setItem(STORAGE_KEY_VOLUME, String(clamped));
    this.emit();
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  play(preset: SoundPresetName | SoundPreset): void {
    if (this.muted) return;
    try {
      if (!this.ensureCtx() || !this.ctx || !this.master) return;
      const def: SoundPreset = typeof preset === "string" ? PRESETS[preset] : preset;
      if (!def) return;
      const base = this.ctx.currentTime;
      const presetGain = def.volume ?? 1;

      for (const step of def.steps) {
        const start = base + (step.delay ?? 0);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = step.type ?? "sine";
        osc.frequency.value = step.freq;

        const attack = step.attack ?? 0.002;
        const release = step.release ?? Math.min(step.dur * 0.5, 0.08);
        const peak = (step.gain ?? 0.25) * presetGain;
        g.gain.setValueAtTime(0, start);
        g.gain.linearRampToValueAtTime(peak, start + attack);
        g.gain.linearRampToValueAtTime(0, start + step.dur + release);

        osc.connect(g).connect(this.master);
        osc.start(start);
        osc.stop(start + step.dur + release + 0.02);
      }
    } catch {
      // Audio errors никогда не должны валить UI.
    }
  }
}

// Синглтон.
let engineInstance: SoundEngine | null = null;

export function getSoundEngine(): SoundEngine {
  if (!engineInstance) engineInstance = new SoundEngine();
  return engineInstance;
}

/** Быстрый play() без хука — удобно в event-handler'ах. */
export function playSound(preset: SoundPresetName): void {
  getSoundEngine().play(preset);
}
