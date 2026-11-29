interface Props {
  count: number
}

export function GhostCount({ count }: Props) {
  return <div>{count === 1 ? '1 GHOST ROAMS THE DESK' : `${count} GHOSTS ROAM THE DESK`}</div>
}
