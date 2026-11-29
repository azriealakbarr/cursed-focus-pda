import { describe, expect, it } from 'vitest'
import { createInitialState } from './initial.ts'
import { reduce } from './reducer.ts'
import type { AppState, GameEvent } from './types.ts'
import { FAST_FORWARD_MS, HOUR_MS, SPRINT_MS } from './types.ts'

const NOW = 1_700_000_000_000
const init = (): AppState => createInitialState(NOW)
const status = (s: AppState, id: string) => s.tasks.find((t) => t.id === id)?.status

/** Start a sprint on seed-2 and return the state. */
const sprinting = (now = NOW): AppState => reduce(init(), { type: 'START_EXORCISM', taskId: 'seed-2' }, now)

describe('ADD_TASK', () => {
  it('adds a PENDING task with dueAt = effectiveNow + dueInMs', () => {
    const s = reduce(init(), { type: 'ADD_TASK', id: 'n', title: 'X', dueInMs: HOUR_MS }, NOW)
    expect(s.tasks).toHaveLength(4)
    expect(s.tasks[3]).toEqual({ id: 'n', title: 'X', dueAt: NOW + HOUR_MS, status: 'PENDING' })
  })
  it('uses effective time when the clock is offset', () => {
    let s = reduce(init(), { type: 'FAST_FORWARD' }, NOW)
    s = reduce(s, { type: 'ADD_TASK', id: 'n', title: 'X', dueInMs: HOUR_MS }, NOW)
    expect(s.tasks[3].dueAt).toBe(NOW + FAST_FORWARD_MS + HOUR_MS)
    expect(s.tasks[3].status).toBe('PENDING')
  })
  it('a negative dueInMs becomes a GHOST immediately (end normalization)', () => {
    const s = reduce(init(), { type: 'ADD_TASK', id: 'n', title: 'X', dueInMs: -1 }, NOW)
    expect(status(s, 'n')).toBe('GHOST')
  })
  it('dueInMs = 0 stays PENDING (dueAt < effectiveNow is strict)', () => {
    const s = reduce(init(), { type: 'ADD_TASK', id: 'n', title: 'X', dueInMs: 0 }, NOW)
    expect(status(s, 'n')).toBe('PENDING')
  })
  it.each([
    ['empty title', { id: 'n', title: '  ', dueInMs: 1 }],
    ['NaN due', { id: 'n', title: 'X', dueInMs: NaN }],
    ['Infinity due', { id: 'n', title: 'X', dueInMs: Infinity }],
    ['duplicate id', { id: 'seed-1', title: 'X', dueInMs: 1 }],
    ['empty id', { id: '', title: 'X', dueInMs: 1 }],
  ])('ignores invalid payload: %s', (_name, payload) => {
    const s = reduce(init(), { type: 'ADD_TASK', ...payload }, NOW)
    expect(s).toEqual(init())
  })
})

describe('FAST_FORWARD', () => {
  it('adds 24h to clockOffsetMs and ghosts overdue pending tasks', () => {
    const s = reduce(init(), { type: 'FAST_FORWARD' }, NOW)
    expect(s.clockOffsetMs).toBe(FAST_FORWARD_MS)
    expect(status(s, 'seed-3')).toBe('GHOST')
  })
  it('stacks', () => {
    let s = init()
    s = reduce(s, { type: 'FAST_FORWARD' }, NOW)
    s = reduce(s, { type: 'FAST_FORWARD' }, NOW)
    expect(s.clockOffsetMs).toBe(2 * FAST_FORWARD_MS)
  })
})

