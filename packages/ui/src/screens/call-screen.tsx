import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useBackButton } from '../hooks/use-back-button'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { CallButton } from './call-button'
import { CallFloatingTile } from './call-floating-tile'
import {
  type CallConnection,
  type CallWarning,
  pickCallWarning,
  type TileCorner,
  type TileRoom,
  type TileSize,
  writeCallTime,
} from './call-rules'
import {
  type CallPerson,
  describeWarning,
  pickSmallSize,
  ShrinkingRoom,
  SmallCall,
  SpeakingFace,
  WarningBar,
} from './call-screen-parts'
import { type CallWords, englishCallScreenWords } from './call-screen-words'
import { CallShade } from './call-shade'
import { ScreenButton } from './screen-button'
import type { ScreenInsets } from './screen-frame'
import { useCallSeconds } from './use-call-seconds'

export type { CallConnection } from './call-rules'
export type { CallPerson } from './call-screen-parts'
export type { CallWords } from './call-screen-words'

export type CallStatus = 'calling' | 'connected' | 'ended'

interface CallScreenProps {
  person: CallPerson
  status?: CallStatus
  // Date.now() of the moment they answered.
  startedAt?: number | undefined
  // Date.now() of the moment it ended. Without it the screen reads the clock
  // when the status becomes ended.
  endedAt?: number | undefined
  connection?: CallConnection
  // How loud each voice is right now, from 0 to 1.
  yourLevel?: number
  theirLevel?: number
  // The views of your video package. Without theirs you see their face.
  yourVideo?: ReactNode
  theirVideo?: ReactNode
  // What the microphone, the speaker and the camera really do. The screen never
  // guesses: a press only asks the app, and without its callback there is no
  // button. Without video, the camera is on while there is yourVideo.
  muted?: boolean
  onMutedChange?: ((muted: boolean) => void) | undefined
  speaker?: boolean
  onSpeakerChange?: ((speaker: boolean) => void) | undefined
  video?: boolean
  onVideoChange?: ((video: boolean) => void) | undefined
  onFlipCamera?: (() => void) | undefined
  // A small window in a corner of the app that lies behind the call.
  small?: boolean
  onSmallChange?: ((small: boolean) => void) | undefined
  // Makes the name a button. Make the call small here, so the page is seen.
  onOpenPerson?: (() => void) | undefined
  onEnd: () => void
  onCallAgain?: (() => void) | undefined
  onClose?: (() => void) | undefined
  // Inside of a FlyingPictureRoom, their picture flies from and to other
  // screens that show one with this id.
  flyingPictureId?: string | undefined
  words?: Partial<CallWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

export function CallScreen({
  person,
  status = 'connected',
  startedAt,
  endedAt,
  connection = 'good',
  yourLevel = 0,
  theirLevel = 0,
  yourVideo,
  theirVideo,
  muted: isMuted = false,
  onMutedChange,
  speaker: isOnSpeaker = false,
  onSpeakerChange,
  video: isFilming = yourVideo != null,
  onVideoChange,
  onFlipCamera,
  small: heldSmall,
  onSmallChange,
  onOpenPerson,
  onEnd,
  onCallAgain,
  onClose,
  flyingPictureId,
  words: ownWords,
  insets = NO_INSETS,
  style,
}: CallScreenProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('callScreen', englishCallScreenWords, ownWords)

  const [ownSmall, setOwnSmall] = useState(false)
  const isSmall = heldSmall ?? ownSmall

  const [room, setRoom] = useState({ width: 0, height: 0 })
  const [corner, setCorner] = useState(useFirstCorner())

  const isOver = status == 'ended'
  let bigVideo = theirVideo

  // Until they answer, there is time to see how you look yourself.
  if (status == 'calling' && isFilming) {
    bigVideo = yourVideo
  }

  if (isOver) {
    bigVideo = undefined
  }

  const hasBigVideo = bigVideo != null
  const hasYourPicture = status == 'connected' && isFilming && yourVideo != null
  const seconds = useCallSeconds({ startedAt, endedAt, isOver })
  const time = writeCallTime(seconds ?? 0)
  let warning: CallWarning | null = null

  if (status == 'connected') {
    warning = pickCallWarning({ connection, isMuted, voiceLevel: yourLevel })
  }

  const smallPlace: TileRoom = {
    room,
    tile: pickSmallSize(hasBigVideo),
    edges: { top: insets.top + 8, bottom: insets.bottom + 8, side: 12 },
  }

  function measureRoom({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    setRoom({ width, height })
  }

  function changeSmall(nextSmall: boolean) {
    setOwnSmall(nextSmall)
    onSmallChange?.(nextSmall)
  }

  // Going back never hangs up. A small call leaves the button to the app below.
  useBackButton(isOver == false && isSmall == false, function makeSmall() {
    changeSmall(true)
  })

  let secondButton: ReactNode = onSpeakerChange != null && (
    <CallButton
      icon="volume"
      isOnPicture={hasBigVideo}
      label={words.speaker}
      pressed={isOnSpeaker}
      variant={pickSwitchVariant(isOnSpeaker)}
      onPress={function toggleSpeaker() {
        onSpeakerChange(isOnSpeaker == false)
      }}
    />
  )

  // A video call is always on the speaker, so the camera takes its place.
  if (hasYourPicture && onFlipCamera != null) {
    secondButton = (
      <CallButton
        icon="refresh"
        isOnPicture={hasBigVideo}
        label={words.flip}
        onPress={onFlipCamera}
      />
    )
  }

  let line = time
  let news = ''

  if (status == 'calling') {
    line = words.calling
    news = words.calling
  }

  if (warning != null) {
    news = describeWarning(warning, person.name, words)
  }

  if (isOver) {
    line = words.ended
    news = words.ended
  }

  return (
    <View
      pointerEvents="box-none"
      style={[looks.place, style]}
      onLayout={measureRoom}
    >
      <Announcement words={news} />

      <ShrinkingRoom corner={corner} isSmall={isSmall} place={smallPlace}>
        <View
          style={[
            looks.screen,
            hasBigVideo && looks.screenWithVideo,
            { paddingTop: insets.top, paddingBottom: insets.bottom + 20 },
          ]}
        >
          {hasBigVideo && (
            <View style={looks.bigVideo}>
              {bigVideo}
              <CallShade edge="top" />
              <CallShade edge="bottom" />
            </View>
          )}

          <View style={looks.bar}>
            {isOver == false && (
              <MakeSmallButton
                isOnPicture={hasBigVideo}
                label={words.makeSmall}
                onPress={function makeSmall() {
                  changeSmall(true)
                }}
              />
            )}
          </View>

          <View style={looks.heading}>
            <Text
              accessibilityRole="header"
              numberOfLines={2}
              style={[
                looks.name,
                hasBigVideo && looks.nameOnPicture,
                hasBigVideo && looks.onPicture,
              ]}
            >
              {onOpenPerson == null && person.name}
              {onOpenPerson != null && (
                <Text
                  accessibilityRole="button"
                  style={[
                    looks.nameToPress,
                    hasBigVideo && looks.ringOnPicture,
                  ]}
                  onPress={onOpenPerson}
                >
                  {person.name}
                </Text>
              )}
            </Text>
            <Text style={[looks.line, hasBigVideo && looks.onPicture]}>
              {line}
            </Text>
            {isOver && seconds != null && (
              <Text style={looks.line}>{words.lasted(time)}</Text>
            )}
          </View>

          <View style={looks.middle}>
            {hasBigVideo == false && (
              <SpeakingFace
                flyingPictureId={flyingPictureId}
                isCalling={status == 'calling'}
                level={theirLevel}
                person={person}
              />
            )}
            {hasBigVideo == false && hasYourPicture && (
              <Text style={looks.line}>{words.theirVideoOff(person.name)}</Text>
            )}
          </View>

          {isOver == false && (
            <View style={looks.warningPlace}>
              {warning != null && (
                <WarningBar
                  isFilming={isFilming}
                  personName={person.name}
                  warning={warning}
                  words={words}
                  onMutedChange={onMutedChange}
                  onVideoChange={onVideoChange}
                />
              )}
            </View>
          )}

          {isOver == false && (
            <View style={looks.buttons}>
              {onMutedChange != null && (
                <CallButton
                  icon="microphone"
                  isCrossed={isMuted}
                  isOnPicture={hasBigVideo}
                  label={pickMuteLabel(isMuted, words)}
                  pressed={isMuted}
                  variant={pickSwitchVariant(isMuted)}
                  onPress={function toggleMuted() {
                    onMutedChange(isMuted == false)
                  }}
                />
              )}

              {secondButton}

              {onVideoChange != null && (
                <CallButton
                  icon="video"
                  isOnPicture={hasBigVideo}
                  label={words.video}
                  pressed={isFilming}
                  variant={pickSwitchVariant(isFilming)}
                  onPress={function toggleVideo() {
                    onVideoChange(isFilming == false)
                  }}
                />
              )}

              <CallButton
                icon="phone"
                isOnPicture={hasBigVideo}
                label={words.end}
                variant="end"
                onPress={onEnd}
              />
            </View>
          )}

          {isOver && (
            <View style={looks.afterwards}>
              {onCallAgain != null && (
                <ScreenButton label={words.callAgain} onPress={onCallAgain} />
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

          {hasYourPicture && room.width > 0 && (
            <YourPicture
              hasWarning={warning != null}
              insets={insets}
              room={room}
              words={words}
            >
              {yourVideo}
            </YourPicture>
          )}
        </View>
      </ShrinkingRoom>

      {isSmall && room.width > 0 && (
        <CallFloatingTile
          corner={corner}
          label={words.makeLarge(person.name)}
          moveLabel={words.moveToCorner}
          place={smallPlace}
          arrivesAfter={SMALL_ARRIVES_AFTER}
          onCornerChange={setCorner}
          onPress={function makeLarge() {
            changeSmall(false)
          }}
        >
          <SmallCall
            hasWarning={warning != null}
            isMuted={isMuted}
            line={line}
            person={person}
            picture={bigVideo}
          />
        </CallFloatingTile>
      )}
    </View>
  )
}

// Where the eye goes last when it reads the bar.
function useFirstCorner(): TileCorner {
  const isRightToLeft = useRightToLeft()

  if (isRightToLeft) {
    return 'topLeft'
  }

  return 'topRight'
}

interface YourPictureProps {
  children: ReactNode
  hasWarning: boolean
  room: TileSize
  insets: ScreenInsets
  words: CallWords
}

function YourPicture({
  children,
  hasWarning,
  room,
  insets,
  words,
}: YourPictureProps) {
  const [corner, setCorner] = useState(useFirstCorner())
  let bottom = insets.bottom + ROOM_UNDER_YOUR_PICTURE

  // Moves up by itself, so it never lies on the words.
  if (hasWarning) {
    bottom += WARNING_HEIGHT
  }

  const place: TileRoom = {
    room,
    tile: YOUR_PICTURE_SIZE,
    edges: {
      top: insets.top + ROOM_OVER_YOUR_PICTURE,
      bottom,
      side: 16,
    },
  }

  return (
    <CallFloatingTile
      corner={corner}
      label={words.yourPicture}
      moveLabel={words.moveToCorner}
      place={place}
      onCornerChange={setCorner}
    >
      {children}
    </CallFloatingTile>
  )
}

interface MakeSmallButtonProps {
  label: string
  isOnPicture: boolean
  onPress: () => void
}

function MakeSmallButton({
  label,
  isOnPicture,
  onPress,
}: MakeSmallButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  let ink = design.foreground

  if (isOnPicture) {
    ink = design.destructiveForeground
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={[looks.makeSmall, { outlineColor: ink }]}
      onPress={onPress}
    >
      <Icon color={ink} height={26} name="chevron-down" width={26} />
    </Pressable>
  )
}

function pickSwitchVariant(isOn: boolean) {
  if (isOn) {
    return 'on'
  }

  return 'quiet'
}

function pickMuteLabel(isMuted: boolean, words: CallWords) {
  if (isMuted) {
    return words.muted
  }

  return words.mute
}

// A film stands in a dark room, in light and in dark.
const DARK_ROOM = '#111113'

const YOUR_PICTURE_SIZE = { width: 104, height: 146 }
const ROOM_OVER_YOUR_PICTURE = 112
const SMALL_ARRIVES_AFTER = 170
const ROOM_UNDER_YOUR_PICTURE = 144
const WARNING_HEIGHT = 64
const TOUCH_SIDE = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    place: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
    },
    screen: {
      flex: 1,
      minHeight: 0,
      backgroundColor: design.background,
    },
    screenWithVideo: {
      backgroundColor: DARK_ROOM,
    },
    bigVideo: {
      ...StyleSheet.absoluteFill,
    },
    bar: {
      height: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    makeSmall: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heading: {
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 24,
    },
    name: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
      textAlign: 'center',
    },
    nameOnPicture: {
      fontSize: 20,
      letterSpacing: -0.3,
      lineHeight: 26,
    },
    nameToPress: {
      paddingHorizontal: 10,
      ...drawInsideRing(design.radiusMedium, 2),
    },
    ringOnPicture: {
      outlineColor: design.destructiveForeground,
    },
    onPicture: {
      color: design.destructiveForeground,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 22,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    middle: {
      flex: 1,
      minHeight: 0,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 20,
      paddingHorizontal: 24,
    },
    // Keeps its place while empty, so nothing jumps when something goes wrong.
    warningPlace: {
      width: '100%',
      maxWidth: 440,
      minHeight: 60,
      alignSelf: 'center',
      justifyContent: 'flex-end',
      marginBottom: 20,
      paddingHorizontal: 16,
    },
    buttons: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 4,
      paddingHorizontal: 8,
    },
    afterwards: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      gap: 12,
      paddingHorizontal: 24,
    },
  })

  return looks
}

prepareLooks(describeLooks)
