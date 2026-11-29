import { describe, expect, it } from 'vitest'
import { createInitialState } from './initial.ts'
import { getEffectiveNow, getGhostCount, getHauntTier, getRemainingMs } from './selectors.ts'
import type { AppState, Task } from './types.ts'
import { SPRINT_MS } from './types.ts'

const NOW = 1_000_000
const base = (over: Partial<AppState> = {}): AppState => ({
  tasks: [],
  session: null,
  hauntLevel: 0,
  streak: 0,
  clockOffsetMs: 0,
  ...over,
})
const ghosts = (n: number): Task[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `g${i}`,
    title: 'G',
    dueAt: 0,
    status: 'GHOST' as const,
  }))

describe('getEffectiveNow', () => {
  it('adds the offset to real now', () => {
    expect(getEffectiveNow(base({ clockOffsetMs: 500 }), NOW)).toBe(NOW + 500)
  })
})

describe('getRemainingMs', () => {
  const withSession = (offset = 0) =>
    base({
      clockOffsetMs: offset,
      session: { taskId: 'a', startedAt: NOW, durationMs: SPRINT_MS, distracted: false },
    })

  it('is null without a session', () => {
    expect(getRemainingMs(base(), NOW)).toBeNull()
  })
  it('equals duration at start and decreases with time', () => {
    expect(getRemainingMs(withSession(), NOW)).toBe(SPRINT_MS)
    expect(getRemainingMs(withSession(), NOW + 60_000)).toBe(SPRINT_MS - 60_000)
  })
  it('uses the clock offset', () => {
    expect(getRemainingMs(withSession(SPRINT_MS), NOW)).toBe(0)
  })
  it('clamps to 0 after the end, even days later', () => {
    expect(getRemainingMs(withSession(), NOW + SPRINT_MS)).toBe(0)
    expect(getRemainingMs(withSession(), NOW + 5 * 86_400_000)).toBe(0)
  })
  it('clamps to duration when now is before startedAt', () => {
    expect(getRemainingMs(withSession(), NOW - 99_999)).toBe(SPRINT_MS)
  })
  it('does not depend on how often it is called', () => {
    const s = withSession()
    getRemainingMs(s, NOW + 1000)
    getRemainingMs(s, NOW + 2000)
    expect(getRemainingMs(s, NOW + 3000)).toBe(SPRINT_MS - 3000)
  })
})

describe('getGhostCount', () => {
  it('counts GHOST tasks only', () => {
    expect(getGhostCount(createInitialState(NOW))).toBe(2)
  })
})

describe('getHauntTier', () => {
  it('is 0 with no ghosts and level < 25', () => {
    expect(getHauntTier(base({ hauntLevel: 24 }))).toBe(0)
  })
  it.each([
    [24, 0],
    [25, 1],
    [49, 1],
    [50, 2],
    [74, 2],
    [75, 3],
    [100, 3],
  ])('level %i gives tier %i', (level, tier) => {
    expect(getHauntTier(base({ hauntLevel: level }))).toBe(tier)
  })
  it.each([
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 3],
    [5, 3],
  ])('%i ghosts give tier %i', (n, tier) => {
    expect(getHauntTier(base({ tasks: ghosts(n) }))).toBe(tier)
  })
  it('takes the max of both sources', () => {
    expect(getHauntTier(base({ tasks: ghosts(1), hauntLevel: 60 }))).toBe(2)
    expect(getHauntTier(base({ tasks: ghosts(3), hauntLevel: 30 }))).toBe(3)
  })
  it('is derived, not stored', () => {
    expect('hauntTier' in createInitialState(NOW)).toBe(false)
  })
})
