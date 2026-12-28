import type { AccountStart } from '@/walks/account-rules'
import { AccountWalk } from '@/walks/account-walk'

import { WalkPhone } from './walk-phone'

interface AccountPhoneProps {
  startsAt: AccountStart
}

// The app for signing in and the first days, opened at the screen of a page.
export function AccountPhone({ startsAt }: AccountPhoneProps) {
  return (
    <WalkPhone
      showWalk={function showAccount({ onLightSignsChange, ...settings }) {
        return <AccountWalk startsAt={startsAt} {...settings} />
      }}
    />
  )
}
