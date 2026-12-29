import type { ComponentProps } from 'react'
import { InviteScreen } from 'touchmade/invite-screen'

import copy from '@/copy/invite-screen.json'
import { exampleApp } from '@/docs/example-app'
import { noa } from '@/docs/example-people'
import type { ScreenStep } from '@/docs/played-screen'
import { ScreenState, ScreenStates } from '@/docs/screen-states'

const shareLink: ScreenStep[] = [{ press: 'Share my link' }]

const refuseShare = exampleApp.saysNo({ message: copy.cannotShare })

export function InviteScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.nobodyLine} name={copy.states.nobody}>
        <ExampleInvite friends={[]} onShare={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState line={copy.states.joinedLine} name={copy.states.joined}>
        <ExampleInvite friends={copy.friends} onShare={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.sharingLine}
        name={copy.states.sharing}
        steps={shareLink}
      >
        <ExampleInvite friends={[]} onShare={exampleApp.neverAnswers} />
      </ScreenState>
      <ScreenState
        line={copy.states.failedLine}
        name={copy.states.failed}
        steps={shareLink}
      >
        <ExampleInvite friends={[]} onShare={refuseShare} />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleInviteProps = Required<
  Pick<ComponentProps<typeof InviteScreen>, 'friends' | 'onShare'>
>

function ExampleInvite({ friends, onShare }: ExampleInviteProps) {
  return (
    <InviteScreen
      code={copy.code}
      friends={friends}
      link={copy.link}
      person={{ name: copy.person, person: noa }}
      onBack={exampleApp.opensAnotherScreen}
      onShare={onShare}
    />
  )
}
