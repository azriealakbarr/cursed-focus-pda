import { useState } from 'react'
import { getEffectiveNow, getGhostCount, getHauntTier, getRemainingMs } from './core/selectors.ts'
import { newTaskId } from './effects/ids.ts'
import { useGame } from './effects/useGame.ts'
import { useSound } from './effects/useSound.ts'
import { AddTaskForm } from './ui/AddTaskForm.tsx'
import { DemoPanel } from './ui/DemoPanel.tsx'
import { GhostCount } from './ui/GhostCount.tsx'
import { StartExorcismButton } from './ui/StartExorcismButton.tsx'
import { StatusBar } from './ui/StatusBar.tsx'
import { TaskList } from './ui/TaskList.tsx'
import { TimerDisplay } from './ui/TimerDisplay.tsx'

function App() {
  const { state, now, dispatch } = useGame()
  useSound(state)
  const [pickedId, setPickedId] = useState<string | null>(null)

  const effectiveNow = getEffectiveNow(state, now)
  const picked = state.tasks.find((t) => t.id === pickedId && t.status !== 'EXORCISED')
  const selectedId = picked?.id ?? null
  const sessionActive = state.session !== null

  return (
    <>
      <div data-haunt-tier={getHauntTier(state)}>
        <h1>CURSED FOCUS PDA</h1>
        <GhostCount count={getGhostCount(state)} />
        <StatusBar
          hauntLevel={state.hauntLevel}
          hauntTier={getHauntTier(state)}
          streak={state.streak}
        />
        <TimerDisplay remainingMs={getRemainingMs(state, now)} />
        <StartExorcismButton
          disabled={sessionActive || selectedId === null}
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
      <DemoPanel sessionActive={sessionActive} dispatch={dispatch} />
    </>
  )
}

export default App
