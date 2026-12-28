import { Icon } from 'touchmade/icon'

import { readSupportPage } from '@/support/support-page'

import { words } from './words'

interface SupportLinkProps {
  onOpen: () => void
}

export function SupportLink({ onOpen }: SupportLinkProps) {
  return (
    <a
      className="consent-support"
      href={readSupportPage()}
      rel="noreferrer"
      target="_blank"
      onClick={onOpen}
    >
      <Icon color="currentColor" height={18} name="heart" width={18} />
      {words.support}
    </a>
  )
}
