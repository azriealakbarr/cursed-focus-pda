import type { GameEvent } from '../core/types.ts'

interface Props {
  sessionActive: boolean
  dispatch: (event: GameEvent) => void
}

export function DemoPanel({ sessionActive, dispatch }: Props) {
  return (
    <section className="demo" aria-labelledby="demo-mode-label">
      <h2 id="demo-mode-label">DEMO MODE</h2>
      <button type="button" onClick={() => dispatch({ type: 'FAST_FORWARD' })}>
        Fast-Forward +24h
      </button>
      <button
        type="button"
        disabled={!sessionActive}
        aria-describedby={sessionActive ? undefined : 'demo-blur-hint'}
        onClick={() => dispatch({ type: 'TAB_BLUR' })}
      >
        Simulate Tab Switch
      </button>
      {!sessionActive && <span id="demo-blur-hint">Start an exorcism first.</span>}
      <button type="button" onClick={() => dispatch({ type: 'DEMO_INSTANT_EXORCISM' })}>
        Instant Exorcism
      </button>
      <button type="button" onClick={() => dispatch({ type: 'RESET' })}>
        Reset
      </button>
    </section>
  )
}
