import type { ComponentProps } from 'react'
import { EmailCodeScreen } from 'touchmade/email-code-screen'

import copy from '@/copy/email-code-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const typeHalfTheCode: ScreenStep[] = [
  { typeInto: 'Code from the email', words: copy.halfCode },
]

// The screen sends a complete code by itself.
const typeTheCode: ScreenStep[] = [
  { typeInto: 'Code from the email', words: copy.rightCode },
]

const refuseCode = exampleApp.saysNo({ message: copy.wrongCode })

export function EmailCodeScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.typingLine}
        name={copy.states.typing}
        steps={typeHalfTheCode}
      >
        <ExampleEmailCode onCheck={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.wrongLine}
        name={copy.states.wrong}
        steps={typeTheCode}
      >
        <ExampleEmailCode onCheck={refuseCode} />
      </ScreenState>
      <ScreenState
        line={copy.states.waitingLine}
        name={copy.states.waiting}
        steps={typeTheCode}
      >
        <ExampleEmailCode onCheck={exampleApp.neverAnswers} />
      </ScreenState>
      <ScreenState
        line={copy.states.doneLine}
        name={copy.states.done}
        steps={typeTheCode}
      >
        <ExampleEmailCode onCheck={exampleApp.saysYes} />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleEmailCodeProps = Pick<
  ComponentProps<typeof EmailCodeScreen>,
  'onCheck'
>

function ExampleEmailCode({ onCheck }: ExampleEmailCodeProps) {
  return (
    <EmailCodeScreen
      autoFocus={false}
      email={copy.email}
      onBack={exampleApp.opensAnotherScreen}
      onChangeEmail={exampleApp.opensAnotherScreen}
      onCheck={onCheck}
      onResend={exampleApp.saysYes}
    />
  )
}
