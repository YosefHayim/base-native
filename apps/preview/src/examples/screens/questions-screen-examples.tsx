import type { ComponentProps } from 'react'
import {
  type QuestionAnswers,
  QuestionsScreen,
} from 'touchmade/questions-screen'

import copy from '@/copy/questions-screen.json'
import boardCopy from '@/copy/team-board.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  boardQuestions,
  TeamBoard,
} from '@/docs/example-apps/team-board-example'
import type { ScreenStep } from '@/docs/stages/played-screen'

const { finishedAnswers } = boardCopy
const { owner, status } = boardCopy.english.columns

const beforeTeam: QuestionAnswers = {
  use: finishedAnswers.use,
  people: finishedAnswers.people,
}

const beforeColumns: QuestionAnswers = {
  ...beforeTeam,
  team: finishedAnswers.team,
}

const openBoard: ScreenStep[] = [{ press: copy.boardWords.start }]

export function QuestionsScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.openingLine} name={copy.states.opening}>
        <ExampleQuestions onDone={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.choosingLine}
        name={copy.states.choosing}
        steps={[{ press: owner }, { press: status }]}
      >
        <ExampleQuestions
          defaultAnswers={beforeColumns}
          onDone={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.missingLine}
        name={copy.states.missing}
        steps={[{ press: 'Continue' }]}
      >
        <ExampleQuestions
          defaultAnswers={beforeTeam}
          onDone={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState line={copy.states.readyLine} name={copy.states.ready}>
        <ExampleQuestions
          defaultAnswers={finishedAnswers}
          onDone={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.waitingLine}
        name={copy.states.waiting}
        steps={openBoard}
      >
        <ExampleQuestions
          defaultAnswers={finishedAnswers}
          onDone={exampleApp.neverAnswers}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.failedLine}
        name={copy.states.failed}
        steps={openBoard}
      >
        <ExampleQuestions
          defaultAnswers={finishedAnswers}
          onDone={exampleApp.losesConnection}
        />
      </ScreenState>
    </ScreenStates>
  )
}

type ExampleQuestionsProps = Pick<
  ComponentProps<typeof QuestionsScreen>,
  'defaultAnswers' | 'onDone'
>

function ExampleQuestions(answering: ExampleQuestionsProps) {
  return (
    <QuestionsScreen
      {...answering}
      autoFocus={false}
      preview={function drawBoard(answers) {
        return <TeamBoard answers={answers} />
      }}
      questions={boardQuestions}
      words={copy.boardWords}
    />
  )
}