describe('START_EXORCISM', () => {
  it('starts a 15 minute undistracted session at effective time', () => {
    let s = reduce(init(), { type: 'FAST_FORWARD' }, NOW)
    s = reduce(s, { type: 'START_EXORCISM', taskId: 'seed-1' }, NOW)
    expect(s.session).toEqual({
      taskId: 'seed-1',
      startedAt: NOW + FAST_FORWARD_MS,
      durationMs: SPRINT_MS,
      distracted: false,
    })
  })
  it('works on a PENDING task', () => {
    const s = reduce(init(), { type: 'START_EXORCISM', taskId: 'seed-3' }, NOW)
    expect(s.session?.taskId).toBe('seed-3')
  })
  it('is a no-op when a session is already active', () => {
    const s = reduce(sprinting(), { type: 'START_EXORCISM', taskId: 'seed-1' }, NOW)
    expect(s.session?.taskId).toBe('seed-2')
  })
  it('is a no-op for unknown or EXORCISED tasks', () => {
    expect(reduce(init(), { type: 'START_EXORCISM', taskId: 'nope' }, NOW).session).toBeNull()
    const done = reduce(init(), { type: 'DEMO_INSTANT_EXORCISM' }, NOW)
    expect(reduce(done, { type: 'START_EXORCISM', taskId: 'seed-1' }, NOW).session).toBeNull()
  })
})

describe('TAB_BLUR / TAB_FOCUS', () => {
  it('blur during a session: +10 haunt, distracted, streak 0, session kept', () => {
    let s: AppState = { ...sprinting(), streak: 4 }
    s = reduce(s, { type: 'TAB_BLUR' }, NOW)
    expect(s.hauntLevel).toBe(10)
    expect(s.streak).toBe(0)
    expect(s.session?.distracted).toBe(true)
  })
  it('stacks per blur and clamps at 100', () => {
    let s = sprinting()
    for (let i = 0; i < 15; i++) s = reduce(s, { type: 'TAB_BLUR' }, NOW)
    expect(s.hauntLevel).toBe(100)
  })
  it('blur without a session is a no-op', () => {
    const s = reduce({ ...init(), streak: 3 }, { type: 'TAB_BLUR' }, NOW)
    expect(s.hauntLevel).toBe(0)
    expect(s.streak).toBe(3)
  })
  it('focus has no effect', () => {
    const before = reduce(sprinting(), { type: 'TAB_BLUR' }, NOW)
    expect(reduce(before, { type: 'TAB_FOCUS' }, NOW)).toEqual(before)
  })
})

describe('COMPLETE_EXORCISM', () => {
  it('is a no-op without a session', () => {
    expect(reduce(init(), { type: 'COMPLETE_EXORCISM' }, NOW)).toEqual(init())
  })
  it('is a no-op while time remains', () => {
    const s = sprinting()
    expect(reduce(s, { type: 'COMPLETE_EXORCISM' }, NOW + SPRINT_MS - 1)).toEqual(s)
  })
  it('succeeds at remaining = 0: exorcised, -25, session null, streak +1', () => {
    let s: AppState = { ...sprinting(), hauntLevel: 40 }
    s = reduce(s, { type: 'COMPLETE_EXORCISM' }, NOW + SPRINT_MS)
    expect(status(s, 'seed-2')).toBe('EXORCISED')
    expect(s.hauntLevel).toBe(15)
    expect(s.session).toBeNull()
    expect(s.streak).toBe(1)
  })
  it('succeeds after fast-forward moves the clock past the sprint', () => {
    let s = sprinting()
    s = reduce(s, { type: 'FAST_FORWARD' }, NOW)
    s = reduce(s, { type: 'COMPLETE_EXORCISM' }, NOW)
    expect(status(s, 'seed-2')).toBe('EXORCISED')
  })
  it('keeps streak when the sprint was distracted, and clamps haunt at 0', () => {
    let s: AppState = { ...sprinting(), streak: 2 }
    s = reduce(s, { type: 'TAB_BLUR' }, NOW) // streak 0, haunt 10
    s = { ...s, streak: 2 }
    s = reduce(s, { type: 'COMPLETE_EXORCISM' }, NOW + SPRINT_MS)
    expect(s.streak).toBe(2)
    expect(s.hauntLevel).toBe(0)
  })
  it('clean sprints accumulate streak', () => {
    let s = init()
    let t = NOW
    for (const id of ['seed-1', 'seed-2']) {
      s = reduce(s, { type: 'START_EXORCISM', taskId: id }, t)
      t += SPRINT_MS
      s = reduce(s, { type: 'COMPLETE_EXORCISM' }, t)
    }
    expect(s.streak).toBe(2)
  })
})

