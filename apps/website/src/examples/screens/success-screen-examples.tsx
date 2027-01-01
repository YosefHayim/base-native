import { SuccessScreen } from 'touchmade/success-screen'

import copy from '@/copy/success-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'

export function SuccessScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.bookedLine} name={copy.states.booked}>
        <SuccessScreen
          facts={copy.booked.facts}
          line={copy.booked.line}
          title={copy.booked.title}
          onDone={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.paidLine} name={copy.states.paid}>
        <SuccessScreen
          facts={copy.paid.facts}
          line={copy.paid.line}
          title={copy.paid.title}
          words={{ more: copy.paid.more }}
          onDone={exampleApp.opensAnotherScreen}
          onMore={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.sentLine} name={copy.states.sent}>
        <SuccessScreen
          line={copy.sent.line}
          title={copy.sent.title}
          onDone={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.longLine} name={copy.states.long}>
        <SuccessScreen
          facts={copy.long.facts}
          line={copy.long.line}
          title={copy.long.title}
          words={copy.long.words}
          onDone={exampleApp.opensAnotherScreen}
          onMore={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
    </ScreenStates>
  )
}
