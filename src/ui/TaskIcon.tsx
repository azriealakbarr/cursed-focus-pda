const GHOST = [
  '..####..',
  '.######.',
  '#.####.#',
  '########',
  '########',
  '########',
  '########',
  '#.##.##.',
]
const EMPTY = ['########', '#......#', '#......#', '#......#', '#......#', '#......#', '#......#', '########']
const CHECKED = ['########', '#......#', '#.....##', '##...##.', '###.##.#', '#.###..#', '#..#...#', '########']

const SPRITES = { GHOST, PENDING: EMPTY, EXORCISED: CHECKED } as const

interface Props {
  status: keyof typeof SPRITES
}

export function TaskIcon({ status }: Props) {
  const grid = SPRITES[status]
  return (
    <svg
      className="task-icon"
      viewBox="0 0 8 8"
      width="16"
      height="16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      {grid.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null,
        ),
      )}
    </svg>
  )
}
