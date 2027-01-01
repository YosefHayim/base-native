import { Icon } from 'touchmade/icon'

interface MenuLinesProps {
  isCross: boolean
}

// On a phone app the two signs take turns. The website draws one that moves.
export function MenuLines({ isCross }: MenuLinesProps) {
  if (isCross) {
    return <Icon height={18} name="close" width={18} />
  }

  return <Icon height={18} name="menu" width={18} />
}
