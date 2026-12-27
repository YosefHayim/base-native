import { EmailCodeScreen } from 'base-native/email-code-screen'
import type { ComponentProps } from 'react'

import copy from '@/copy/email-code-screen.json'
import { exampleApp } from '@/docs/example-app'
import type { ScreenStep } from '@/docs/played-screen'
import { ScreenState, ScreenStates } from '@/docs/screen-states'

const typeHalfTheCode: ScreenStep[] = [
  { typeInto: 'Code from the email', words: copy.halfCode },
]

// The screen sends a complete code by itself.
const typeTheCode: ScreenStep[] = [
  { typeInto: 'Code from the email', words: copy.rightCode },
]

const refuseCode = exampleApp.saysNo({ message: copy.wrongCode })

export function EmailCodeScreenPreview() {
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
