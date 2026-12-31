import { type ReactNode, useEffect, useState } from 'react'
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { Icon, type IconName } from '../../icons/icon/icon'
import { FlyingPicture } from '../../media/flying-picture/flying-picture'
import { Entrance } from '../../motion/entrance/entrance'
import { Avatar, AvatarImage, pickAvatarSize } from '../../people/avatar/avatar'
import type { DrawnPerson } from '../../people/people-description'
import { Text } from '../../words-and-labels/text/text'
import { CallRings } from '../call-rings/call-rings'
import {
  type CallWarning,
  placeInCorner,
  type TileCorner,
  type TileRoom,
} from '../call-rules'
import type { CallWords } from './words'

export interface CallPerson {
  name: string
  photo?: string | undefined
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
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
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const [isGone, setIsGone] = useState(isSmall)
  const smallness = useAnimatedValue(Number(isSmall))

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
        styles.room,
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
  flyingPictureId: string | undefined
}

// The ring grows with their voice, so a quiet moment and a dead line don't look
// the same.
export function SpeakingFace({
  person,
  isCalling,
  level,
  flyingPictureId,
}: SpeakingFaceProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const timeScale = useTimeScale()
  const loudness = useAnimatedValue(level)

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
    <View aria-hidden={true} style={styles.facePlace}>
      {isCalling && <CallRings color={design.foreground} side={FACE_SIDE} />}
      {isCalling == false && (
        <Animated.View style={[styles.voiceRing, { transform: [{ scale }] }]} />
      )}

      <View style={styles.face}>
        <FlyingPicture id={flyingPictureId} side={pickAvatarSize('xl', design)}>
          <Avatar
            entrance="none"
            name={person.name}
            person={person.person}
            size="xl"
          >
            {person.photo != null && <AvatarImage src={person.photo} />}
          </Avatar>
        </FlyingPicture>
      </View>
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
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Entrance key={warning} preset="rise">
      <View style={styles.warning}>
        <Icon
          color={design.foreground}
          height={20}
          name={warningIcons[warning]}
          width={20}
        />

        <View style={styles.warningWords}>
          <Text style={styles.warningTitle}>
            {describeWarning(warning, personName, words)}
          </Text>
          {warning == 'lost' && (
            <Text style={styles.warningLine}>{words.lostLine}</Text>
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
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.warningButton}
      onPress={onPress}
    >
      <Text style={styles.warningButtonLabel}>{label}</Text>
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
  const styles = useStyles(createStyles)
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
      <View style={styles.smallVideo}>
        <View style={styles.smallPicture}>{picture}</View>
        <View style={styles.smallTimePlate}>
          {stateIcon != null && (
            <Icon
              color={design.destructiveForeground}
              height={14}
              name={stateIcon}
              width={14}
            />
          )}
          <Text numberOfLines={1} style={styles.smallTimeOnPicture}>
            {line}
          </Text>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.smallVoice}>
      <Avatar
        blinks={false}
        entrance="none"
        name={person.name}
        person={person.person}
        size="lg"
      >
        {person.photo != null && <AvatarImage src={person.photo} />}
      </Avatar>
      <View style={styles.smallWords}>
        <Text numberOfLines={1} style={styles.smallName}>
          {person.name}
        </Text>
        <Text numberOfLines={1} style={styles.smallTime}>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    room: {
      flex: 1,
      minHeight: 0,
    },
    facePlace: {
      minHeight: FACE_SIDE + 40,
      alignItems: 'center',
      justifyContent: 'center',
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

  return styles
}

prepareStyles(createStyles)
