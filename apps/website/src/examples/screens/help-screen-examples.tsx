import { HelpScreen } from 'touchmade/help-screen'

import copy from '@/copy/help-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const openAnswer: ScreenStep[] = [{ press: 'What should I bring?' }]

const sayNo: ScreenStep[] = [
  { press: 'How do I cancel a class?' },
  { press: 'No' },
]

export function HelpScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.answerLine}
        name={copy.states.answer}
        steps={openAnswer}
      >
        <ExampleHelp />
      </ScreenState>
      <ScreenState line={copy.states.foundLine} name={copy.states.found}>
        <ExampleHelp search={copy.search} />
      </ScreenState>
      <ScreenState line={copy.states.nothingLine} name={copy.states.nothing}>
        <ExampleHelp search={copy.searchNothing} />
      </ScreenState>
      <ScreenState
        line={copy.states.unhelpfulLine}
        name={copy.states.unhelpful}
        steps={sayNo}
      >
        <ExampleHelp search={copy.search} />
      </ScreenState>
    </ScreenStates>
  )
}

interface ExampleHelpProps {
  search?: string
}

function ExampleHelp({ search = '' }: ExampleHelpProps) {
  return (
    <HelpScreen
      defaultSearch={search}
      questions={copy.questions}
      onBack={exampleApp.opensAnotherScreen}
      onContact={exampleApp.opensAnotherScreen}
    />
  )
}
