import { CursedText } from './CursedText.tsx'

interface Props {
  disabled: boolean
  needsSelection?: boolean
  onClick: () => void
}

export function StartExorcismButton({ disabled, needsSelection, onClick }: Props) {
  return (
    <button type="button" className="start-btn" disabled={disabled} onClick={onClick}>
      <CursedText text={needsSelection ? 'SELECT A TASK' : 'START EXORCISM'} />
    </button>
  )
}
