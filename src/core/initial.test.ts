import { describe, expect, it } from 'vitest'
import { createInitialState } from './initial.ts'
import { HOUR_MS } from './types.ts'

describe('createInitialState', () => {
  const now = 1_700_000_000_000
  const s = createInitialState(now)

  it('seeds three tasks at now-26h, now-2h, now+6h', () => {
    expect(s.tasks.map((t) => t.dueAt)).toEqual([
      now - 26 * HOUR_MS,
      now - 2 * HOUR_MS,
      now + 6 * HOUR_MS,
    ])
    expect(s.tasks.map((t) => t.status)).toEqual(['GHOST', 'GHOST', 'PENDING'])
  })

  it('has default scalar fields', () => {
    expect(s.hauntLevel).toBe(0)
    expect(s.streak).toBe(0)
    expect(s.session).toBeNull()
    expect(s.clockOffsetMs).toBe(0)
  })

  it('uses unique task ids and returns fresh objects', () => {
    expect(new Set(s.tasks.map((t) => t.id)).size).toBe(3)
    expect(createInitialState(now)).toEqual(s)
    expect(createInitialState(now)).not.toBe(s)
  })

  it('is deterministic in now (time is injected)', () => {
    expect(createInitialState(5).tasks[2].dueAt).toBe(5 + 6 * HOUR_MS)
  })
})
