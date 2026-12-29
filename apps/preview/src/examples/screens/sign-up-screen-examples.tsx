import type { ComponentProps } from 'react'
import { SignUpScreen } from 'touchmade/sign-up-screen'

import copy from '@/copy/sign-up-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const typeMistypedEmail: ScreenStep[] = [
  { typeInto: 'Name', words: copy.name },
  { typeInto: 'Email', words: copy.mistypedEmail },
  { leave: 'Email' },
  { typeInto: 'Password', words: copy.shortPassword },
]

const createAccount: ScreenStep[] = [
  { typeInto: 'Name', words: copy.name },
  { typeInto: 'Email', words: copy.email },
  { typeInto: 'Password', words: copy.password },
  { press: 'Create account' },
]

const refuseUsedEmail = exampleApp.saysNo({
  field: 'email',
  message: copy.taken,
})

export function SignUpScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.typingLine}
        name={copy.states.typing}
        steps={typeMistypedEmail}
      >
        <ExampleSignUp onSignUp={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.wrongLine}
        name={copy.states.wrong}
        steps={createAccount}
      >
        <ExampleSignUp onSignUp={refuseUsedEmail} />
      </ScreenState>
      <ScreenState
        line={copy.states.waitingLine}
        name={copy.states.waiting}
        steps={createAccount}
      >
        <ExampleSignUp onSignUp={exampleApp.neverAnswers} />
      </ScreenState>
      <ScreenState
        line={copy.states.failedLine}
        name={copy.states.failed}
        steps={createAccount}
      >
        <ExampleSignUp onSignUp={exampleApp.losesConnection} />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleSignUpProps = Pick<ComponentProps<typeof SignUpScreen>, 'onSignUp'>

function ExampleSignUp({ onSignUp }: ExampleSignUpProps) {
  return (
    <SignUpScreen
      onPrivacy={exampleApp.opensAnotherScreen}
      onSignIn={exampleApp.opensAnotherScreen}
      onSignUp={onSignUp}
      onTerms={exampleApp.opensAnotherScreen}
    />
  )
}
