import type { Task } from '../core/types.ts'
import { Ghost } from './Ghost.tsx'
import { dueLabel } from './format.ts'

interface Props {
  tasks: Task[]
  effectiveNow: number
  selectedId: string | null
  onSelect: (taskId: string) => void
}

export function TaskList({ tasks, effectiveNow, selectedId, onSelect }: Props) {
  if (tasks.length === 0) return <p>NO TASKS</p>
  return (
    <ul>
      {tasks.map((t) => {
        const done = t.status === 'EXORCISED'
        return (
          <li key={t.id}>
            <label>
              <input
                type="radio"
                name="selected-task"
                disabled={done}
                checked={selectedId === t.id}
                onChange={() => onSelect(t.id)}
              />{' '}
              {done ? '[x]' : '[ ]'} {t.title} {done ? 'EXORCISED' : dueLabel(t.dueAt, effectiveNow)}
              {t.status === 'GHOST' ? <> <Ghost /> (GHOST)</> : ''}
            </label>
          </li>
        )
      })}
    </ul>
  )
}