describe('DEMO_INSTANT_EXORCISM', () => {
  it('completes the active session task regardless of time, streak unchanged', () => {
    let s: AppState = { ...sprinting(), hauntLevel: 60, streak: 3 }
    s = reduce(s, { type: 'DEMO_INSTANT_EXORCISM' }, NOW)
    expect(status(s, 'seed-2')).toBe('EXORCISED')
    expect(s.hauntLevel).toBe(35)
    expect(s.session).toBeNull()
    expect(s.streak).toBe(3)
  })
  it('without a session exorcises the most overdue ghost', () => {
    const s = reduce(init(), { type: 'DEMO_INSTANT_EXORCISM' }, NOW)
    expect(status(s, 'seed-1')).toBe('EXORCISED')
    expect(status(s, 'seed-2')).toBe('GHOST')
  })
  it('does not touch a PENDING task when no ghost exists', () => {
    let s = init()
    s = reduce(s, { type: 'DEMO_INSTANT_EXORCISM' }, NOW)
    s = reduce(s, { type: 'DEMO_INSTANT_EXORCISM' }, NOW)
    const after = reduce(s, { type: 'DEMO_INSTANT_EXORCISM' }, NOW)
    expect(after).toEqual(s)
    expect(status(after, 'seed-3')).toBe('PENDING')
  })
  it('clamps haunt at 0', () => {
    expect(reduce(init(), { type: 'DEMO_INSTANT_EXORCISM' }, NOW).hauntLevel).toBe(0)
  })
})

describe('TICK and RESET', () => {
  it('TICK only normalizes: real time passing turns pending into ghost', () => {
    const s = reduce(init(), { type: 'TICK' }, NOW + 7 * HOUR_MS)
    expect(status(s, 'seed-3')).toBe('GHOST')
  })
  it('RESET returns createInitialState(now) and zeroes the offset', () => {
    let s = reduce(init(), { type: 'FAST_FORWARD' }, NOW)
    s = reduce(s, { type: 'TAB_BLUR' }, NOW)
    const later = NOW + 12345
    expect(reduce(s, { type: 'RESET' }, later)).toEqual(createInitialState(later))
  })
})

describe('normalization', () => {
  it('runs at the start: stale state is normalized even on a no-op event', () => {
    const stale = init() // seed-3 is PENDING but real time has moved on
    const s = reduce(stale, { type: 'TAB_FOCUS' }, NOW + 10 * HOUR_MS)
    expect(status(s, 'seed-3')).toBe('GHOST')
  })
  it('invalid events return the normalized state, not the raw input', () => {
    const s = reduce(init(), { type: 'START_EXORCISM', taskId: 'nope' }, NOW + 10 * HOUR_MS)
    expect(status(s, 'seed-3')).toBe('GHOST')
  })
  it('never touches EXORCISED tasks', () => {
    const done = reduce(init(), { type: 'DEMO_INSTANT_EXORCISM' }, NOW)
    const s = reduce(done, { type: 'FAST_FORWARD' }, NOW + 100 * HOUR_MS)
    expect(status(s, 'seed-1')).toBe('EXORCISED')
  })
})

describe('robustness', () => {
  it('does not throw on malformed events', () => {
    const bad = [null, undefined, 5, 'x', {}, { type: 'NOPE' }, { type: 'ADD_TASK' }, { type: 'START_EXORCISM' }]
    for (const e of bad) {
      expect(() => reduce(init(), e as unknown as GameEvent, NOW)).not.toThrow()
    }
    expect(reduce(init(), { type: 'NOPE' } as unknown as GameEvent, NOW)).toEqual(init())
  })
  it('does not mutate the input state', () => {
    const s = sprinting()
    const snapshot = structuredClone(s)
    const events: GameEvent[] = [
      { type: 'TAB_BLUR' },
      { type: 'FAST_FORWARD' },
      { type: 'ADD_TASK', id: 'z', title: 'Z', dueInMs: -5 },
      { type: 'COMPLETE_EXORCISM' },
      { type: 'DEMO_INSTANT_EXORCISM' },
      { type: 'RESET' },
    ]
    for (const e of events) reduce(s, e, NOW + SPRINT_MS)
    expect(s).toEqual(snapshot)
  })
})
