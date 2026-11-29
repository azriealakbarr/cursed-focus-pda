interface Props {
  disabled: boolean
  needsSelection?: boolean
  onClick: () => void
}

export function StartExorcismButton({ disabled, needsSelection, onClick }: Props) {
  return (
    <button type="button" className="start-btn" disabled={disabled} onClick={onClick}>
      {needsSelection ? 'SELECT A TASK' : 'START EXORCISM'}
    </button>
  )
}
