import { Icon } from 'touchmade/icon'

import { words } from './words'

interface CloseButtonProps {
  onClose: () => void
}

// Never beside the first question, because closing is no answer.
export function CloseButton({ onClose }: CloseButtonProps) {
  return (
    <button
      aria-label={words.close}
      className="consent-close"
      type="button"
      onClick={onClose}
    >
      <Icon height={18} name="close" width={18} />
    </button>
  )
}
