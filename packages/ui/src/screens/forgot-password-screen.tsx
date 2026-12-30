import { type ReactNode, useRef, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import { suggestEmail } from './email-typo'
import { ScreenButton } from './screen-button'
import { ScreenField } from './screen-field'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenSendAgain, type ScreenSendAgainWords } from './screen-send-again'
import { useResendWait } from './use-resend-wait'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    forgotPasswordScreen: ForgotPasswordWords
  }
}

export interface ForgotPasswordWords
  extends ScreenSendAgainWords,
    Pick<SharedWords, 'back'> {
  title: string
  line: string
  email: string
  emailPlaceholder: string
  // Stands before an address that looks mistyped, such as anna@gmial.com.
  didYouMean: string
  sendLink: string
  sentTitle: string
  sentLine: (email: string) => string
  sentAgain: string
  backToSignIn: string
  emailMissing: string
  emailIncomplete: string
  failed: string
}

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

const englishWords = {
  title: 'Forgot your password?',
  line: 'Type your email and we’ll send you a link to choose a new one.',
  email: 'Email',
  emailPlaceholder: 'you@example.com',
  didYouMean: 'Did you mean',
  sendLink: 'Send the link',
  sentTitle: 'Check your email',
  // Never say whether an account exists. That tells a stranger who uses the app.
  sentLine: function writeSentLine(email: string) {
    return `If there is an account for ${email}, a link is on its way. It can take a minute, and it may be in your spam folder.`
  },
  sendAgain: 'Send it again',
  sendAgainIn: function writeSendAgainIn(timeLeft: string) {
    return `Send again in ${timeLeft}`
  },
  sentAgain: 'Sent once more',
  otherEmail: 'Use another email',
  backToSignIn: 'Back to sign in',
  emailMissing: 'Type your email first',
  emailIncomplete: 'This email isn’t complete, like name@example.com',
  failed: 'That didn’t go through. Check your connection and try again.',
}
const SECONDS_BEFORE_SENDING_AGAIN = 30

export function ForgotPasswordScreen({
  defaultEmail = '',
  onSend,
  onBack,
  picture,
  insets = NO_INSETS,
  words,
  autoFocus = true,
  style,
}: ForgotPasswordScreenProps) {
  const styles = useStyles(createStyles)
  const shownWords = useWords('forgotPasswordScreen', englishWords, words)
  const [email, setEmail] = useState(defaultEmail)
  const [sentCount, setSentCount] = useState(0)
  const emailField = useRef<TextInputInstance>(null)
  const resendWait = useResendWait(SECONDS_BEFORE_SENDING_AGAIN)
  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    shownWords.failed,
  )

  const trimmedEmail = email.trim()
  const suggestedEmail = suggestEmail(email)

  function changeEmail(typedEmail: string) {
    setEmail(typedEmail)
    clearProblem()
  }

  function takeSuggestion() {
    if (suggestedEmail != null) {
      changeEmail(suggestedEmail)
    }
  }

  function showEmailProblem(message: string) {
    setProblem({ message })
    emailField.current?.focus()
  }

  async function sendLink() {
    if (trimmedEmail == '') {
      showEmailProblem(shownWords.emailMissing)
      return
    }

    if (looksLikeEmail(trimmedEmail) == false) {
      showEmailProblem(shownWords.emailIncomplete)
      return
    }

    await send(async function askForLink() {
      const foundProblem = await onSend({ email: trimmedEmail })

      if (foundProblem == null) {
        setSentCount(function addOne(countBefore) {
          return countBefore + 1
        })
        resendWait.startAgain()
      }

      return foundProblem
    })
  }

  function typeOtherEmail() {
    setSentCount(0)
    clearProblem()
  }

  if (sentCount > 0) {
    const sentLine = shownWords.sentLine(trimmedEmail)
    const isSentAgain = sentCount > 1 && problem == null && isSending == false

    return (
      <ScreenFrame
        words={{ back: shownWords.back }}
        footer={
          onBack != null && (
            <ScreenButton label={shownWords.backToSignIn} onPress={onBack} />
          )
        }
        insets={insets}
        keepsPlace={isSentAgain || problem != null}
        line={sentLine}
        picture={picture}
        placement="middle"
        style={style}
        title={shownWords.sentTitle}
        onBack={typeOtherEmail}
      >
        <Announcement words={`${shownWords.sentTitle}. ${sentLine}`} />

        <View>
          <ScreenSendAgain
            isCentered
            isSending={isSending}
            secondsLeft={resendWait.secondsLeft}
            words={shownWords}
            onOtherEmail={typeOtherEmail}
            onSendAgain={sendLink}
          />

          <View accessibilityLiveRegion="polite">
            {isSentAgain && (
              <Text style={[styles.quietWords, styles.centeredWords]}>
                {shownWords.sentAgain}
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
    <ScreenFrame
      words={{ back: shownWords.back }}
      footer={
        <ScreenButton
          isWaiting={isSending}
          label={shownWords.sendLink}
          onPress={sendLink}
        />
      }
      insets={insets}
      line={shownWords.line}
      picture={picture}
      style={style}
      title={shownWords.title}
      onBack={onBack}
    >
      <View>
        <ScreenField
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          autoFocus={autoFocus}
          inputMode="email"
          label={shownWords.email}
          placeholder={shownWords.emailPlaceholder}
          problem={problem?.message}
          readOnly={isSending}
          ref={emailField}
          returnKeyType="send"
          submitBehavior="submit"
          textContentType="username"
          value={email}
          onChangeText={changeEmail}
          onSubmitEditing={sendLink}
        />

        {/* A mistyped address never gets the link, and the screen may not say so. */}
        <View accessibilityLiveRegion="polite">
          {suggestedEmail != null && (
            <Pressable
              accessibilityRole="button"
              style={styles.suggestion}
              onPress={takeSuggestion}
            >
              <Text style={styles.quietWords}>
                {shownWords.didYouMean}{' '}
                <Text style={styles.suggestedEmail}>{suggestedEmail}</Text>
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </ScreenFrame>
  )
}

// Only a quick look. Whether the address is real shows when the email arrives.
function looksLikeEmail(email: string) {
  const [name, domain] = email.split('@')

  if (name == null || name == '' || domain == null) {
    return false
  }

  return (
    domain.includes('.') &&
    domain.startsWith('.') == false &&
    domain.endsWith('.') == false &&
    email.includes(' ') == false
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    centeredWords: {
      textAlign: 'center',
    },
    suggestion: {
      minHeight: 44,
      justifyContent: 'center',
      marginTop: 4,
    },
    suggestedEmail: {
      color: design.foreground,
      fontWeight: '600',
      textDecorationLine: 'underline',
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
