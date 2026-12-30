// How the audio player works. How it looks is in audio-player.tsx.
import { type ReactNode, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { keepBetween } from '../device/keep-between'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { usePlayingPosition } from './audio-player-clock'
import {
  type AudioChapter,
  BUTTON_SIDE,
  findChapter,
  needsLowerRow,
  pickNextSpeed,
  readTimeLeft,
} from './audio-player-rules'
import { describePlace, type Scrub } from './audio-player-wave'
import {
  type AudioPlayerWords,
  englishAudioPlayerWords,
} from './audio-player-words'

export interface AudioPlayerProps {
  levels: readonly number[]
  seconds: number
  position?: number
  defaultPosition?: number
  onSeek?: (seconds: number) => void
  playing?: boolean
  onPlayingChange?: (playing: boolean) => void
  // Play was pressed, and the sound is still on its way.
  busy?: boolean
  // From 0, muted, to 1. Shown only together with onVolumeChange.
  volume?: number
  onVolumeChange?: (volume: number) => void
  speed?: number
  onSpeedChange?: (speed: number) => void
  speeds?: readonly number[]
  skipSeconds?: number
  chapters?: readonly AudioChapter[]
  onPrevious?: () => void
  onNext?: () => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  words?: SomeWords<AudioPlayerWords>
}

const COMMON_SPEEDS = [1, 1.25, 1.5, 2]
const NO_CHAPTERS: readonly AudioChapter[] = []
const SEEN_ZOOM = 1.15

// Everything the player knows and does. The file of the player decides where
// each of these lies.
export function useAudioPlayer({
  seconds,
  position,
  defaultPosition = 0,
  onSeek,
  playing,
  onPlayingChange,
  busy = false,
  speed,
  onSpeedChange,
  speeds = COMMON_SPEEDS,
  skipSeconds = 15,
  chapters = NO_CHAPTERS,
  onPrevious,
  onNext,
  words: passedWords,
}: AudioPlayerProps) {
  const words = useWords('audioPlayer', englishAudioPlayerWords, passedWords)
  const [isPlaying, changePlaying] = useOwnValue(
    playing,
    false,
    onPlayingChange,
  )
  const [currentSpeed, setCurrentSpeed] = useOwnValue(speed, 1, onSpeedChange)
  const [scrub, setScrub] = useState<Scrub | null>(null)
  const [showsChapters, setShowsChapters] = useState(false)
  const [width, setWidth] = useState(0)
  const { fontScale } = useWindowDimensions()

  const isHeard = isPlaying && busy == false

  const { shown, moveTo } = usePlayingPosition({
    position,
    defaultPosition,
    playing: isHeard,
    seconds,
    speed: currentSpeed,
    updatesPerSecond: 20,
    onEnd: function stopAtTheEnd() {
      changePlaying(false)
    },
  })

  const shownPosition = keepBetween(scrub?.position ?? shown, 0, seconds)
  const chapter = findChapter(chapters, shownPosition)
  const timeLeft = readTimeLeft({
    seconds,
    position: shownPosition,
    speed: currentSpeed,
  })

  function seek(wanted: number) {
    const next = keepBetween(wanted, 0, seconds)

    moveTo(next)

    if (onSeek != null) {
      onSeek(next)
    }
  }

  function togglePlaying() {
    const isAtEnd = shownPosition >= seconds

    if (isPlaying == false && isAtEnd) {
      seek(0)
    }

    changePlaying(isPlaying == false)
  }

  function changeSpeed() {
    const next = pickNextSpeed(speeds, currentSpeed)

    setCurrentSpeed(next)
  }

  function skipBack() {
    seek(shownPosition - skipSeconds)
  }

  function skipForward() {
    seek(shownPosition + skipSeconds)
  }

  function toggleChapters() {
    setShowsChapters(showsChapters == false)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  let scrubWords = ''

  if (scrub != null && scrub.zoom < SEEN_ZOOM) {
    scrubWords = words.scrubHint
  }

  if (scrub != null && scrub.zoom >= SEEN_ZOOM) {
    scrubWords = `${scrub.zoom.toFixed(1)}× ${words.finer}`
  }

  let playWords = words.play
  let valueText = describePlace(shownPosition, seconds)

  if (isPlaying) {
    playWords = words.pause
  }

  if (chapter != null) {
    valueText = `${valueText}, ${chapter.title}`
  }

  const canSkip = skipSeconds > 0
  const canChangeSpeed = speeds.length > 1
  const hasChapters = chapters.length > 0
  const hasSides = canChangeSpeed || hasChapters
  const hasTracks = onPrevious != null || onNext != null

  const moveButtonCount =
    Number(onPrevious != null) + Number(onNext != null) + Number(canSkip) * 2
  const sideWidth = BUTTON_SIDE * Math.max(fontScale, 1)
  const hasLowerRow = needsLowerRow({ width, moveButtonCount, sideWidth })
  const hasLowerTracks = hasLowerRow && canSkip && hasTracks

  return {
    words,
    isPlaying,
    isHeard,
    currentSpeed,
    skipSeconds,
    chapters,
    chapter,
    scrub,
    setScrub,
    scrubWords,
    valueText,
    playWords,
    shownPosition,
    timeLeft,
    seek,
    togglePlaying,
    changeSpeed,
    skipBack,
    skipForward,
    showsChapters,
    toggleChapters,
    canSkip,
    canChangeSpeed,
    hasChapters,
    hasSides,
    hasLowerRow,
    hasLowerTracks,
    sideWidth,
    rememberWidth,
  }
}

interface AudioButtonProps {
  label: string
  disabled: boolean
  expanded?: boolean
  busy?: boolean
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function AudioButton({
  label,
  disabled,
  expanded,
  busy,
  onPress,
  style,
  pressedStyle,
  children,
}: AudioButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-busy={busy}
      aria-expanded={expanded}
      disabled={disabled}
      onPress={onPress}
      style={function pickButtonLook({ pressed }) {
        return [style, pressed && pressedStyle]
      }}
    >
      {children}
    </Pressable>
  )
}

interface TurningButtonProps {
  direction: 'back' | 'forward'
  label: string
  disabled: boolean
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  // What turns with a press.
  ring: ReactNode
  // What stays still in front of the ring.
  children: ReactNode
}

// The ring turns with every press, the way the time does.
export function TurningButton({
  direction,
  label,
  disabled,
  onPress,
  style,
  pressedStyle,
  ring,
  children,
}: TurningButtonProps) {
  const isMotionReduced = useReducedMotion()
  const turn = useAnimatedValue(0)

  let turnedDegrees = '50deg'

  if (direction == 'back') {
    turnedDegrees = '-50deg'
  }

  const rotate = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', turnedDegrees],
  })

  function pressAndTurn() {
    onPress()

    if (isMotionReduced) {
      return
    }

    turn.setValue(1)
    Animated.spring(turn, {
      toValue: 0,
      speed: 14,
      bounciness: 9,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  return (
    <AudioButton
      label={label}
      disabled={disabled}
      onPress={pressAndTurn}
      style={style}
      pressedStyle={pressedStyle}
    >
      <Animated.View style={{ transform: [{ rotate }] }}>{ring}</Animated.View>
      {children}
    </AudioButton>
  )
}
