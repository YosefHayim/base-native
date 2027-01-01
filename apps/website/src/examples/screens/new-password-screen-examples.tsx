import type { ComponentProps } from 'react'
import { NewPasswordScreen } from 'touchmade/new-password-screen'

import copy from '@/copy/new-password-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const typePassword: ScreenStep[] = [
  { typeInto: 'New password', words: copy.password },
]

const saveShortPassword: ScreenStep[] = [
  { typeInto: 'New password', words: copy.shortPassword },
  { press: 'Save password' },
]

const savePassword: ScreenStep[] = [...typePassword, { press: 'Save password' }]

export function NewPasswordScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.typingLine}
        name={copy.states.typing}
        steps={[...typePassword, { press: 'Show password' }]}
      >
        <ExampleNewPassword onSave={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.wrongLine}
        name={copy.states.wrong}
        steps={saveShortPassword}
      >
        <ExampleNewPassword onSave={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.waitingLine}
        name={copy.states.waiting}
        steps={savePassword}
      >
        <ExampleNewPassword onSave={exampleApp.neverAnswers} />
      </ScreenState>
      <ScreenState
        line={copy.states.doneLine}
        name={copy.states.done}
        steps={savePassword}
      >
        <ExampleNewPassword onSave={exampleApp.saysYes} />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleNewPasswordProps = Pick<
  ComponentProps<typeof NewPasswordScreen>,
  'onSave'
>

function ExampleNewPassword({ onSave }: ExampleNewPasswordProps) {
  return (
    <NewPasswordScreen
      autoFocus={false}
      onBack={exampleApp.opensAnotherScreen}
      onDone={exampleApp.opensAnotherScreen}
      onSave={onSave}
    />
  )
}
