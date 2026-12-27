import {
  type QuestionAnswers,
  QuestionsScreen,
} from 'base-native/questions-screen'

import copy from '@/copy/questions-screen.json'
import boardCopy from '@/copy/team-board.json'

import { exampleApp } from '../example-app'
import { boardQuestions, TeamBoard } from '../team-board-example'
import { ScreenSample } from './screen-sample'

function drawBoard(answers: QuestionAnswers) {
  return <TeamBoard answers={answers} />
}

const { use, people } = boardCopy.finishedAnswers

export function QuestionsScreenSample() {
  return (
    <ScreenSample>
      <QuestionsScreen
        autoFocus={false}
        defaultAnswers={{ use, people }}
        preview={drawBoard}
        questions={boardQuestions}
        words={copy.boardWords}
        onDone={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
