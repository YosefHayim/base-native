import { InviteScreen } from 'base-native/invite-screen'

import copy from '@/copy/invite-screen.json'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function InviteScreenSample() {
  return (
    <ScreenSample>
      <InviteScreen
        friends={copy.friends}
        link={copy.link}
        person={{ name: copy.person }}
        onBack={exampleApp.opensAnotherScreen}
        onShare={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
