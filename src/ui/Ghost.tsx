import { GHOST_PIXELS } from './ghostPixels.ts'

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
      {GHOST_PIXELS.map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
      ))}
    </svg>
  )
}
