import { HOUR_MS, MINUTE_MS } from '../core/types.ts'

function span(ms: number): string {
  if (ms >= HOUR_MS) return `${Math.floor(ms / HOUR_MS)}H`
  return `${Math.max(1, Math.floor(ms / MINUTE_MS))}M`
}

/** Relative label from dueAt - effectiveNow. Never shows absolute times. */
export function dueLabel(dueAt: number, effectiveNow: number): string {
  const diff = dueAt - effectiveNow
  return diff >= 0 ? `DUE IN ${span(diff)}` : `${span(-diff)} OVERDUE`
}

export function formatTimer(ms: number): string {
  const total = Math.ceil(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
