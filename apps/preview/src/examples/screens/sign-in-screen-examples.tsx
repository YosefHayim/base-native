import type { ComponentProps } from 'react'
import { SignInScreen } from 'touchmade/sign-in-screen'

import copy from '@/copy/sign-in-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const typeAccount: ScreenStep[] = [
  { typeInto: 'Email', words: copy.email },
  { typeInto: 'Password', words: copy.wrongPassword },
]

const signIn: ScreenStep[] = [...typeAccount, { press: 'Sign in' }]

const refusePassword = exampleApp.saysNo({
  field: 'password',
  message: copy.problem,
})

export function SignInScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.typingLine}
        name={copy.states.typing}
        steps={[...typeAccount, { press: 'Show password' }]}
      >
        <ExampleSignIn onSignIn={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.wrongLine}
        name={copy.states.wrong}
        steps={signIn}
      >
        <ExampleSignIn onSignIn={refusePassword} />
      </ScreenState>
      <ScreenState
        line={copy.states.waitingLine}
        name={copy.states.waiting}
        steps={signIn}
      >
        <ExampleSignIn onSignIn={exampleApp.neverAnswers} />
      </ScreenState>
      <ScreenState
        line={copy.states.failedLine}
        name={copy.states.failed}
        steps={signIn}
      >
        <ExampleSignIn onSignIn={exampleApp.losesConnection} />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleSignInProps = Pick<ComponentProps<typeof SignInScreen>, 'onSignIn'>

function ExampleSignIn({ onSignIn }: ExampleSignInProps) {
  return (
    <SignInScreen
      onApple={exampleApp.opensAnotherScreen}
      onForgotPassword={exampleApp.opensAnotherScreen}
      onGoogle={exampleApp.opensAnotherScreen}
      onSignIn={onSignIn}
      onSignUp={exampleApp.opensAnotherScreen}
    />
  )
}
