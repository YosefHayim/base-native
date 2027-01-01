import { AccountSwitcher } from 'touchmade/account-switcher'

import copy from '@/copy/account-switcher.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import {
  club,
  personal,
  studio,
} from '@/examples/people/account-switcher-accounts'

const stageWidth = { width: 300 }

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const accountSwitcherPlayground = createPlayground({
  control: AccountSwitcher,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/account-switcher': { AccountSwitcher },
  },
  start: (
    <AccountSwitcher
      accounts={[personal, studio, club]}
      style={stageWidth}
      value="personal"
      onAddPress={exampleApp.opensAnotherScreen}
      onSwitch={changesSetting('value')}
    />
  ),
  leavesOut: ['value', 'defaultValue', 'open', 'defaultOpen'],
  kinds: {
    onAddPress: opensScreen,
    onSignInPress: opensScreen,
  },
  dataTypes: {
    accounts: 'SwitcherAccount[]',
    value: 'string | null',
  },
})
