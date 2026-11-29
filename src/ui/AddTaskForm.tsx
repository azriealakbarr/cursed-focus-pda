import { useState } from 'react'
import type { FormEvent } from 'react'
import { HOUR_MS } from '../core/types.ts'

const PRESETS = [
  { label: '+1h', ms: HOUR_MS },
  { label: '+3h', ms: 3 * HOUR_MS },
  { label: '+24h', ms: 24 * HOUR_MS },
] as const

interface Props {
  onAdd: (title: string, dueInMs: number) => void
}

export function AddTaskForm({ onAdd }: Props) {
  const [title, setTitle] = useState('')
  const [dueInMs, setDueInMs] = useState<number>(PRESETS[0].ms)

  function submit(e: FormEvent) {
    e.preventDefault()
    if (title.trim() === '') return
    onAdd(title, dueInMs)
    setTitle('')
  }

  return (
    <form className="add-form" onSubmit={submit}>
      <div className="add-form__row">
        <input
          className="pda-input"
          aria-label="TASK"
          placeholder="TASK"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit" className="pda-btn">
          ADD
        </button>
      </div>
      <div className="segmented" role="group" aria-label="DUE">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className="segmented__btn"
            aria-pressed={dueInMs === p.ms}
            onClick={() => setDueInMs(p.ms)}
          >
            {p.label}
          </button>
        ))}
      </div>
    </form>
  )
}
