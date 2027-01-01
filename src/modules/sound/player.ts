import { CUES, PEAK_GAIN, type Cue } from "./cues";

type Deps = {
  /** Chamada só no primeiro som não mudo. Pode lançar ou devolver null. */
  createContext: () => AudioContext | null;
  muted?: boolean;
};

export type Player = {
  play: (cue: Cue) => void;
  setMuted: (muted: boolean) => void;
};

const ATTACK = 0.004;
const RELEASE = 0.015;

function schedule(context: AudioContext, cue: Cue): void {
  for (const note of CUES[cue]) {
    const start = context.currentTime + note.start;
    const end = start + note.duration;
    const peak = PEAK_GAIN * (note.level ?? 1);
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(note.frequency, start);
    // Sobe e desce em rampa: ligar ou cortar de uma vez estala.
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + ATTACK);
    gain.gain.setValueAtTime(peak, end - RELEASE);
    gain.gain.linearRampToValueAtTime(0, end);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(end);
  }
}

/** Nunca lança erro: sem Web Audio, fica em silêncio. */
export function createPlayer({
  createContext,
  muted: initial = false,
}: Deps): Player {
  let muted = initial;
  // undefined: ainda não tentou criar. null: não há áudio, não tenta de novo.
  let context: AudioContext | null | undefined;
  // Só o último som espera o contexto acordar, para não saírem todos juntos.
  let waiting: Cue | null = null;

  async function resumeAndPlay(suspended: AudioContext): Promise<void> {
    try {
      await suspended.resume();
      const cue = waiting;
      waiting = null;
      if (cue && !muted) schedule(suspended, cue);
    } catch {
      waiting = null;
    }
  }

  return {
    play(cue) {
      if (muted) return;
      try {
        if (context === undefined) {
          context = null;
          context = createContext();
        }
        if (!context) return;
        if (context.state === "running") {
          schedule(context, cue);
        } else {
          waiting = cue;
          void resumeAndPlay(context);
        }
      } catch {
        // Som é enfeite: uma falha aqui não pode atrapalhar o uso.
      }
    },
    setMuted(next) {
      muted = next;
      if (next) waiting = null;
    },
  };
}
