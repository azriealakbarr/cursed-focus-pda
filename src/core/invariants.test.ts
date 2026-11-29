import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { createInitialState } from './initial.ts'
import { reduce } from './reducer.ts'
import { getEffectiveNow, getHauntTier, getRemainingMs } from './selectors.ts'
import type { AppState, GameEvent } from './types.ts'

const START = 1_700_000_000_000
const DAY = 86_400_000
const ids = ['seed-1', 'seed-2', 'seed-3', 'a', 'b', 'c', 'missing']

const validEvent: fc.Arbitrary<GameEvent> = fc.oneof(
  fc.record({
    type: fc.constant('ADD_TASK' as const),
    id: fc.constantFrom(...ids),
    title: fc.constantFrom('X', 'Y', ' '),
    dueInMs: fc.integer({ min: -3 * DAY, max: 3 * DAY }),
  }),
  fc.constant<GameEvent>({ type: 'FAST_FORWARD' }),
  fc.record({ type: fc.constant('START_EXORCISM' as const), taskId: fc.constantFrom(...ids) }),
  fc.constant<GameEvent>({ type: 'TAB_BLUR' }),
  fc.constant<GameEvent>({ type: 'TAB_FOCUS' }),
  fc.constant<GameEvent>({ type: 'COMPLETE_EXORCISM' }),
  fc.constant<GameEvent>({ type: 'DEMO_INSTANT_EXORCISM' }),
  fc.constant<GameEvent>({ type: 'TICK' }),
  fc.constant<GameEvent>({ type: 'RESET' }),
)

const invalidEvent: fc.Arbitrary<GameEvent> = fc
  .oneof(
    fc.constant(null),
    fc.constant(undefined),
    fc.constant({}),
    fc.constant({ type: 'UNKNOWN' }),
    fc.constant({ type: 'ADD_TASK', id: 'q', title: 'Q', dueInMs: NaN }),
    fc.constant({ type: 'ADD_TASK', id: 7, title: null, dueInMs: 'soon' }),
    fc.constant({ type: 'START_EXORCISM', taskId: 42 }),
  )
  .map((e) => e as unknown as GameEvent)

const step = fc.record({
  event: fc.oneof({ weight: 9, arbitrary: validEvent }, { weight: 1, arbitrary: invalidEvent }),
  // Real clock advances by 0 .. 3 days per step (may jump forward by days).
  dt: fc.oneof(fc.integer({ min: 0, max: 20 * 60_000 }), fc.integer({ min: 0, max: 3 * DAY })),
})
const sequence = fc.array(step, { minLength: 10, maxLength: 50 })

const tierOf = (s: AppState): number => {
  const ghosts = s.tasks.filter((t) => t.status === 'GHOST').length
  const g = Math.min(3, ghosts)
  const l = s.hauntLevel < 25 ? 0 : s.hauntLevel < 50 ? 1 : s.hauntLevel < 75 ? 2 : 3
  return Math.max(g, l)
}

describe('core invariants (random sequences of 10-50 events)', () => {
  it('holds invariants 1-5, 7, 8, 9 after every event', () => {
    fc.assert(
      fc.property(sequence, (steps) => {
        let state = createInitialState(START)
        let now = START
        const exorcised = new Set<string>()

        for (const { event, dt } of steps) {
          now += dt
          const prev = state
          // 7: never throws
          state = reduce(prev, event, now)

          const isReset = event !== null && event !== undefined && event.type === 'RESET'
          if (isReset) exorcised.clear()

          // 1: integer in 0..100
          expect(Number.isInteger(state.hauntLevel)).toBe(true)
          expect(state.hauntLevel).toBeGreaterThanOrEqual(0)
          expect(state.hauntLevel).toBeLessThanOrEqual(100)

          // 2: tier in 0..3 and matches formula
          const tier = getHauntTier(state)
          expect(tier).toBeGreaterThanOrEqual(0)
          expect(tier).toBeLessThanOrEqual(3)
          expect(tier).toBe(tierOf(state))
          const ghosts = state.tasks.filter((t) => t.status === 'GHOST').length
          if (ghosts === 0 && state.hauntLevel < 25) expect(tier).toBe(0)

          // 3: remaining time within 0..durationMs, even for a far-future now
          for (const probe of [now, now + 5 * DAY]) {
            const rem = getRemainingMs(state, probe)
            if (state.session === null) {
              expect(rem).toBeNull()
            } else {
              expect(rem).toBeGreaterThanOrEqual(0)
              expect(rem).toBeLessThanOrEqual(state.session.durationMs)
            }
          }

          // 4: EXORCISED never returns
          for (const id of exorcised) {
            expect(state.tasks.find((t) => t.id === id)?.status).toBe('EXORCISED')
          }
          for (const t of state.tasks) if (t.status === 'EXORCISED') exorcised.add(t.id)

          // 5: at most one session, and it points to a live task
          if (state.session !== null) {
            const target = state.tasks.find((t) => t.id === state.session?.taskId)
            expect(target).toBeDefined()
            expect(target?.status).not.toBe('EXORCISED')
          }

          // 8: no overdue PENDING task
          const eff = getEffectiveNow(state, now)
          for (const t of state.tasks) {
            expect(t.status === 'PENDING' && t.dueAt < eff).toBe(false)
          }

          // 9: haunt only decreases through the three allowed events
          if (state.hauntLevel < prev.hauntLevel) {
            const type = event?.type
            expect(['COMPLETE_EXORCISM', 'DEMO_INSTANT_EXORCISM', 'RESET']).toContain(type)
          }
        }
      }),
      { numRuns: 300 },
    )
  })

  it('invariant 6: RESET deep-equals createInitialState(now) for any state and now', () => {
    fc.assert(
      fc.property(sequence, fc.integer({ min: 0, max: 4_000_000_000_000 }), (steps, finalNow) => {
        let state = createInitialState(START)
        let now = START
        for (const { event, dt } of steps) {
          now += dt
          state = reduce(state, event, now)
        }
        expect(reduce(state, { type: 'RESET' }, finalNow)).toEqual(createInitialState(finalNow))
      }),
      { numRuns: 200 },
    )
  })

  it('invariant 8: invalid and no-op events still return a normalized state', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 10 * DAY }), invalidEvent, (dt, event) => {
        const s = reduce(createInitialState(START), event, START + dt)
        const eff = getEffectiveNow(s, START + dt)
        expect(s.tasks.some((t) => t.status === 'PENDING' && t.dueAt < eff)).toBe(false)
      }),
    )
  })
})
