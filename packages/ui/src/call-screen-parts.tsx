import { type ReactNode, useEffect, useState } from 'react'
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native'
import { Avatar, AvatarImage, pickAvatarSize } from './avatar'
import { CallRings } from './call-rings'
import {
  type CallWarning,
  placeInCorner,
  type TileCorner,
  type TileRoom,
} from './call-rules'
import type { CallWords } from './call-screen-words'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance } from './entrance'
import { Icon, type IconName } from './icon'
import { canUseNativeDriver } from './native-driver'
import { Text } from './text'
import { useTimeScale } from './use-reduced-motion'

export interface CallPerson {
  name: string
  photo?: string | undefined
  // Your own picture in the circle instead of a photo, such as PersonDrawing.
  portrait?: ReactNode
}

interface ShrinkingRoomProps {
  children: ReactNode
  isSmall: boolean
  // Where the small call will stand.
  place: TileRoom
  corner: TileCorner
}

// The whole call flies into its small window and out of it again, so people see
// where it went.
export function ShrinkingRoom({
  children,
  isSmall,
  place,
  corner,
}: ShrinkingRoomProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const [isGone, setIsGone] = useState(isSmall)
  const [smallness] = useState(function createSmallness() {
    return new Animated.Value(Number(isSmall))
  })

  if (isGone && isSmall == false) {
    setIsGone(false)
  }

  useEffect(
    function changeSize() {
      const changing = Animated.timing(smallness, {
        toValue: Number(isSmall),
        duration: SHRINK_MILLISECONDS * timeScale,
        easing: Easing.bezier(0.3, 0, 0.1, 1),
        useNativeDriver: canUseNativeDriver(),
      })

      changing.start(function takeAway({ finished }) {
        if (finished) {
          setIsGone(isSmall)
        }
      })
    },
    [isSmall, smallness, timeScale],
  )

  if (isGone && isSmall) {
    return null
  }

  const { room, tile } = place
  const goal = placeInCorner(corner, place)
  let smallScale = 1

  if (room.width > 0) {
    smallScale = tile.width / room.width
  }

  function move(from: number, to: number) {
    return smallness.interpolate({
      inputRange: [0, 1],
      outputRange: [from, to],
    })
  }

  const opacity = smallness.interpolate({
    inputRange: [0, 0.92, 1],
    outputRange: [1, 1, 0],
  })

  return (
    <Animated.View
      style={[
        looks.room,
        {
          opacity,
          transform: [
            {
              translateX: move(0, goal.x + tile.width / 2 - room.width / 2),
            },
            {
              translateY: move(0, goal.y + tile.height / 2 - room.height / 2),
            },
            { scale: move(1, smallScale) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}

interface SpeakingFaceProps {
  person: CallPerson
  isCalling: boolean
  level: number
}

// The ring grows with their voice, so a quiet moment and a dead line don't look
// the same.
export function SpeakingFace({ person, isCalling, level }: SpeakingFaceProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const timeScale = useTimeScale()
  const [loudness] = useState(function createLoudness() {
    return new Animated.Value(level)
  })

  useEffect(
    function followVoice() {
      Animated.timing(loudness, {
        toValue: level,
        duration: VOICE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [level, loudness, timeScale],
  )

  const scale = loudness.interpolate({
    inputRange: [0, 1],
    outputRange: [1, LOUDEST_RING],
    extrapolate: 'clamp',
  })

  return (
    <View aria-hidden={true} style={looks.facePlace}>
      {isCalling && <CallRings color={design.foreground} side={FACE_SIDE} />}
      {isCalling == false && (
        <Animated.View style={[looks.voiceRing, { transform: [{ scale }] }]} />
      )}

      {person.portrait != null && (
        <View style={looks.portrait}>{person.portrait}</View>
      )}

      {person.portrait == null && (
        <View style={looks.face}>
          <Avatar entrance="none" name={person.name} size="xl">
            {person.photo != null && <AvatarImage src={person.photo} />}
          </Avatar>
        </View>
      )}
    </View>
  )
}

interface WarningBarProps {
  warning: CallWarning
  personName: string
  isFilming: boolean
  words: CallWords
  onMutedChange: ((muted: boolean) => void) | undefined
  onVideoChange: ((video: boolean) => void) | undefined
}

const warningIcons: Record<CallWarning, IconName> = {
  lost: 'refresh',
  talkingWhileMuted: 'microphone',
  weak: 'wifi',
  theirsWeak: 'wifi',
}

// Says what is wrong, whose side it is on, and what helps right now.
export function WarningBar({
  warning,
  personName,
  isFilming,
  words,
  onMutedChange,
  onVideoChange,
}: WarningBarProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <Entrance key={warning} preset="rise">
      <View style={looks.warning}>
        <Icon
          color={design.foreground}
          height={20}
          name={warningIcons[warning]}
          width={20}
        />

        <View style={looks.warningWords}>
          <Text style={looks.warningTitle}>
            {describeWarning(warning, personName, words)}
          </Text>
          {warning == 'lost' && (
            <Text style={looks.warningLine}>{words.lostLine}</Text>
          )}
        </View>

        {warning == 'talkingWhileMuted' && onMutedChange != null && (
          <WarningButton
            label={words.unmute}
            onPress={function unmute() {
              onMutedChange(false)
            }}
          />
        )}
        {warning == 'weak' && isFilming && onVideoChange != null && (
          <WarningButton
            label={words.turnOffVideo}
            onPress={function turnOffVideo() {
              onVideoChange(false)
            }}
          />
        )}
      </View>
    </Entrance>
  )
}

interface WarningButtonProps {
  label: string
  onPress: () => void
}

function WarningButton({ label, onPress }: WarningButtonProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={looks.warningButton}
      onPress={onPress}
    >
      <Text style={looks.warningButtonLabel}>{label}</Text>
    </Pressable>
  )
}

export function describeWarning(
  warning: CallWarning,
  personName: string,
  words: CallWords,
) {
  switch (warning) {
    case 'lost':
      return words.lost

    case 'talkingWhileMuted':
      return words.talkingWhileMuted(personName)

    case 'weak':
      return words.weak

    case 'theirsWeak':
      return words.theirsWeak(personName)
  }
}

interface SmallCallProps {
  person: CallPerson
  // The time, or what the call is doing.
  line: string
  isMuted: boolean
  hasWarning: boolean
  // Their video, while there is one.
  picture: ReactNode
}

export function SmallCall({
  person,
  line,
  isMuted,
  hasWarning,
  picture,
}: SmallCallProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  let stateIcon: IconName | null = null

  if (isMuted) {
    stateIcon = 'mute'
  }

  if (hasWarning) {
    stateIcon = 'warning'
  }

  if (picture != null) {
    return (
      <View style={looks.smallVideo}>
        <View style={looks.smallPicture}>{picture}</View>
        <View style={looks.smallTimePlate}>
          {stateIcon != null && (
            <Icon
              color={design.destructiveForeground}
              height={14}
              name={stateIcon}
              width={14}
            />
          )}
          <Text numberOfLines={1} style={looks.smallTimeOnPicture}>
            {line}
          </Text>
        </View>
      </View>
    )
  }

  return (
    <View style={looks.smallVoice}>
      {person.portrait != null && (
        <View style={looks.smallPortrait}>{person.portrait}</View>
      )}

      {person.portrait == null && (
        <Avatar blinks={false} entrance="none" name={person.name} size="lg">
          {person.photo != null && <AvatarImage src={person.photo} />}
        </Avatar>
      )}
      <View style={looks.smallWords}>
        <Text numberOfLines={1} style={looks.smallName}>
          {person.name}
        </Text>
        <Text numberOfLines={1} style={looks.smallTime}>
          {line}
        </Text>
      </View>
      {stateIcon != null && (
        <Icon
          color={design.foreground}
          height={18}
          name={stateIcon}
          width={18}
        />
      )}
    </View>
  )
}

export function pickSmallSize(hasPicture: boolean) {
  if (hasPicture) {
    return { width: 116, height: 164 }
  }

  return { width: 188, height: 64 }
}

const FACE_SIDE = 128
const LOUDEST_RING = 1.5
const VOICE_MILLISECONDS = 120
const SHRINK_MILLISECONDS = 340

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    room: {
      flex: 1,
      minHeight: 0,
    },
    facePlace: {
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
    smallPortrait: {
      width: pickAvatarSize('lg', design),
      height: pickAvatarSize('lg', design),
      overflow: 'hidden',
      borderRadius: pickAvatarSize('lg', design) / 2,
    },
    face: {
      transform: [{ scale: FACE_SIDE / pickAvatarSize('xl', design) }],
    },
    voiceRing: {
      position: 'absolute',
      width: FACE_SIDE,
      height: FACE_SIDE,
      borderRadius: FACE_SIDE / 2,
      backgroundColor: design.secondary,
    },
    warning: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 6,
      paddingStart: 16,
      paddingEnd: 8,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    warningWords: {
      flex: 1,
      minWidth: 0,
    },
    warningTitle: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 20,
    },
    warningLine: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    warningButton: {
      minWidth: 44,
      minHeight: 44,
      maxWidth: '45%',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.primary,
    },
    warningButtonLabel: {
      color: design.primaryForeground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 18,
      textAlign: 'center',
    },
    smallVoice: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 18,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    smallWords: {
      flex: 1,
      minWidth: 0,
    },
    smallName: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    smallTime: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    smallVideo: {
      flex: 1,
    },
    smallPicture: {
      ...StyleSheet.absoluteFill,
    },
    smallTimePlate: {
      marginTop: 'auto',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      paddingVertical: 4,
      paddingHorizontal: 6,
      backgroundColor: design.scrim,
    },
    smallTimeOnPicture: {
      color: design.destructiveForeground,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

prepareLooks(describeLooks)
