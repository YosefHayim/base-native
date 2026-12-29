import type { ComponentProps } from 'react'
import { CheckEmailScreen } from 'touchmade/check-email-screen'

import copy from '@/copy/check-email-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const sendAgain: ScreenStep[] = [{ press: 'Send it again' }]

const refuseLink = exampleApp.saysNo({ message: copy.tooOften })

export function CheckEmailScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.sentLine} name={copy.states.sent}>
        <ExampleCheckEmail onResend={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.againLine}
        name={copy.states.again}
        steps={sendAgain}
      >
        <ExampleCheckEmail resendSeconds={0} onResend={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.refusedLine}
        name={copy.states.refused}
        steps={sendAgain}
      >
        <ExampleCheckEmail resendSeconds={0} onResend={refuseLink} />
      </ScreenState>
      <ScreenState line={copy.states.bareLine} name={copy.states.bare}>
        <CheckEmailScreen
          email={copy.email}
          onBack={exampleApp.opensAnotherScreen}
          onResend={exampleApp.saysYes}
        />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleCheckEmailProps = Pick<
  ComponentProps<typeof CheckEmailScreen>,
  'onResend' | 'resendSeconds'
>

function ExampleCheckEmail({
  onResend,
  resendSeconds = 30,
}: ExampleCheckEmailProps) {
  return (
    <CheckEmailScreen
      email={copy.email}
      mail={copy.mail}
      resendSeconds={resendSeconds}
      onBack={exampleApp.opensAnotherScreen}
      onChangeEmail={exampleApp.opensAnotherScreen}
      onOpenMail={exampleApp.opensAnotherScreen}
      onResend={onResend}
    />
  )
}
