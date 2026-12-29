import { type ReactNode, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { ScreenButton } from './screen-button'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenSendAgain, type ScreenSendAgainWords } from './screen-send-again'
import { useResendWait } from './use-resend-wait'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    checkEmailScreen: CheckEmailWords
  }
}

export interface CheckEmailWords
  extends ScreenSendAgainWords,
    Pick<SharedWords, 'back'> {
  title: string
  line: (email: string) => string
  lookFor: string
  openMail: string
  // Stands under an email that was sent before the last one.
  useNewer: string
  sentAgain: string
  failed: string
}

interface CheckEmailScreenProps {
  email: string
  // How the email looks in the inbox, so a person finds it at once.
  mail?: { sender: string; subject: string }
  onOpenMail?: (() => void) | undefined
  onResend: () => ScreenAnswer | Promise<ScreenAnswer>
  resendSeconds?: number
  onChangeEmail?: (() => void) | undefined
  onBack?: (() => void) | undefined
  // Writes the time the way people do there, such as he or de-DE.
  locale?: string
  picture?: ReactNode
  insets?: ScreenInsets
  words?: Partial<CheckEmailWords>
  style?: StyleProp<ViewStyle>
}

const englishWords = {
  title: 'Check your email',
  line(email: string) {
    return `We sent a link to ${email}. Open it on this phone and you’re in.`
  },
  lookFor: 'Look for this one',
  openMail: 'Open my email',
  useNewer: 'Use the newer one',
  sendAgain: 'Send it again',
  sendAgainIn(timeLeft: string) {
    return `Send again in ${timeLeft}`
  },
  sentAgain: 'A new link is on its way',
  otherEmail: 'Use another email',
  failed: 'That didn’t go through. Check your connection and try again.',
}

export function CheckEmailScreen({
  email,
  mail,
  onOpenMail,
  onResend,
  resendSeconds = 30,
  onChangeEmail,
  onBack,
  locale: passedLocale,
  picture,
  insets = NO_INSETS,
  words: passedWords,
  style,
}: CheckEmailScreenProps) {
  const words = useWords('checkEmailScreen', englishWords, passedWords)
  const looks = useLooks(describeLooks)
  const locale = useLocale(passedLocale)
  const resendWait = useResendWait(resendSeconds)
  const { isSending, problem, send } = useScreenSend(words.failed)

  // The newest email stands first, as in an inbox.
  const [sentTimes, setSentTimes] = useState(startWithFirstEmail)
  const newestTime = sentTimes[0]

  let news = ''

  if (problem != null) {
    news = problem.message
  } else if (sentTimes.length > 1) {
    news = words.sentAgain
  }

  function sendAgain() {
    send(async function askForNewLink() {
      const foundProblem = await onResend()

      if (foundProblem == null) {
        setSentTimes([Date.now(), ...sentTimes])
        resendWait.startAgain()
      }

      return foundProblem
    })
  }

  return (
    <ScreenFrame
      words={{ back: words.back }}
      footer={
        onOpenMail != null && (
          <ScreenButton label={words.openMail} onPress={onOpenMail} />
        )
      }
      insets={insets}
      keepsPlace={news != ''}
      line={words.line(email)}
      picture={picture}
      placement="middle"
      style={style}
      title={words.title}
      onBack={onBack}
    >
      {mail != null && (
        <View style={looks.inbox}>
          <Text style={looks.lookFor}>{words.lookFor}</Text>

          <View style={looks.mails}>
            {sentTimes.map(function showMail(sentTime) {
              return (
                <InboxRow
                  isNewest={sentTime == newestTime}
                  key={sentTime}
                  sender={mail.sender}
                  sentAt={writeTime(sentTime, locale)}
                  subject={mail.subject}
                  useNewer={words.useNewer}
                />
              )
            })}
          </View>
        </View>
      )}

      <View>
        <ScreenSendAgain
          isCentered
          isSending={isSending}
          secondsLeft={resendWait.secondsLeft}
          words={words}
          onOtherEmail={onChangeEmail}
          onSendAgain={sendAgain}
        />

        {problem != null && (
          <Text style={[looks.news, looks.problem]}>{problem.message}</Text>
        )}

        {/* With a mail, the new row in the inbox already shows it. */}
        {problem == null && mail == null && news != '' && (
          <Text style={looks.news}>{news}</Text>
        )}

        <Announcement words={news} />
      </View>
    </ScreenFrame>
  )
}

interface InboxRowProps {
  sender: string
  subject: string
  sentAt: string
  isNewest: boolean
  useNewer: string
}

function InboxRow({
  sender,
  subject,
  sentAt,
  isNewest,
  useNewer,
}: InboxRowProps) {
  const looks = useLooks(describeLooks)
  const isInBuiltPage = useIsInBuiltPage()

  let secondLine = subject

  if (isNewest == false) {
    secondLine = useNewer
  }

  return (
    <Entrance preset="drop">
      <View accessible style={looks.mail}>
        <View style={[looks.unread, isNewest == false && looks.read]} />

        <View style={looks.mailWords}>
          <View style={looks.mailTop}>
            <Text
              numberOfLines={1}
              style={[looks.sender, isNewest == false && looks.olderWords]}
            >
              {sender}
            </Text>
            {isInBuiltPage == false && <Text style={looks.time}>{sentAt}</Text>}
          </View>

          <Text
            numberOfLines={2}
            style={[looks.subject, isNewest == false && looks.olderWords]}
          >
            {secondLine}
          </Text>
        </View>
      </View>
    </Entrance>
  )
}

function startWithFirstEmail(): number[] {
  return [Date.now()]
}

function writeTime(time: number, locale: string | undefined) {
  const sentDate = new Date(time)

  return sentDate.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

const UNREAD_SIDE = 9

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    inbox: {
      gap: 10,
    },
    lookFor: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    mails: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    mail: {
      flexDirection: 'row',
      gap: 12,
      paddingVertical: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    unread: {
      width: UNREAD_SIDE,
      height: UNREAD_SIDE,
      marginTop: 7,
      borderRadius: UNREAD_SIDE / 2,
      backgroundColor: design.primary,
    },
    read: {
      backgroundColor: design.transparent,
    },
    mailWords: {
      flex: 1,
      gap: 2,
    },
    mailTop: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 12,
    },
    sender: {
      flex: 1,
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 23,
    },
    time: {
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
    },
    subject: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
    },
    olderWords: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    news: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
    problem: {
      color: design.destructiveInk,
    },
  })

  return looks
}

prepareLooks(describeLooks)
