import type { ComponentProps } from 'react'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'

import copy from '@/copy/forgot-password-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const typeMistypedEmail: ScreenStep[] = [
  { typeInto: 'Email', words: copy.mistypedEmail },
]

const sendUnfinishedEmail: ScreenStep[] = [
  { typeInto: 'Email', words: copy.unfinishedEmail },
  { press: 'Send the link' },
]

const sendLink: ScreenStep[] = [
  { typeInto: 'Email', words: copy.email },
  { press: 'Send the link' },
]

export function ForgotPasswordScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.typingLine}
        name={copy.states.typing}
        steps={typeMistypedEmail}
      >
        <ExampleForgotPassword onSend={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.wrongLine}
        name={copy.states.wrong}
        steps={sendUnfinishedEmail}
      >
        <ExampleForgotPassword onSend={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.waitingLine}
        name={copy.states.waiting}
        steps={sendLink}
      >
        <ExampleForgotPassword onSend={exampleApp.neverAnswers} />
      </ScreenState>
      <ScreenState
        line={copy.states.doneLine}
        name={copy.states.done}
        steps={sendLink}
      >
        <ExampleForgotPassword onSend={exampleApp.saysYes} />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleForgotPasswordProps = Pick<
  ComponentProps<typeof ForgotPasswordScreen>,
  'onSend'
>

function ExampleForgotPassword({ onSend }: ExampleForgotPasswordProps) {
  return (
    <ForgotPasswordScreen
      autoFocus={false}
      onBack={exampleApp.opensAnotherScreen}
      onSend={onSend}
    />
  )
}
