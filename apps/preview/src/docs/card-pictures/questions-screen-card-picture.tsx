import {
  type QuestionAnswers,
  QuestionsScreen,
} from 'touchmade/questions-screen'

import copy from '@/copy/questions-screen.json'
import boardCopy from '@/copy/team-board.json'

import { exampleApp } from '../example-app'
import { boardQuestions, TeamBoard } from '../team-board-example'
import { ScreenCardPicture } from './screen-card-picture'

function drawBoard(answers: QuestionAnswers) {
  return <TeamBoard answers={answers} />
}

const { use, people } = boardCopy.finishedAnswers

export function QuestionsScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <QuestionsScreen
        autoFocus={false}
        defaultAnswers={{ use, people }}
        preview={drawBoard}
        questions={boardQuestions}
        words={copy.boardWords}
        onDone={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
