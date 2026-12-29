import {
  type QuestionAnswers,
  QuestionsScreen,
} from 'touchmade/questions-screen'

import copy from '@/copy/questions-screen.json'
import boardCopy from '@/copy/team-board.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  boardQuestions,
  TeamBoard,
} from '@/docs/example-apps/team-board-example'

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
