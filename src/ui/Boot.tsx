import { useEffect, useRef, useState } from 'react'
import { playBeep, unlockAudio } from '../effects/audio.ts'

const STEPS = 12
const TICK_MS = 250 // 12 steps x 250ms = 3s

interface Props {
  ghostCount: number
  onDone: () => void
}

export function Boot({ ghostCount, onDone }: Props) {
  const [step, setStep] = useState(0)
  const beeped = useRef(false)

  useEffect(() => {
    if (beeped.current) return
    beeped.current = true
    unlockAudio()
    playBeep('boot')
  }, [])

  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS)), TICK_MS)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (step >= STEPS) onDone()
  }, [step, onDone])

  useEffect(() => {
    const skip = () => onDone()
    window.addEventListener('pointerdown', skip)
    window.addEventListener('keydown', skip)
    return () => {
      window.removeEventListener('pointerdown', skip)
      window.removeEventListener('keydown', skip)
    }
  }, [onDone])

  return (
    <div className="boot" aria-label="Booting. Press any key or click to skip.">
      <p>BOOTING DESK...</p>
      <p>{step >= 4 ? `${ghostCount} ${ghostCount === 1 ? 'GHOST' : 'GHOSTS'} DETECTED` : '\u00a0'}</p>
      <p>{step >= 8 ? 'SALTING THE DOORWAY...' : '\u00a0'}</p>
      <div
        className="boot__bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={STEPS}
        aria-valuenow={step}
      >
        {Array.from({ length: STEPS }, (_, i) => (
          <span key={i} className={i < step ? 'boot__cell boot__cell--on' : 'boot__cell'} />
        ))}
      </div>
      <p className="boot__hint">PRESS ANY KEY TO SKIP</p>
    </div>
  )
}
