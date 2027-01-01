import type { ComponentProps } from 'react'
import { UnlockScreen } from 'touchmade/unlock-screen'

import copy from '@/copy/unlock-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import type { ScreenStep } from '@/docs/stages/played-screen'

const typeTwoDigits: ScreenStep[] = [{ press: '2' }, { press: '5' }]

const typeWrongPin: ScreenStep[] = [
  { press: '1' },
  { press: '1' },
  { press: '1' },
  { press: '1' },
]

const refusePin = exampleApp.saysNo({ message: copy.wrongPin })
const missFace = exampleApp.saysNo({ message: copy.wrongFace })

export function UnlockScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.typingLine}
        name={copy.states.typing}
        steps={typeTwoDigits}
      >
        <ExampleUnlock kind="pin" onUnlock={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.wrongLine}
        name={copy.states.wrong}
        steps={typeWrongPin}
      >
        <ExampleUnlock kind="pin" onUnlock={refusePin} />
      </ScreenState>
      <ScreenState line={copy.states.lookingLine} name={copy.states.looking}>
        <ExampleUnlock kind="face" onUnlock={exampleApp.neverAnswers} />
      </ScreenState>
      <ScreenState line={copy.states.missedLine} name={copy.states.missed}>
        <ExampleUnlock kind="face" onUnlock={missFace} />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleUnlockProps = Pick<
  ComponentProps<typeof UnlockScreen>,
  'kind' | 'onUnlock'
>

function ExampleUnlock({ kind, onUnlock }: ExampleUnlockProps) {
  return (
    <UnlockScreen
      kind={kind}
      person={giveFace({ name: copy.person })}
      onNotMe={exampleApp.opensAnotherScreen}
      onUnlock={onUnlock}
      onUsePassword={exampleApp.opensAnotherScreen}
    />
  )
}
