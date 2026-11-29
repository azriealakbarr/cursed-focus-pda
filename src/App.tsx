import { useCallback, useState } from 'react'
import { getEffectiveNow, getGhostCount, getHauntTier, getRemainingMs } from './core/selectors.ts'
import { newTaskId } from './effects/ids.ts'
import { useGame } from './effects/useGame.ts'
import { useSound } from './effects/useSound.ts'
import { Boot } from './ui/Boot.tsx'
import { CursedContext } from './ui/cursedContext.ts'
import { CursedText } from './ui/CursedText.tsx'
import { prefersReducedMotion, useReducedMotion } from './ui/motion.ts'
import { Payoff } from './ui/Payoff.tsx'
import { usePayoff } from './ui/usePayoff.ts'
import { AddTaskForm } from './ui/AddTaskForm.tsx'
import { DemoPanel } from './ui/DemoPanel.tsx'
import { Ghost } from './ui/Ghost.tsx'
import { GhostCount } from './ui/GhostCount.tsx'
import { StartExorcismButton } from './ui/StartExorcismButton.tsx'
import { StatusBar } from './ui/StatusBar.tsx'
import { TaskList } from './ui/TaskList.tsx'
import { TimerDisplay } from './ui/TimerDisplay.tsx'

function App() {
  const { state, now, dispatch } = useGame()
  useSound(state)
  const [pickedId, setPickedId] = useState<string | null>(null)
  const [booting, setBooting] = useState(() => !prefersReducedMotion())
  const endBoot = useCallback(() => setBooting(false), [])
  const reducedMotion = useReducedMotion()
  const payoff = usePayoff(state)

  const effectiveNow = getEffectiveNow(state, now)
  const picked = state.tasks.find((t) => t.id === pickedId && t.status !== 'EXORCISED')
  const selectedId = picked?.id ?? null
  const sessionActive = state.session !== null

  return (
    <CursedContext.Provider value={getHauntTier(state) === 3 && !reducedMotion}>
    <div className="app" data-haunt-tier={getHauntTier(state)}>
      <div className="device">
        <p className="device__brand">CURSED PDA</p>
        <div className="screen">
          <div className="screen__content">
            <h1>
              <CursedText text="CURSED FOCUS PDA" />
            </h1>
            <GhostCount count={getGhostCount(state)} />
            <StatusBar
              hauntLevel={state.hauntLevel}
              hauntTier={getHauntTier(state)}
              streak={state.streak}
            />
            <TimerDisplay remainingMs={getRemainingMs(state, now)} />
            <StartExorcismButton
              disabled={sessionActive || selectedId === null}
              needsSelection={!sessionActive && selectedId === null}
              onClick={() => {
                if (selectedId !== null) dispatch({ type: 'START_EXORCISM', taskId: selectedId })
              }}
            />
            <TaskList
              tasks={state.tasks}
              effectiveNow={effectiveNow}
              selectedId={selectedId}
              onSelect={setPickedId}
            />
            <AddTaskForm
              onAdd={(title, dueInMs) =>
                dispatch({ type: 'ADD_TASK', id: newTaskId(), title, dueInMs })
              }
            />
          </div>
          <div className="screen__ghosts" aria-hidden="true">
            <Ghost className="ghost--drifter" />
            {Array.from({ length: 9 }, (_, i) => (
              <Ghost key={i} className="ghost--swarm" />
            ))}
          </div>
          <div className="screen__edges" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <Ghost key={i} className="ghost--edge" />
            ))}
          </div>
          <Payoff active={payoff.active} run={payoff.run} />
          {booting && <Boot ghostCount={getGhostCount(state)} onDone={endBoot} />}
          <div className="screen__scanlines" aria-hidden="true" />
          <div
            key={payoff.run}
            className={payoff.active ? 'screen__invert screen__invert--on' : 'screen__invert'}
            aria-hidden="true"
          />
          <div className="screen__flicker" aria-hidden="true" />
        </div>
        <div className="device__buttons" aria-hidden="true">
          <span className="hw-button hw-button--round" />
          <span className="hw-button" />
          <span className="hw-button" />
          <span className="hw-button hw-button--round" />
        </div>
      </div>
      <DemoPanel sessionActive={sessionActive} dispatch={dispatch} />
    </div>
    </CursedContext.Provider>
  )
}

export default App
