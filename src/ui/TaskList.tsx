import type { Task } from '../core/types.ts'
import { ghostLine } from './ghostLines.ts'
import { dueLabel } from './format.ts'
import { TaskIcon } from './TaskIcon.tsx'

interface Props {
  tasks: Task[]
  effectiveNow: number
  selectedId: string | null
  onSelect: (taskId: string) => void
}

export function TaskList({ tasks, effectiveNow, selectedId, onSelect }: Props) {
  if (tasks.length === 0) return <p className="task-empty">NO TASKS</p>
  return (
    <ul className="task-list">
      {tasks.map((t) => {
        const done = t.status === 'EXORCISED'
        const selected = selectedId === t.id
        return (
          <li key={t.id}>
            <button
              type="button"
              className="task-row"
              disabled={done}
              aria-pressed={selected}
              onClick={() => onSelect(t.id)}
            >
              <TaskIcon status={t.status} />
              <span className="task-row__text">
                <span className="task-row__title">
                  {t.title} {done ? 'EXORCISED' : dueLabel(t.dueAt, effectiveNow)}
                  {t.status === 'GHOST' ? ' (GHOST)' : ''}
                </span>
                {t.status === 'GHOST' && (
                  <span className="task-row__quip">{ghostLine(t.id)}</span>
                )}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
