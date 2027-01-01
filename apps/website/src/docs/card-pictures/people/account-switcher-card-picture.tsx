import { AccountSwitcher } from 'touchmade/account-switcher'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { personal, studio } from '@/examples/people/account-switcher-accounts'

export function AccountSwitcherCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={64} cardPictureWidth={260}>
      <AccountSwitcher
        accounts={[personal, studio]}
        defaultValue={personal.id}
        entrance="none"
      />
    </FittedCardPicture>
  )
}
