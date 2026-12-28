import type { SettingsStart } from '@/walks/settings-steps'
import { SettingsWalk } from '@/walks/settings-walk'

import { WalkPhone } from './walk-phone'

interface SettingsPhoneProps {
  startsAt: SettingsStart
}

// The app for settings and the own profile, opened at the screen of a page.
export function SettingsPhone({ startsAt }: SettingsPhoneProps) {
  return (
    <WalkPhone
      showWalk={function showSettings(settings) {
        return <SettingsWalk startsAt={startsAt} {...settings} />
      }}
    />
  )
}
