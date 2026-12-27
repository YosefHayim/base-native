import {
  type QuestionAnswers,
  QuestionsScreen,
} from 'base-native/questions-screen'
import { ScreenButton } from 'base-native/screen-button'
import { ScreenFrame } from 'base-native/screen-frame'
import { WelcomeScreen } from 'base-native/welcome-screen'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/questions-screen.json'
import boardCopy from '@/copy/team-board.json'
import { waitLikeANetwork } from '@/docs/example-app'
import { boardQuestions, TeamBoard } from '@/docs/team-board-example'
import { welcomePages } from '@/docs/welcome-pictures-example'

import { AccountFlow } from './account-flow'

type FirstDaysStep = 'welcome' | 'sign-in' | 'questions' | 'home'

interface FirstDaysFlowProps {
  startsAt: 'welcome' | 'questions'
}

export function drawBoard(answers: QuestionAnswers) {
  return <TeamBoard answers={answers} />
}

// From the first page to an app that is set up, as one small app.
export function FirstDaysFlow({ startsAt }: FirstDaysFlowProps) {
  const [step, setStep] = useState<FirstDaysStep>(startsAt)
  const [answers, setAnswers] = useState<QuestionAnswers>({})

  function openWelcome() {
    setStep('welcome')
  }

  function openSignIn() {
    setStep('sign-in')
  }

  function openQuestions() {
    setStep('questions')
  }

  async function openBoard() {
    await waitLikeANetwork()
    setStep('home')
  }

  function startAgain() {
    setAnswers({})
    setStep(startsAt)
  }

  switch (step) {
    case 'welcome':
      return (
        <WelcomeScreen
          pages={welcomePages}
          onSignIn={openSignIn}
          onStart={openQuestions}
        />
      )

    case 'sign-in':
      return <AccountFlow startsAt="sign-in" />

    case 'questions':
      return (
        <QuestionsScreen
          defaultAnswers={answers}
          preview={drawBoard}
          questions={boardQuestions}
          words={copy.boardWords}
          onAnswer={setAnswers}
          onBack={openWelcome}
          onDone={openBoard}
        />
      )

    default:
      return (
        <ScreenFrame
          footer={
            <ScreenButton
              label={copy.again}
              variant="outline"
              onPress={startAgain}
            />
          }
          line={copy.homeLine}
          title={readTeamName(answers)}
        >
          <View style={looks.board}>
            <TeamBoard answers={answers} />
          </View>
        </ScreenFrame>
      )
  }
}

function readTeamName({ team }: QuestionAnswers): string {
  if (typeof team == 'string') {
    return team
  }

  return boardCopy.english.teamExample
}

const looks = StyleSheet.create({
  board: {
    height: 450,
  },
})
