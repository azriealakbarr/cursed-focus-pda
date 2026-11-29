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
    <form onSubmit={submit}>
      <label>
        TASK <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <fieldset>
        <legend>DUE</legend>
        {PRESETS.map((p) => (
          <label key={p.label}>
            <input
              type="radio"
              name="due"
              checked={dueInMs === p.ms}
              onChange={() => setDueInMs(p.ms)}
            />
            {p.label}
          </label>
        ))}
      </fieldset>
      <button type="submit">ADD</button>
    </form>
  )
}
