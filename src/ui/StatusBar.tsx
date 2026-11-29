import type { HauntTier } from '../core/types.ts'
import { MAX_HAUNT } from '../core/types.ts'

interface Props {
  hauntLevel: number
  hauntTier: HauntTier
  streak: number
}

export function StatusBar({ hauntLevel, hauntTier, streak }: Props) {
  return (
    <div role="status">
      HAUNT {hauntLevel}/{MAX_HAUNT} | TIER {hauntTier} | STREAK {streak}
    </div>
  )
}
