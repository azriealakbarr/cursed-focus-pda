# Design: Core Engine

Files (all in `src/core`, pure, no DOM or React):

| File | Content |
| --- | --- |
| `types.ts` | `Task`, `Session`, `AppState`, `GameEvent`, constants |
| `initial.ts` | `createInitialState(now)` |
| `reducer.ts` | `reduce(state, event, now)` and `normalize` |
| `selectors.ts` | `getEffectiveNow`, `getRemainingMs`, `getGhostCount`, `getHauntTier` |
| `*.test.ts` | unit tests and fast-check sequence tests |

Imports use explicit `.ts` extensions (`allowImportingTsExtensions`) and `import type` (`verbatimModuleSyntax`). No enums or parameter properties (`erasableSyntaxOnly`).

## Types

```ts
export type TaskStatus = 'PENDING' | 'GHOST' | 'EXORCISED'

export interface Task {
  id: string
  title: string
  dueAt: number // effective-time coordinates
  status: TaskStatus
}

export interface Session {
  taskId: string
  startedAt: number // effective-time coordinates
  durationMs: number
  distracted: boolean
}

export interface AppState {
  tasks: Task[]
  session: Session | null
  hauntLevel: number // integer 0..100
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
```

Constants: `HOUR_MS`, `FAST_FORWARD_MS = 24h`, `SPRINT_MS = 15 min`, `BLUR_PENALTY = 10`, `EXORCISM_RELIEF = 25`.

Decision: `ADD_TASK` carries `id` because the core must be pure and cannot generate ids. The caller (effects/UI) supplies them. tech.md does not define the ADD_TASK payload beyond `dueInMs`, so `id` and `title` are an addition.

## Events

| Event | Valid when | Effect |
| --- | --- | --- |
| `ADD_TASK` | non-empty trimmed title, finite `dueInMs`, unused id | append `PENDING` task, `dueAt = effectiveNow + dueInMs` |
| `FAST_FORWARD` | always | `clockOffsetMs += 24h` |
| `START_EXORCISM` | no session, task exists and is `PENDING` or `GHOST` | session with `startedAt = effectiveNow`, 15 min, `distracted = false` |
| `TAB_BLUR` | session active | `hauntLevel += 10` (clamped), `distracted = true`, `streak = 0` |
| `TAB_FOCUS` | never | none |
| `COMPLETE_EXORCISM` | session active and remaining = 0 | task `EXORCISED`, `hauntLevel -= 25` (clamped), `session = null`, `streak += 1` if not distracted |
| `DEMO_INSTANT_EXORCISM` | session active, or a ghost exists | exorcise session task, else ghost with smallest `dueAt`; `hauntLevel -= 25`; session cleared; streak unchanged |
| `TICK` | never | none |
| `RESET` | always | `createInitialState(now)` |

## reduce

```ts
export function reduce(state: AppState, event: GameEvent, now: number): AppState
```

1. `start = normalize(state, now)`.
2. `applied = apply(start, event, now)`. `apply` returns `start` itself for invalid or no-op events. `apply` never mutates and never throws; unknown or malformed events fall through to the default branch.
3. Return `normalize(applied, now)`. The second call uses `applied.clockOffsetMs`, so `FAST_FORWARD` and negative `dueInMs` are handled.

`RESET` returns `createInitialState(now)` directly. That state is already normalized, because its tasks are seeded with the correct statuses.

`normalize(state, now)` returns the same object when nothing changes, otherwise a copy with the affected tasks set to `GHOST`. It only touches `PENDING` tasks.

Input robustness: `reduce` wraps nothing in try/catch. Instead, `apply` validates payload types (`typeof`, `Number.isFinite`) before use, and the default branch returns the state.

`clampHaunt(n)` rounds and clamps to 0..100.

## Selectors

```ts
getEffectiveNow(state, now): number          // now + state.clockOffsetMs
getRemainingMs(state, now): number | null    // null when no session; else max(0, min(d, d - (effNow - startedAt)))
getGhostCount(state): number
getHauntTier(state): 0 | 1 | 2 | 3           // max(tierFromGhosts, tierFromLevel)
```

`hauntTier` is never stored. Ghost count counts tasks whose status is `GHOST` in the given state. Callers pass reduced (normalized) state.

## Testing strategy

- `initial.test.ts`: seed offsets, statuses, defaults.
- `selectors.test.ts`: effective time, remaining time clamping (before start, mid sprint, after end, days later), tier boundaries 24/25, 49/50, 74/75 and ghost counts 0..5.
- `reducer.test.ts`: each event valid and invalid path, normalization at start and end, `FAST_FORWARD` turning pending into ghosts, past `dueInMs`, `startedAt` uses effective time, no input mutation, no-op returns normalized state.
- `invariants.test.ts`: fast-check with arbitrary events (valid and malformed), arrays of 10..50 events and a `now` that may jump forward. Checks invariants 1 to 9 from tech.md.
