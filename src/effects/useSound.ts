import { useEffect, useRef } from 'react'
import { getGhostCount } from '../core/selectors.ts'
import type { AppState } from '../core/types.ts'
import { playBeep, unlockAudio } from './audio.ts'

function exorcisedCount(state: AppState): number {
  return state.tasks.filter((t) => t.status === 'EXORCISED').length
}

/** Beeps on button presses and on ghost / exorcism state changes. */
export function useSound(state: AppState): void {
  // Button press beeps. The AudioContext is created on the first gesture.
  useEffect(() => {
    const onGesture = () => unlockAudio()
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('button')) playBeep('press')
    }
    window.addEventListener('pointerdown', onGesture)
    window.addEventListener('keydown', onGesture)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
      document.removeEventListener('click', onClick)
    }
  }, [])

  const prev = useRef({ ghosts: getGhostCount(state), done: exorcisedCount(state) })
  useEffect(() => {
    const ghosts = getGhostCount(state)
    const done = exorcisedCount(state)
    if (done > prev.current.done) playBeep('complete')
    else if (ghosts > prev.current.ghosts) playBeep('ghost')
    prev.current = { ghosts, done }
  }, [state])
}
