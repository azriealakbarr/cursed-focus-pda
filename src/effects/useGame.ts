import { useCallback, useEffect, useReducer, useState } from 'react'
import { reduce } from '../core/reducer.ts'
import { getRemainingMs } from '../core/selectors.ts'
import type { AppState, GameEvent } from '../core/types.ts'
import { loadState, saveState } from './storage.ts'

export const TICK_INTERVAL_MS = 500

interface Stamped {
  event: GameEvent
  now: number
}

function stampedReducer(state: AppState, action: Stamped): AppState {
  return reduce(state, action.event, action.now)
}

export interface Game {
  state: AppState
  /** Real epoch ms, refreshed on every tick and dispatch. */
  now: number
  dispatch: (event: GameEvent) => void
}

export function useGame(): Game {
  const [state, rawDispatch] = useReducer(stampedReducer, undefined, () => loadState(Date.now()))
  const [now, setNow] = useState(() => Date.now())

  const dispatch = useCallback((event: GameEvent) => {
    const t = Date.now()
    rawDispatch({ event, now: t })
    setNow(t)
  }, [])

  // Interval tick: re-render trigger plus auto-completion of a finished sprint.
  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now()
      rawDispatch({ event: { type: 'TICK' }, now: t })
      setNow(t)
    }, TICK_INTERVAL_MS)
    return () => clearInterval(id)
  }, [])

  // Complete the sprint once its remaining time reaches zero.
  useEffect(() => {
    if (state.session !== null && getRemainingMs(state, now) === 0) {
      rawDispatch({ event: { type: 'COMPLETE_EXORCISM' }, now })
    }
  }, [state, now])

  // Tab visibility.
  useEffect(() => {
    const onChange = () => {
      dispatch({ type: document.hidden ? 'TAB_BLUR' : 'TAB_FOCUS' })
    }
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [dispatch])

  // Persistence.
  useEffect(() => {
    saveState(state)
  }, [state])

  return { state, now, dispatch }
}
