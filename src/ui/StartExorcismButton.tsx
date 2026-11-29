interface Props {
  disabled: boolean
  onClick: () => void
}

export function StartExorcismButton({ disabled, onClick }: Props) {
  return (
    <button type="button" disabled={disabled} onClick={onClick}>
      START EXORCISM
    </button>
  )
}
