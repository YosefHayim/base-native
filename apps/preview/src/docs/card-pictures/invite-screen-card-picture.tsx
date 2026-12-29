import { InviteScreen } from 'touchmade/invite-screen'

import copy from '@/copy/invite-screen.json'

import { exampleApp } from '../example-app'
import { noa } from '../example-people'
import { ScreenCardPicture } from './screen-card-picture'

export function InviteScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <InviteScreen
        friends={copy.friends}
        link={copy.link}
        person={{ name: copy.person, person: noa }}
        onBack={exampleApp.opensAnotherScreen}
        onShare={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
