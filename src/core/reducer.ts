import { createInitialState } from './initial.ts'
import { getEffectiveNow, getRemainingMs } from './selectors.ts'
import type { AppState, GameEvent, Task } from './types.ts'
import {
  BLUR_PENALTY,
  EXORCISM_RELIEF,
  FAST_FORWARD_MS,
  MAX_HAUNT,
  SPRINT_MS,
} from './types.ts'

function clampHaunt(n: number): number {
  if (!Number.isFinite(n)) return 0
  return Math.min(MAX_HAUNT, Math.max(0, Math.round(n)))
}

/** PENDING tasks past due become GHOST. Returns the same object when nothing changes. */
function normalize(state: AppState, now: number): AppState {
  const effectiveNow = getEffectiveNow(state, now)
  if (!state.tasks.some((t) => t.status === 'PENDING' && t.dueAt < effectiveNow)) {
    return state
  }
  return {
    ...state,
    tasks: state.tasks.map((t) =>
      t.status === 'PENDING' && t.dueAt < effectiveNow ? { ...t, status: 'GHOST' as const } : t,
    ),
  }
}

function exorcise(state: AppState, taskId: string): AppState {
  return {
    ...state,
    tasks: state.tasks.map((t): Task => (t.id === taskId ? { ...t, status: 'EXORCISED' } : t)),
    hauntLevel: clampHaunt(state.hauntLevel - EXORCISM_RELIEF),
    session: null,
  }
}

function apply(state: AppState, event: GameEvent, now: number): AppState {
  const effectiveNow = getEffectiveNow(state, now)
  // Callers may pass malformed events at runtime; the default branch handles them.
  switch (event.type) {
    case 'ADD_TASK': {
      const { id, title, dueInMs } = event
      if (typeof id !== 'string' || id === '') return state
      if (typeof title !== 'string' || title.trim() === '') return state
      if (typeof dueInMs !== 'number' || !Number.isFinite(dueInMs)) return state
      if (state.tasks.some((t) => t.id === id)) return state
      const task: Task = { id, title: title.trim(), dueAt: effectiveNow + dueInMs, status: 'PENDING' }
      return { ...state, tasks: [...state.tasks, task] }
    }
    case 'FAST_FORWARD':
      return { ...state, clockOffsetMs: state.clockOffsetMs + FAST_FORWARD_MS }
    case 'START_EXORCISM': {
      if (state.session !== null) return state
      const task = state.tasks.find((t) => t.id === event.taskId)
      if (task === undefined || task.status === 'EXORCISED') return state
      return {
        ...state,
        session: {
          taskId: task.id,
          startedAt: effectiveNow,
          durationMs: SPRINT_MS,
          distracted: false,
        },
      }
    }
    case 'TAB_BLUR': {
      if (state.session === null) return state
      return {
        ...state,
        session: { ...state.session, distracted: true },
        hauntLevel: clampHaunt(state.hauntLevel + BLUR_PENALTY),
        streak: 0,
      }
    }
    case 'COMPLETE_EXORCISM': {
      const session = state.session
      if (session === null || getRemainingMs(state, now) !== 0) return state
      const next = exorcise(state, session.taskId)
      return session.distracted ? next : { ...next, streak: state.streak + 1 }
    }
    case 'DEMO_INSTANT_EXORCISM': {
      if (state.session !== null) return exorcise(state, state.session.taskId)
      let target: Task | undefined
      for (const t of state.tasks) {
        if (t.status === 'GHOST' && (target === undefined || t.dueAt < target.dueAt)) target = t
      }
      return target === undefined ? state : exorcise(state, target.id)
    }
    case 'RESET':
      return createInitialState(now)
    case 'TAB_FOCUS':
    case 'TICK':
    default:
      return state
  }
}

export function reduce(state: AppState, event: GameEvent, now: number): AppState {
  const start = normalize(state, now)
  const isObject = (v: unknown): boolean => typeof v === 'object' && v !== null
  const applied = isObject(event) ? apply(start, event, now) : start
  return normalize(applied, now)
}
