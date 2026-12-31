import { type ReactNode, useState } from 'react'
import {
  KeyboardAvoidingView,
  type LayoutChangeEvent,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { Text } from '../words-and-labels/text'
import { CallAnswerButtons } from './call-answer-buttons'
import { CallShade } from './call-shade'
import { CallerFace, type CallPerson } from './caller-face'
import {
  type IncomingCallWords,
  useIncomingCallWords,
} from './incoming-call-screen-words'
import { useKeyboardFit } from './keyboard-fit'
import { QuickReplies } from './quick-replies'
import { ScreenButton } from './screen-button'
import { NO_INSETS, type ScreenInsets } from './screen-insets'

export type CallKind = 'voice' | 'video'

export type { CallPerson } from './caller-face'
export type { IncomingCallWords } from './incoming-call-screen-words'

interface IncomingCallScreenProps {
  // Another id starts the screen over, so nothing meant for one caller is
  // shown or sent to the next.
  callId: string
  person: CallPerson
  kind?: CallKind
  // Missed once the other one gave up.
  status?: 'ringing' | 'missed'
  // Why they may be calling, such as Second call today.
  note?: string | undefined
  // Return nothing when the call began, or the problem to show.
  onAccept: (answered: CallKind) => ScreenAnswer | Promise<ScreenAnswer>
  onDecline: () => void
  // Declines and sends the words. Return nothing when they went out.
  onReply?: ((text: string) => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  // Stops the sound. The call goes on.
  onSilence?: (() => void) | undefined
  onCallBack?: (() => void) | undefined
  onClose?: (() => void) | undefined
  // Lies behind everything, such as your own camera.
  picture?: ReactNode
  words?: Partial<IncomingCallWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

export function IncomingCallScreen({
  callId,
  ...props
}: IncomingCallScreenProps) {
  return <OneIncomingCall key={callId} {...props} />
}

function OneIncomingCall({
  person,
  kind = 'voice',
  status = 'ringing',
  note,
  onAccept,
  onDecline,
  onReply,
  onSilence,
  onCallBack,
  onClose,
  picture,
  words: passedWords,
  insets = NO_INSETS,
  style,
}: Omit<IncomingCallScreenProps, 'callId'>) {
  const styles = useStyles(createStyles)
  const words = useIncomingCallWords(passedWords)
  const { send, isSending, problem } = useScreenSend(words.failed)

  const [isSilenced, setIsSilenced] = useState(false)
  const [isWriting, setIsWriting] = useState(false)
  const [ownReply, setOwnReply] = useState('')
  const [sentReply, setSentReply] = useState<string | null>(null)
  const [callerHeight, setCallerHeight] = useState<number | null>(null)
  const { keyboardOffset, bottomRoom } = useKeyboardFit(insets.bottom)
  // On a small phone half a face over the answers would only be in the way.
  const hasRoomForFace =
    callerHeight == null || callerHeight >= HEIGHT_WITH_FACE
  // Over the keyboard half a name would show. The answers say the name too.
  const hasRoomForName =
    isWriting == false ||
    callerHeight == null ||
    callerHeight >= HEIGHT_WITH_NAME

  const isRinging = status == 'ringing' && sentReply == null
  // The messages need a calm ground to be read on.
  const hasPicture = picture != null && isRinging && isWriting == false
  let title = words.voiceCall
  let line = note

  if (kind == 'video') {
    title = words.videoCall
  }

  if (isSending && isWriting == false) {
    title = words.connecting
  }

  if (isSilenced) {
    line = words.silenced(person.name)
  }

  if (status == 'missed') {
    title = words.missed
    line = note
  }

  if (sentReply != null) {
    title = words.replySent(person.name)
    line = `“${sentReply}”`
  }

  function accept(answered: CallKind) {
    send(function startCall() {
      return onAccept(answered)
    })
  }

  function silence() {
    setIsSilenced(true)
    onSilence?.()
  }

  function reply(text: string) {
    send(async function sendReply() {
      const foundProblem = await onReply?.(text)

      if (foundProblem == null) {
        setSentReply(text)
        setIsWriting(false)
      }

      return foundProblem
    })
  }

  let silenceCall: (() => void) | undefined
  let startWriting: (() => void) | undefined

  if (onSilence != null && isSilenced == false) {
    silenceCall = silence
  }

  if (onReply != null) {
    startWriting = function startWriting() {
      setIsWriting(true)
    }
  }

  // Each part below is one area. To take an area out, delete it.
  return (
    <KeyboardAvoidingView
      behavior="padding"
      // The keyboard covers the home line, so its room isn't kept twice.
      keyboardVerticalOffset={keyboardOffset}
      style={[
        styles.screen,
        hasPicture && styles.darkRoom,
        { paddingTop: insets.top },
        style,
      ]}
    >
      {hasPicture && (
        <View style={styles.picture}>
          {picture}
          <CallShade edge="top" />
          <CallShade edge="bottom" />
        </View>
      )}

      <Announcement words={`${title}, ${person.name}. ${line ?? ''}`} />

      <ScrollView
        contentContainerStyle={styles.caller}
        keyboardShouldPersistTaps="handled"
        style={styles.callerPlace}
        onLayout={function measureCaller({ nativeEvent }: LayoutChangeEvent) {
          setCallerHeight(nativeEvent.layout.height)
        }}
      >
        {hasRoomForName && (
          <>
            <Text style={[styles.kind, hasPicture && styles.onPicture]}>
              {title}
            </Text>
            <Text
              accessibilityRole="header"
              style={[styles.name, hasPicture && styles.onPicture]}
            >
              {person.name}
            </Text>
            <Text style={[styles.note, hasPicture && styles.onPicture]}>
              {line}
            </Text>
          </>
        )}

        {hasPicture == false && hasRoomForFace && (
          <CallerFace
            person={person}
            ringing={
              isRinging &&
              isSilenced == false &&
              isSending == false &&
              isWriting == false
            }
          />
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomRoom + 20 }]}>
        {problem != null && (
          <Text
            role="alert"
            style={[styles.problem, hasPicture && styles.problemOnPicture]}
          >
            {problem.message}
          </Text>
        )}

        {isRinging && isWriting && (
          <QuickReplies
            disabled={isSending}
            name={person.name}
            ownReply={ownReply}
            words={passedWords}
            onOwnReplyChange={setOwnReply}
            onBack={function goBack() {
              setIsWriting(false)
            }}
            onReply={reply}
          />
        )}

        {isRinging && isWriting == false && (
          <CallAnswerButtons
            kind={kind}
            waiting={isSending}
            onPicture={hasPicture}
            words={passedWords}
            onAccept={accept}
            onDecline={onDecline}
            onSilence={silenceCall}
            onMessage={startWriting}
          />
        )}

        {isRinging == false && (
          <View style={styles.afterwards}>
            {onCallBack != null && (
              <ScreenButton label={words.callBack} onPress={onCallBack} />
            )}
            {onClose != null && (
              <ScreenButton
                label={words.close}
                variant="outline"
                onPress={onClose}
              />
            )}
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  )
}

const HEIGHT_WITH_FACE = 290
const HEIGHT_WITH_NAME = 111
const WIDEST_CONTENT = 440
const DARK_ROOM = '#111113'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      minHeight: 0,
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    // The words and the rings are light before the picture is there too.
    darkRoom: {
      backgroundColor: DARK_ROOM,
    },
    picture: {
      ...StyleSheet.absoluteFill,
    },
    onPicture: {
      color: design.destructiveForeground,
    },
    callerPlace: {
      flex: 1,
    },
    caller: {
      flexGrow: 1,
      alignItems: 'center',
      paddingTop: 44,
      paddingHorizontal: 24,
    },
    kind: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 22,
      textAlign: 'center',
    },
    name: {
      paddingTop: 4,
      color: design.foreground,
      fontSize: 34,
      fontWeight: '700',
      letterSpacing: -0.9,
      lineHeight: 41,
      textAlign: 'center',
    },
    // Keeps its place without words, so the face never jumps.
    note: {
      minHeight: 44,
      maxWidth: 300,
      paddingTop: 6,
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
    footer: {
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      gap: 28,
      paddingTop: 12,
      paddingHorizontal: 24,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
    // Red words are lost on a picture, white ones on red are not.
    problemOnPicture: {
      paddingVertical: 10,
      paddingHorizontal: 16,
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      color: design.destructiveForeground,
      backgroundColor: design.destructive,
    },
    afterwards: {
      gap: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
