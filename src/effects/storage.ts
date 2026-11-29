import { createInitialState } from '../core/initial.ts'
import type { AppState, Task, Session } from '../core/types.ts'

export const STORAGE_KEY = 'cursed-focus-pda:state:v1'

function isTask(v: unknown): v is Task {
  if (typeof v !== 'object' || v === null) return false
  const t = v as Record<string, unknown>
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.dueAt === 'number' &&
    Number.isFinite(t.dueAt) &&
    (t.status === 'PENDING' || t.status === 'GHOST' || t.status === 'EXORCISED')
  )
}

function isSession(v: unknown): v is Session {
  if (typeof v !== 'object' || v === null) return false
  const s = v as Record<string, unknown>
  return (
    typeof s.taskId === 'string' &&
    typeof s.startedAt === 'number' &&
    Number.isFinite(s.startedAt) &&
    typeof s.durationMs === 'number' &&
    Number.isFinite(s.durationMs) &&
    typeof s.distracted === 'boolean'
  )
}

function isAppState(v: unknown): v is AppState {
  if (typeof v !== 'object' || v === null) return false
  const s = v as Record<string, unknown>
  return (
    Array.isArray(s.tasks) &&
    s.tasks.every(isTask) &&
    (s.session === null || isSession(s.session)) &&
    typeof s.hauntLevel === 'number' &&
    Number.isInteger(s.hauntLevel) &&
    s.hauntLevel >= 0 &&
    s.hauntLevel <= 100 &&
    typeof s.streak === 'number' &&
    Number.isFinite(s.streak) &&
    typeof s.clockOffsetMs === 'number' &&
    Number.isFinite(s.clockOffsetMs)
  )
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage may be unavailable or full. Persistence is best effort.
  }
}

/** Returns the saved state, or seed data when nothing valid is stored. */
export function loadState(now: number): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw)
      if (isAppState(parsed)) return parsed
    }
  } catch {
    // Fall through to seed data.
  }
  return createInitialState(now)
}
