import { useDirection } from 'touchmade/direction'
import { Icon } from 'touchmade/icon'

import { supportWords } from './words'

// What each of the three looks gets.
export interface LookProps {
  copiedNames: readonly string[]
  supportPage: string
  onLeave: () => void
}

interface SupportTextProps {
  copiedCount: number
}

export function SupportText({ copiedCount }: SupportTextProps) {
  const words = supportWords[useDirection()]

  return (
    <div className="support-text">
      <h2>{words.title.replace('{count}', `${copiedCount}`)}</h2>
      <p>{words.line}</p>
    </div>
  )
}

interface SupportButtonProps {
  supportPage: string
  onOpen: () => void
}

export function SupportButton({ supportPage, onOpen }: SupportButtonProps) {
  const words = supportWords[useDirection()]

  return (
    <a
      className="support-button"
      href={supportPage}
      rel="noreferrer"
      target="_blank"
      onClick={onOpen}
    >
      <Icon color="currentColor" height={18} name="coffee" width={18} />
      {words.support}
    </a>
  )
}

interface CloseButtonProps {
  onClose: () => void
}

export function CloseButton({ onClose }: CloseButtonProps) {
  const words = supportWords[useDirection()]

  return (
    <button
      aria-label={words.close}
      className="support-close"
      type="button"
      onClick={onClose}
    >
      <Icon color="currentColor" height={18} name="close" width={18} />
    </button>
  )
}
