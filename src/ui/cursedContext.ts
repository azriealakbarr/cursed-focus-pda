import { createContext } from 'react'

/** True when tier-3 text glyph swapping is active. */
export const CursedContext = createContext(false)

const SWAP: Record<string, string> = { O: 'Ø', A: 'Å', E: 'Ë', S: '§', Y: '¥' }

/** Swaps every 4th swappable letter for a look-alike glyph. Deterministic. */
export function glyphify(text: string): string {
  let n = 0
  return [...text]
    .map((c) => {
      if (!(c in SWAP)) return c
      n += 1
      return n % 4 === 0 ? SWAP[c] : c
    })
    .join('')
}
