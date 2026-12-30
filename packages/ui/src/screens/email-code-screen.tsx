import { type ReactNode, useRef, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import { keepCodeDigits } from './email-code-digits'
import { EmailCodeField } from './email-code-field'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenSendAgain, type ScreenSendAgainWords } from './screen-send-again'
import { useResendWait } from './use-resend-wait'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    emailCodeScreen: EmailCodeWords
  }
}

export interface EmailCodeWords
  extends ScreenSendAgainWords,
    Pick<SharedWords, 'back'> {
  title: string
  line: (email: string) => string
  code: string
  check: string
  right: string
  sentAgain: string
  codeIncomplete: string
  failed: string
}

interface EmailCodeScreenProps {
  email: string
  codeLength?: number
  onCheck: (code: string) => ScreenAnswer | Promise<ScreenAnswer>
  onResend: () => ScreenAnswer | Promise<ScreenAnswer>
  resendSeconds?: number
  onChangeEmail?: () => void
  onBack?: () => void
  picture?: ReactNode
  insets?: ScreenInsets
  words?: Partial<EmailCodeWords>
  // Off when the screen stands inside another page.
  autoFocus?: boolean
  style?: StyleProp<ViewStyle>
}

const englishWords = {
  title: 'Enter the code',
  line: function writeLine(email: string) {
    return `We sent it to ${email}`
  },
  code: 'Code from the email',
  check: 'Continue',
  right: 'That’s right',
  sendAgain: 'Send a new code',
  sendAgainIn: function writeSendAgainIn(timeLeft: string) {
    return `New code in ${timeLeft}`
  },
  sentAgain: 'A new code is on its way',
  otherEmail: 'Use another email',
  codeIncomplete: 'The code isn’t complete yet',
  failed: 'That didn’t go through. Check your connection and try again.',
}

export function EmailCodeScreen({
  email,
  codeLength = 6,
  onCheck,
  onResend,
  resendSeconds = 30,
  onChangeEmail,
  onBack,
  picture,
  insets = NO_INSETS,
  words,
  autoFocus = true,
  style,
}: EmailCodeScreenProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const shownWords = useWords('emailCodeScreen', englishWords, words)
  const [code, setCode] = useState('')
  const [wrongCount, setWrongCount] = useState(0)
  const [isRight, setIsRight] = useState(false)
  const [isSentAgain, setIsSentAgain] = useState(false)
  const codeField = useRef<TextInputInstance>(null)
  const resendWait = useResendWait(resendSeconds)
  const checking = useScreenSend(shownWords.failed)
  const resending = useScreenSend(shownWords.failed)
  const problem = checking.problem ?? resending.problem

  function typeCode(typed: string) {
    if (checking.isSending || isRight) {
      return
    }

    const typedCode = keepCodeDigits(typed, codeLength)

    setCode(typedCode)
    setIsSentAgain(false)
    checking.clearProblem()
    resending.clearProblem()

    if (typedCode.length == codeLength && typedCode != code) {
      checkCode(typedCode)
    }
  }

  async function checkCode(completeCode: string) {
    await checking.send(async function askApp() {
      const foundProblem = await onCheck(completeCode)

      if (foundProblem == null) {
        vibrate('success')
        setIsRight(true)
      } else {
        vibrate('warning')
        setCode('')
        setWrongCount(function addOne(countBefore) {
          return countBefore + 1
        })
      }

      return foundProblem
    })
  }

  function pressCheck() {
    codeField.current?.focus()

    if (code.length < codeLength) {
      checking.setProblem({ message: shownWords.codeIncomplete })
      return
    }

    checkCode(code)
  }

  async function sendNewCode() {
    checking.clearProblem()
    codeField.current?.focus()

    await resending.send(async function askForNewCode() {
      const foundProblem = await onResend()

      if (foundProblem == null) {
        // The old code stopped working, so it leaves the screen.
        setCode('')
        setIsSentAgain(true)
        resendWait.startAgain()
      }

      return foundProblem
    })
  }

  return (
    <ScreenFrame
      words={{ back: shownWords.back }}
      footer={
        <ScreenButton
          disabled={isRight}
          isWaiting={checking.isSending}
          label={shownWords.check}
          onPress={pressCheck}
        />
      }
      insets={insets}
      line={shownWords.line(email)}
      picture={picture}
      style={style}
      title={shownWords.title}
      onBack={onBack}
    >
      <View style={styles.answer}>
        <EmailCodeField
          autoFocus={autoFocus}
          code={code}
          codeLength={codeLength}
          isClosed={checking.isSending || isRight}
          isWrong={checking.problem != null}
          label={shownWords.code}
          ref={codeField}
          wrongCount={wrongCount}
          onType={typeCode}
        />

        <View accessibilityLiveRegion="polite" style={styles.news}>
          {problem != null && (
            <Text style={styles.problemWords}>{problem.message}</Text>
          )}
          {isRight && <Text style={styles.goodWords}>{shownWords.right}</Text>}
          {isSentAgain && problem == null && isRight == false && (
            <Text style={styles.goodWords}>{shownWords.sentAgain}</Text>
          )}
        </View>

        {isRight == false && (
          <ScreenSendAgain
            isSending={resending.isSending}
            secondsLeft={resendWait.secondsLeft}
            words={shownWords}
            onOtherEmail={onChangeEmail}
            onSendAgain={sendNewCode}
          />
        )}
      </View>
    </ScreenFrame>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    answer: {
      gap: 8,
    },
    // Keeps room for one line, so nothing jumps when words come.
    news: {
      minHeight: 21,
    },
    problemWords: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
    goodWords: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
