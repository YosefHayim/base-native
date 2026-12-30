import { type ReactNode, useState } from 'react'
import {
  KeyboardAvoidingView,
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { ChatInput } from '../chat/chat-input'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Entrance } from '../motion/entrance'
import { Avatar, AvatarImage, pickAvatarSize } from '../people/avatar'
import type { DrawnPerson } from '../people/people-description'
import { Text } from '../words-and-labels/text'
import { CallButton } from './call-button'
import { CallRings } from './call-rings'
import { CallShade } from './call-shade'
import {
  englishIncomingCallScreenWords,
  type IncomingCallWords,
} from './incoming-call-screen-words'
import { ScreenButton } from './screen-button'
import { NO_INSETS, type ScreenInsets } from './screen-insets'

export type CallKind = 'voice' | 'video'

export type { IncomingCallWords } from './incoming-call-screen-words'

export interface CallPerson {
  name: string
  photo?: string | undefined
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  // Your own picture in the circle instead of a photo, such as PersonDrawing.
  portrait?: ReactNode
}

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
  const words = useWords(
    'incomingCallScreen',
    englishIncomingCallScreenWords,
    passedWords,
  )
  const { send, isSending, problem } = useScreenSend(words.failed)

  const [isSilenced, setIsSilenced] = useState(false)
  const [isWriting, setIsWriting] = useState(false)
  const [ownReply, setOwnReply] = useState('')
  const [sentReply, setSentReply] = useState<string | null>(null)
  const [callerHeight, setCallerHeight] = useState<number | null>(null)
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

  return (
    <KeyboardAvoidingView
      behavior="padding"
      // The keyboard covers the home line, so its room isn't kept twice.
      keyboardVerticalOffset={-insets.bottom}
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
            isRinging={
              isRinging &&
              isSilenced == false &&
              isSending == false &&
              isWriting == false
            }
            person={person}
          />
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        {problem != null && (
          <Text
            role="alert"
            style={[styles.problem, hasPicture && styles.problemOnPicture]}
          >
            {problem.message}
          </Text>
        )}

        {isRinging && isWriting && (
          <ReplyChoices
            disabled={isSending}
            ownReply={ownReply}
            words={words}
            title={words.replyTitle(person.name)}
            onOwnReplyChange={setOwnReply}
            onBack={function goBack() {
              setIsWriting(false)
            }}
            onReply={reply}
          />
        )}

        {isRinging && isWriting == false && (
          <>
            <View style={styles.smallActions}>
              {onSilence != null && isSilenced == false && (
                <CallButton
                  disabled={isSending}
                  isOnPicture={hasPicture}
                  icon="bell-off"
                  label={words.silence}
                  onPress={silence}
                />
              )}
              {onReply != null && (
                <CallButton
                  disabled={isSending}
                  isOnPicture={hasPicture}
                  icon="chat"
                  label={words.answerWithMessage}
                  onPress={function startWriting() {
                    setIsWriting(true)
                  }}
                />
              )}
              {kind == 'video' && (
                <CallButton
                  disabled={isSending}
                  isOnPicture={hasPicture}
                  icon="video"
                  isCrossed={true}
                  label={words.withoutVideo}
                  onPress={function acceptWithoutVideo() {
                    accept('voice')
                  }}
                />
              )}
            </View>

            <View style={styles.mainActions}>
              <CallButton
                disabled={isSending}
                icon="phone"
                isOnPicture={hasPicture}
                label={words.decline}
                size="lg"
                variant="end"
                onPress={onDecline}
              />
              <CallButton
                icon={pickAcceptIcon(kind)}
                isOnPicture={hasPicture}
                isWaiting={isSending}
                label={words.accept}
                size="lg"
                variant="accept"
                onPress={function acceptCall() {
                  accept(kind)
                }}
              />
            </View>
          </>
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

interface CallerFaceProps {
  person: CallPerson
  isRinging: boolean
}

function CallerFace({ person, isRinging }: CallerFaceProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View aria-hidden={true} style={styles.facePlace}>
      {isRinging && <CallRings color={design.foreground} side={FACE_SIDE} />}

      {person.portrait != null && (
        <View style={styles.portrait}>{person.portrait}</View>
      )}

      {person.portrait == null && (
        <View style={styles.face}>
          <Avatar
            entrance="none"
            name={person.name}
            person={person.person}
            size="xl"
          >
            {person.photo != null && <AvatarImage src={person.photo} />}
          </Avatar>
        </View>
      )}
    </View>
  )
}

interface ReplyChoicesProps {
  title: string
  words: IncomingCallWords
  disabled: boolean
  ownReply: string
  onOwnReplyChange: (text: string) => void
  onReply: (text: string) => void
  onBack: () => void
}

function ReplyChoices({
  title,
  words,
  disabled,
  ownReply,
  onOwnReplyChange,
  onReply,
  onBack,
}: ReplyChoicesProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  // The field empties itself. The words stay until they really went out.
  function sendOwnReply(text: string) {
    onOwnReplyChange(text)
    onReply(text)
  }

  function pickReplyLook({ pressed }: PressableStateCallbackType) {
    return [styles.reply, pressed && styles.replyPressed]
  }

  return (
    <Entrance preset="rise" style={styles.replies}>
      <Text accessibilityRole="header" style={styles.repliesTitle}>
        {title}
      </Text>

      {words.replies.map(function showReply(text) {
        return (
          <Pressable
            accessibilityLabel={text}
            accessibilityRole="button"
            disabled={disabled}
            key={text}
            style={pickReplyLook}
            onPress={function chooseReply() {
              onReply(text)
            }}
          >
            <Text style={styles.replyText}>{text}</Text>
            <Icon
              color={design.mutedForeground}
              height={18}
              name="send"
              width={18}
            />
          </Pressable>
        )
      })}

      <ChatInput
        disabled={disabled}
        entrance="none"
        label={words.ownReply}
        maxLines={3}
        placeholder={words.ownReply}
        words={{ send: words.send }}
        value={ownReply}
        onChangeText={onOwnReplyChange}
        onSend={sendOwnReply}
      />

      <ScreenButton
        disabled={disabled}
        label={words.backToCall}
        variant="quiet"
        onPress={onBack}
      />
    </Entrance>
  )
}

function pickAcceptIcon(kind: CallKind) {
  if (kind == 'video') {
    return 'video'
  }

  return 'phone'
}

const FACE_SIDE = 128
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
    facePlace: {
      flex: 1,
      minHeight: FACE_SIDE + 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    portrait: {
      width: FACE_SIDE,
      height: FACE_SIDE,
      overflow: 'hidden',
      borderRadius: FACE_SIDE / 2,
    },
    face: {
      transform: [{ scale: FACE_SIDE / pickAvatarSize('xl', design) }],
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
    smallActions: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 12,
    },
    mainActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
    },
    afterwards: {
      gap: 12,
    },
    replies: {
      gap: 8,
    },
    repliesTitle: {
      paddingBottom: 6,
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      lineHeight: 23,
    },
    reply: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    replyPressed: {
      backgroundColor: design.secondaryPressed,
    },
    replyText: {
      flex: 1,
      color: design.secondaryForeground,
      fontSize: 16,
      lineHeight: 22,
    },
  })

  return styles
}

prepareStyles(createStyles)
