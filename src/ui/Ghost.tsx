// 16x16 pixel grid. '#' = ink, '.' = empty.
const GRID = [
  '................',
  '................',
  '.....######.....',
  '...##########...',
  '..############..',
  '..############..',
  '.##############.',
  '.###..####..###.',
  '.###..####..###.',
  '.##############.',
  '.##############.',
  '.##############.',
  '.##############.',
  '.###.######.###.',
  '..#...####...#..',
  '................',
]

const PIXELS = GRID.flatMap((row, y) =>
  [...row].flatMap((c, x) => (c === '#' ? [{ x, y }] : [])),
)

interface Props {
  className?: string
}

export function Ghost({ className }: Props) {
  return (
    <svg
      className={className ? `ghost ${className}` : 'ghost'}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      {PIXELS.map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
      ))}
    </svg>
  )
}
