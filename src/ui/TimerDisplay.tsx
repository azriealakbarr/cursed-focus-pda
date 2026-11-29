import { formatTimer } from './format.ts'

interface Props {
  remainingMs: number | null
}

export function TimerDisplay({ remainingMs }: Props) {
  return <div className="timer" aria-label="timer">{remainingMs === null ? '--:--' : formatTimer(remainingMs)}</div>
}
