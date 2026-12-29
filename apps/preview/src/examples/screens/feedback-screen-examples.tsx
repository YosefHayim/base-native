import type { ComponentProps } from 'react'
import { FeedbackScreen } from 'touchmade/feedback-screen'

import copy from '@/copy/feedback-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const sendFeedback: ScreenStep[] = [{ press: 'Send to the team' }]

const refuseMessage = exampleApp.saysNo({
  field: 'message',
  message: copy.problem,
})

export function FeedbackScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.opensLine} name={copy.states.opens}>
        <ExampleFeedback onSend={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.emptyLine}
        name={copy.states.empty}
        steps={sendFeedback}
      >
        <ExampleFeedback onSend={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.refusedLine}
        name={copy.states.refused}
        steps={sendFeedback}
      >
        <ExampleFeedback defaultMessage={copy.message} onSend={refuseMessage} />
      </ScreenState>
      <ScreenState
        line={copy.states.sentLine}
        name={copy.states.sent}
        steps={sendFeedback}
      >
        <ExampleFeedback
          defaultMessage={copy.message}
          onSend={exampleApp.saysYes}
        />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleFeedbackProps = Pick<
  ComponentProps<typeof FeedbackScreen>,
  'defaultMessage' | 'onSend'
>

function ExampleFeedback({
  defaultMessage = '',
  onSend,
}: ExampleFeedbackProps) {
  return (
    <FeedbackScreen
      defaultMessage={defaultMessage}
      onClose={exampleApp.opensAnotherScreen}
      onDone={exampleApp.opensAnotherScreen}
      onReviewInStore={exampleApp.opensAnotherScreen}
      onSend={onSend}
    />
  )
}
