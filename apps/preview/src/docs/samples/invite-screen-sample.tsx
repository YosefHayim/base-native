import { InviteScreen } from 'touchmade/invite-screen'

import copy from '@/copy/invite-screen.json'

import { exampleApp } from '../example-app'
import { noa } from '../example-people'
import { ScreenSample } from './screen-sample'

export function InviteScreenSample() {
  return (
    <ScreenSample>
      <InviteScreen
        friends={copy.friends}
        link={copy.link}
        person={{ name: copy.person, person: noa }}
        onBack={exampleApp.opensAnotherScreen}
        onShare={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
