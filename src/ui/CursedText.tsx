import { useContext } from 'react'
import { CursedContext, glyphify } from './cursedContext.ts'

interface Props {
  text: string
}

/** Plain text normally; at tier 3 a few letters become glyphs. Screen readers get the original. */
export function CursedText({ text }: Props) {
  const on = useContext(CursedContext)
  if (!on) return <>{text}</>
  return (
    <>
      <span aria-hidden="true">{glyphify(text)}</span>
      <span className="sr-only">{text}</span>
    </>
  )
}
