export type BeepKind = 'press' | 'complete' | 'ghost' | 'boot'

interface Note {
  freq: number
  start: number
  dur: number
  type: OscillatorType
}

const NOTES: Record<BeepKind, Note[]> = {
  press: [{ freq: 880, start: 0, dur: 0.05, type: 'square' }],
  complete: [
    { freq: 523, start: 0, dur: 0.1, type: 'square' },
    { freq: 659, start: 0.1, dur: 0.1, type: 'square' },
    { freq: 784, start: 0.2, dur: 0.2, type: 'square' },
  ],
  boot: [
    { freq: 440, start: 0, dur: 0.08, type: 'square' },
    { freq: 660, start: 0.1, dur: 0.12, type: 'square' },
  ],
  ghost: [
    { freq: 330, start: 0, dur: 0.15, type: 'triangle' },
    { freq: 220, start: 0.15, dur: 0.25, type: 'triangle' },
  ],
}

let ctx: AudioContext | null = null

/** Creates the AudioContext. Call only from a user-gesture handler. */
export function unlockAudio(): void {
  if (ctx === null) {
    const Ctor: typeof AudioContext | undefined =
      typeof AudioContext === 'undefined' ? undefined : AudioContext
    if (Ctor === undefined) return
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') void ctx.resume()
}

/** Plays a beep. No-op until a user gesture has created the context. */
export function playBeep(kind: BeepKind): void {
  if (ctx === null) return
  const t0 = ctx.currentTime
  for (const n of NOTES[kind]) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = n.type
    osc.frequency.value = n.freq
    const s = t0 + n.start
    gain.gain.setValueAtTime(0.0001, s)
    gain.gain.exponentialRampToValueAtTime(0.08, s + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, s + n.dur)
    osc.connect(gain).connect(ctx.destination)
    osc.start(s)
    osc.stop(s + n.dur + 0.02)
  }
}
