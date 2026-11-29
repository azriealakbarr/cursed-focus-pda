import { useEffect, useRef, useState } from 'react'
import type { AppState } from '../core/types.ts'

export const PAYOFF_MS = 1200

function exorcisedIds(state: AppState): Set<string> {
  return new Set(state.tasks.filter((t) => t.status === 'EXORCISED').map((t) => t.id))
}

/** Observes tasks turning EXORCISED. `run` changes on each new payoff; `active` lasts PAYOFF_MS. */
export function usePayoff(state: AppState): { active: boolean; run: number } {
  const [payoff, setPayoff] = useState({ active: false, run: 0 })
  const seen = useRef(exorcisedIds(state))
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    const now = exorcisedIds(state)
    const fresh = [...now].some((id) => !seen.current.has(id))
    seen.current = now
    if (!fresh) return
    clearTimeout(timer.current)
    setPayoff((p) => ({ active: true, run: p.run + 1 }))
    timer.current = setTimeout(() => setPayoff((p) => ({ ...p, active: false })), PAYOFF_MS)
  }, [state])

  useEffect(() => () => clearTimeout(timer.current), [])
  return payoff
}
