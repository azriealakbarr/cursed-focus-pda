import type { AppState, HauntTier } from './types.ts'

export function getEffectiveNow(state: AppState, now: number): number {
  return now + state.clockOffsetMs
}

/** Remaining sprint time, or null when no session is active. Never stored, never decremented. */
export function getRemainingMs(state: AppState, now: number): number | null {
  const s = state.session
  if (s === null) return null
  const elapsed = getEffectiveNow(state, now) - s.startedAt
  return Math.max(0, Math.min(s.durationMs, s.durationMs - elapsed))
}

export function getGhostCount(state: AppState): number {
  return state.tasks.filter((t) => t.status === 'GHOST').length
}

export function getHauntTier(state: AppState): HauntTier {
  const tierFromGhosts = Math.min(3, getGhostCount(state))
  const level = state.hauntLevel
  const tierFromLevel = level < 25 ? 0 : level < 50 ? 1 : level < 75 ? 2 : 3
  return Math.max(tierFromGhosts, tierFromLevel) as HauntTier
}
