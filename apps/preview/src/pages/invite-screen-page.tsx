import { useState } from 'react'
import { InviteScreen } from 'touchmade/invite-screen'

import copy from '@/copy/invite-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { exampleApp, waitLikeANetwork } from '@/docs/example-app'
import { noa } from '@/docs/example-people'
import { inviteScreenPlayground } from '@/docs/playgrounds/invite-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { InviteScreenPreview } from './invite-screen-preview'

export function InviteScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={inviteScreenPlayground}
      previewPath="/preview/invite-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('InviteWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <Invitation />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <InviteScreenPreview />
    </ComponentPage>
  )
}

// The friend who wasn't here yet comes in once the link is shared.
function Invitation() {
  const [friends, setFriends] = useState(copy.friends)

  async function share() {
    await waitLikeANetwork()

    const everyoneJoined = friends.map(function join(friend) {
      return { ...friend, hasJoined: true }
    })

    setFriends(everyoneJoined)
  }

  return (
    <InviteScreen
      code={copy.code}
      friends={friends}
      link={copy.link}
      person={{ name: copy.person, person: noa }}
      onBack={exampleApp.opensAnotherScreen}
      onShare={share}
    />
  )
}
