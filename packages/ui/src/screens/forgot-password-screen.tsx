import { type ReactNode, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { Text } from '../words-and-labels/text'
import { ForgotPasswordForm } from './forgot-password-form'
import {
  type ForgotPasswordWords,
  useForgotPasswordWords,
} from './forgot-password-screen-words'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenSendAgain } from './screen-send-again'
import { useResendWait } from './use-resend-wait'

export type { ForgotPasswordWords } from './forgot-password-screen-words'

interface ForgotPasswordScreenProps {
  defaultEmail?: string
  onSend: (request: { email: string }) => ScreenAnswer | Promise<ScreenAnswer>
  onBack?: () => void
  picture?: ReactNode
  insets?: ScreenInsets
  words?: Partial<ForgotPasswordWords>
  // Off when the screen stands inside another page.
  autoFocus?: boolean
  style?: StyleProp<ViewStyle>
}

const SECONDS_BEFORE_SENDING_AGAIN = 30

export function ForgotPasswordScreen({
  defaultEmail = '',
  onSend,
  onBack,
  picture,
  insets = NO_INSETS,
  words: passedWords,
  autoFocus = true,
  style,
}: ForgotPasswordScreenProps) {
  const styles = useStyles(createStyles)
  const words = useForgotPasswordWords(passedWords)
  // Kept here, so it is still typed after coming back from "sent".
  const [email, setEmail] = useState(defaultEmail)
  const [sentCount, setSentCount] = useState(0)
  const resendWait = useResendWait(SECONDS_BEFORE_SENDING_AGAIN)
  const { isSending, problem, clearProblem, send } = useScreenSend(words.failed)

  const trimmedEmail = email.trim()

  function countSending() {
    setSentCount(function addOne(countBefore) {
      return countBefore + 1
    })
    resendWait.startAgain()
  }

  function showSent(typedEmail: string) {
    setEmail(typedEmail)
    countSending()
  }

  async function sendAgain() {
    await send(async function askForLink() {
      const foundProblem = await onSend({ email: trimmedEmail })

      if (foundProblem == null) {
        countSending()
      }

      return foundProblem
    })
  }

  function typeOtherEmail() {
    setSentCount(0)
    clearProblem()
  }

  if (sentCount > 0) {
    const sentLine = words.sentLine(trimmedEmail)
    const isSentAgain = sentCount > 1 && problem == null && isSending == false

    return (
      <ScreenFrame
        words={{ back: words.back }}
        footer={
          onBack != null && (
            <ScreenButton label={words.backToSignIn} onPress={onBack} />
          )
        }
        insets={insets}
        keepsPlace={isSentAgain || problem != null}
        line={sentLine}
        picture={picture}
        placement="middle"
        style={style}
        title={words.sentTitle}
        onBack={typeOtherEmail}
      >
        <Announcement words={`${words.sentTitle}. ${sentLine}`} />

        <View>
          <ScreenSendAgain
            isCentered
            isSending={isSending}
            secondsLeft={resendWait.secondsLeft}
            words={words}
            onOtherEmail={typeOtherEmail}
            onSendAgain={sendAgain}
          />

          <View accessibilityLiveRegion="polite">
            {isSentAgain && (
              <Text style={[styles.quietWords, styles.centeredWords]}>
                {words.sentAgain}
              </Text>
            )}
            {problem != null && (
              <Text style={[styles.problemWords, styles.centeredWords]}>
                {problem.message}
              </Text>
            )}
          </View>
        </View>
      </ScreenFrame>
    )
  }

  return (
    <ForgotPasswordForm
      autoFocus={autoFocus}
      defaultEmail={email}
      words={passedWords}
      onSend={onSend}
      onSent={showSent}
      placeParts={function showPage({ field, sendButton }) {
        return (
          <ScreenFrame
            words={{ back: words.back }}
            footer={sendButton}
            insets={insets}
            line={words.line}
            picture={picture}
            style={style}
            title={words.title}
            onBack={onBack}
          >
            {field}
          </ScreenFrame>
        )
      }}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    centeredWords: {
      textAlign: 'center',
    },
    quietWords: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    problemWords: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
