import { GHOST_PIXELS } from './ghostPixels.ts'

interface Props {
  active: boolean
  run: number
}

/** Dissolving ghost sprite and "+1 EXORCISED" message. Purely presentational. */
export function Payoff({ active, run }: Props) {
  return (
    <div className="payoff">
      {active && (
        <svg
          key={run}
          className="payoff__ghost"
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
          focusable="false"
          fill="currentColor"
        >
          {GHOST_PIXELS.map(({ x, y }) => (
            <rect
              key={`${x}-${y}`}
              className="payoff__pixel"
              x={x}
              y={y}
              width="1"
              height="1"
              style={{ animationDelay: `${(((x * 7 + y * 13) % 16) / 16) * 0.75}s` }}
            />
          ))}
        </svg>
      )}
      <div role="status" className="payoff__msg">
        {active ? '+1 EXORCISED' : ''}
      </div>
    </div>
  )
}
