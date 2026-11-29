# Requirements: Core Engine

Scope: the pure TypeScript core in `src/core` (types, initial state, reducer, selectors) and its tests. No UI, no CSS, no effects. Source of truth for rules: `.kiro/steering/tech.md`. If this spec and tech.md disagree, tech.md wins and the conflict is reported.

Glossary:
- **Core**: the modules in `src/core`.
- **now**: real epoch milliseconds, injected by the caller.
- **effectiveNow**: `now + state.clockOffsetMs`.
- **Remaining time**: `max(0, min(durationMs, durationMs - (effectiveNow - startedAt)))`.
- **Normalization**: turning every `PENDING` task with `dueAt < effectiveNow` into `GHOST`.

## R1. State model
1. The Core SHALL define `AppState` with `tasks`, `session`, `hauntLevel`, `streak` and `clockOffsetMs`.
2. The Core SHALL define task status as one of `PENDING`, `GHOST`, `EXORCISED`.
3. The Core SHALL define `session` as either `null` or `{ taskId, startedAt, durationMs, distracted }`.
4. The Core SHALL NOT import from `react`, `window` or `document`, and SHALL NOT call `Date.now()`.
5. The Core SHALL NOT store the haunt tier in `AppState`.

## R2. Initial state
1. WHEN `createInitialState(now)` is called, the Core SHALL return three tasks with `dueAt` equal to `now - 26h`, `now - 2h` and `now + 6h`.
2. The Core SHALL give the first two seed tasks status `GHOST` and the third status `PENDING`.
3. WHEN `createInitialState(now)` is called, the Core SHALL set `hauntLevel = 0`, `streak = 0`, `session = null` and `clockOffsetMs = 0`.
4. WHEN a `RESET` event is reduced with any state and any `now`, the Core SHALL return a value deep-equal to `createInitialState(now)`.

## R3. Time
1. The Core SHALL compute `effectiveNow` as `now + clockOffsetMs` through the selector `getEffectiveNow`.
2. The Core SHALL derive remaining time from `startedAt`, `durationMs` and `effectiveNow`, and SHALL NOT decrement a stored counter.
3. The Core SHALL return a remaining time that is never negative and never above `durationMs`, including when `now` jumps forward by days.
4. WHEN a `FAST_FORWARD` event is reduced, the Core SHALL add 24 hours to `clockOffsetMs`.
5. The Core SHALL store every timestamp in state (`dueAt`, `startedAt`) in effective-time coordinates.
6. WHEN an `ADD_TASK` event with `dueInMs` (which may be negative) is reduced, the Core SHALL create a `PENDING` task with `dueAt = effectiveNow + dueInMs`.

## R4. Normalization
1. WHEN any event is reduced, the Core SHALL normalize the state before applying the event.
2. WHEN any event has been applied, the Core SHALL normalize the result again using the effective time after the event (including after `FAST_FORWARD` changed `clockOffsetMs`).
3. The Core SHALL NOT change a task with status `EXORCISED` during normalization.
4. IF an event is invalid or has no effect, THEN the Core SHALL return the normalized state, not the raw input state.
5. WHEN any event has been reduced, no task SHALL be `PENDING` with `dueAt < effectiveNow`.
6. The Core SHALL NOT move an `EXORCISED` task back to `GHOST` or `PENDING`.

## R5. Sessions
1. IF no session is active AND the target task is `PENDING` or `GHOST`, THEN WHEN `START_EXORCISM` is reduced, the Core SHALL create a session with `startedAt = effectiveNow` (never the raw `now`), `durationMs = 15 minutes` and `distracted = false`.
2. IF a session is active OR the target task is missing or `EXORCISED`, THEN `START_EXORCISM` SHALL be a no-op.
3. The Core SHALL never hold more than one active session.
4. WHEN `TICK` is reduced, the Core SHALL change nothing except normalization.

## R6. Haunt level
1. The Core SHALL keep `hauntLevel` an integer clamped to 0..100.
2. WHILE a session is active, WHEN `TAB_BLUR` is reduced, the Core SHALL add 10 to `hauntLevel`, set `session.distracted = true` and set `streak = 0`, without cancelling the session.
3. WHILE no session is active, `TAB_BLUR` SHALL be a no-op.
4. `TAB_FOCUS` SHALL have no effect beyond normalization.
5. WHILE a session is active AND its remaining time is 0, WHEN `COMPLETE_EXORCISM` is reduced, the Core SHALL set the session's task to `EXORCISED`, subtract 25 from `hauntLevel`, set `session = null`, and add 1 to `streak` only if `session.distracted` is false.
6. IF no session is active OR remaining time is above 0, THEN `COMPLETE_EXORCISM` SHALL be a no-op.
7. WHILE a session is active, WHEN `DEMO_INSTANT_EXORCISM` is reduced, the Core SHALL exorcise that session's task, subtract 25 from `hauntLevel`, set `session = null` and leave `streak` unchanged, regardless of remaining time.
8. WHILE no session is active AND at least one `GHOST` exists, WHEN `DEMO_INSTANT_EXORCISM` is reduced, the Core SHALL exorcise the `GHOST` with the smallest `dueAt`, subtract 25 from `hauntLevel` and leave `streak` unchanged.
9. IF no session is active AND no `GHOST` exists, THEN `DEMO_INSTANT_EXORCISM` SHALL be a no-op.
10. The Core SHALL decrease `hauntLevel` only through `COMPLETE_EXORCISM`, `DEMO_INSTANT_EXORCISM` or `RESET`.

## R7. Haunt tier
1. The `getHauntTier` selector SHALL return `max(tierFromGhosts, tierFromLevel)`.
2. `tierFromGhosts` SHALL be `min(3, ghostCount)`.
3. `tierFromLevel` SHALL be 0 below 25, 1 below 50, 2 below 75, otherwise 3.
4. The tier SHALL always be within 0..3, and SHALL be 0 when there are zero ghosts and `hauntLevel < 25`.

## R8. Robustness
1. IF an event is invalid (unknown type, malformed payload, non-finite `dueInMs`, empty title, duplicate task id, unknown task id), THEN the Core SHALL return the normalized state with no other change.
2. The Core SHALL NOT throw for any event sequence, valid or invalid.
3. The Core SHALL NOT mutate its input state.

## R9. Verification
1. The test suite SHALL include unit tests for types-level fixtures, `createInitialState`, every event and every selector.
2. The test suite SHALL include fast-check tests running random sequences of 10 to 50 events and checking the nine invariants listed in tech.md.
3. The CI workflow SHALL run `npx vitest run` without `--passWithNoTests`, so a missing test suite fails CI.
