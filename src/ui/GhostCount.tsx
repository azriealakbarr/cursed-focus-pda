import { CursedText } from './CursedText.tsx'

interface Props {
  count: number
}

export function GhostCount({ count }: Props) {
  const text = count === 1 ? '1 GHOST ROAMS THE DESK' : `${count} GHOSTS ROAM THE DESK`
  return (
    <div>
      <CursedText text={text} />
    </div>
  )
}
