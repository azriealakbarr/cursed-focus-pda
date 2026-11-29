import type { AppState } from './types.ts'
import { HOUR_MS } from './types.ts'

export function createInitialState(now: number): AppState {
  return {
    tasks: [
      { id: 'seed-1', title: 'LAB REPORT', dueAt: now - 26 * HOUR_MS, status: 'GHOST' },
      { id: 'seed-2', title: 'READING NOTES', dueAt: now - 2 * HOUR_MS, status: 'GHOST' },
      { id: 'seed-3', title: 'GROUP SLIDES', dueAt: now + 6 * HOUR_MS, status: 'PENDING' },
    ],
    session: null,
    hauntLevel: 0,
    streak: 0,
    clockOffsetMs: 0,
  }
}
