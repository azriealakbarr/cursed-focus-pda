import { describe, expect, it } from 'vitest'
import type { AppState, GameEvent, GameEventType } from './types.ts'
import { FAST_FORWARD_MS, HOUR_MS, SPRINT_MS } from './types.ts'

describe('types', () => {
  it('accepts a well-formed AppState with and without a session', () => {
    const idle: AppState = { tasks: [], session: null, hauntLevel: 0, streak: 0, clockOffsetMs: 0 }
    const busy: AppState = {
      ...idle,
      tasks: [{ id: 'a', title: 'A', dueAt: 1, status: 'PENDING' }],
      session: { taskId: 'a', startedAt: 1, durationMs: SPRINT_MS, distracted: false },
    }
    expect(idle.session).toBeNull()
    expect(busy.session?.taskId).toBe('a')
  })

  it('lists exactly the nine event types', () => {
    const all: Record<GameEventType, true> = {
      ADD_TASK: true,
      FAST_FORWARD: true,
      START_EXORCISM: true,
      TAB_BLUR: true,
      TAB_FOCUS: true,
      COMPLETE_EXORCISM: true,
      DEMO_INSTANT_EXORCISM: true,
      TICK: true,
      RESET: true,
    }
    expect(Object.keys(all)).toHaveLength(9)
    const e: GameEvent = { type: 'TICK' }
    expect(e.type in all).toBe(true)
  })

  it('has the documented constants', () => {
    expect(FAST_FORWARD_MS).toBe(24 * HOUR_MS)
    expect(SPRINT_MS).toBe(15 * 60 * 1000)
  })
})
