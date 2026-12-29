import { InviteScreen } from 'touchmade/invite-screen'

import copy from '@/copy/invite-screen.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import { noa } from '@/docs/example-apps/example-people'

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
