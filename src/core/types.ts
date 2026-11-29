export type TaskStatus = 'PENDING' | 'GHOST' | 'EXORCISED'

export interface Task {
  id: string
  title: string
  /** Effective-time coordinates (epoch ms + clockOffsetMs). */
  dueAt: number
  status: TaskStatus
}

export interface Session {
  taskId: string
  /** Effective-time coordinates. */
  startedAt: number
  durationMs: number
  distracted: boolean
}

export interface AppState {
  tasks: Task[]
  session: Session | null
  /** Integer, always clamped to 0..100. */
  hauntLevel: number
  streak: number
  clockOffsetMs: number
}

export type GameEvent =
  | { type: 'ADD_TASK'; id: string; title: string; dueInMs: number }
  | { type: 'FAST_FORWARD' }
  | { type: 'START_EXORCISM'; taskId: string }
  | { type: 'TAB_BLUR' }
  | { type: 'TAB_FOCUS' }
  | { type: 'COMPLETE_EXORCISM' }
  | { type: 'DEMO_INSTANT_EXORCISM' }
  | { type: 'TICK' }
  | { type: 'RESET' }

export type GameEventType = GameEvent['type']

export type HauntTier = 0 | 1 | 2 | 3

export const MINUTE_MS = 60_000
export const HOUR_MS = 60 * MINUTE_MS
export const FAST_FORWARD_MS = 24 * HOUR_MS
export const SPRINT_MS = 15 * MINUTE_MS
export const BLUR_PENALTY = 10
export const EXORCISM_RELIEF = 25
export const MAX_HAUNT = 100
