import { type ReactNode, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { keepBetween } from '../device/keep-between'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { ListIcon } from '../icons/single/list-glyph'
import { Text } from '../words-and-labels/text'
import { AudioPlayerChapters } from './audio-player-chapters'
import { usePlayingPosition } from './audio-player-clock'
import { PlayPauseMark, SkipMark, TrackMark } from './audio-player-marks'
import {
  type AudioChapter,
  BUTTON_GAP,
  BUTTON_SIDE,
  findChapter,
  formatPlayTime,
  needsLowerRow,
  PLAY_SIDE,
  pickNextSpeed,
  readTimeLeft,
  SIDE_REACH,
} from './audio-player-rules'
import { AudioPlayerVolume } from './audio-player-volume'
import {
  AudioPlayerWave,
  describePlace,
  PlayingDirection,
  type Scrub,
} from './audio-player-wave'
import {
  type AudioPlayerWords,
  englishAudioPlayerWords,
} from './audio-player-words'

export type { AudioChapter } from './audio-player-rules'

interface AudioPlayerProps {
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

export function AudioPlayer({
  levels,
  seconds,
  position,
  defaultPosition = 0,
  onSeek,
  playing,
  onPlayingChange,
  busy = false,
  volume = 1,
  onVolumeChange,
  speed,
  onSpeedChange,
  speeds = COMMON_SPEEDS,
  skipSeconds = 15,
  chapters = NO_CHAPTERS,
  onPrevious,
  onNext,
  disabled = false,
  style,
  words: passedWords,
}: AudioPlayerProps) {
  const words = useWords('audioPlayer', englishAudioPlayerWords, passedWords)

  const design = useDesign()
  const styles = useStyles(createStyles)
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

  function describeScrub() {
    if (scrub == null) {
      return ''
    }

    if (scrub.zoom < SEEN_ZOOM) {
      return words.scrubHint
    }

    return `${scrub.zoom.toFixed(1)}× ${words.finer}`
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

  const speedSide = (
    <View style={[styles.side, { minWidth: sideWidth }]}>
      {canChangeSpeed && (
        <SideButton
          disabled={disabled}
          label={words.speedNow(currentSpeed)}
          onPress={changeSpeed}
        >
          <Text style={styles.speed}>{currentSpeed}×</Text>
        </SideButton>
      )}
    </View>
  )
  const chaptersSide = (
    <View style={[styles.side, styles.lastSide, { minWidth: sideWidth }]}>
      {hasChapters && (
        <SideButton
          disabled={disabled}
          expanded={showsChapters}
          label={words.chapters}
          onPress={toggleChapters}
        >
          <ListIcon color={design.foreground} width={20} />
        </SideButton>
      )}
    </View>
  )
  const previousButton = onPrevious != null && (
    <TrackButton
      direction="back"
      disabled={disabled}
      label={words.previous}
      onPress={onPrevious}
    />
  )
  const nextButton = onNext != null && (
    <TrackButton
      direction="forward"
      disabled={disabled}
      label={words.next}
      onPress={onNext}
    />
  )

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View
      onLayout={rememberWidth}
      style={[styles.frame, disabled && styles.disabled, style]}
    >
      {chapter != null && (
        <Text numberOfLines={1} style={styles.chapter}>
          {chapter.title}
        </Text>
      )}

      <PlayingDirection>
        <AudioPlayerWave
          chapters={chapters}
          disabled={disabled}
          label={words.positionInRecording}
          levels={levels}
          onScrub={setScrub}
          onSeek={seek}
          playing={isHeard}
          position={shownPosition}
          scrub={scrub}
          seconds={seconds}
          valueText={valueText}
        />

        <View aria-hidden={true} style={styles.times}>
          <Text
            maxFontSizeMultiplier={MOST_TIME_GROWTH}
            style={[styles.time, scrub != null && styles.heldTime]}
          >
            {formatPlayTime(shownPosition)}
          </Text>
          <Text
            maxFontSizeMultiplier={MOST_TIME_GROWTH}
            numberOfLines={1}
            style={[styles.time, styles.scrubWords]}
          >
            {describeScrub()}
          </Text>
          <Text maxFontSizeMultiplier={MOST_TIME_GROWTH} style={styles.time}>
            -{formatPlayTime(timeLeft)}
          </Text>
        </View>
      </PlayingDirection>

      <PlayingDirection style={styles.controls}>
        {hasSides && hasLowerRow == false && speedSide}

        <View style={styles.middle}>
          {hasLowerTracks == false && previousButton}
          {canSkip && (
            <SkipButton
              direction="back"
              disabled={disabled}
              label={words.skipBackBy(skipSeconds)}
              onPress={skipBack}
              seconds={skipSeconds}
            />
          )}

          <Pressable
            accessibilityLabel={playWords}
            accessibilityRole="button"
            aria-busy={isPlaying && busy}
            disabled={disabled}
            onPress={togglePlaying}
            style={function pickPlayLook({ pressed }) {
              return [styles.play, pressed && styles.pressedPlay]
            }}
          >
            <PlayPauseMark
              color={design.primaryForeground}
              busy={busy}
              playing={isPlaying}
              side={30}
            />
          </Pressable>

          {canSkip && (
            <SkipButton
              direction="forward"
              disabled={disabled}
              label={words.skipForwardBy(skipSeconds)}
              onPress={skipForward}
              seconds={skipSeconds}
            />
          )}
          {hasLowerTracks == false && nextButton}
        </View>

        {hasSides && hasLowerRow == false && chaptersSide}
      </PlayingDirection>

      {hasLowerRow && (
        <PlayingDirection style={styles.lowerRow}>
          {speedSide}
          {hasLowerTracks && previousButton}
          {hasLowerTracks && nextButton}
          {chaptersSide}
        </PlayingDirection>
      )}

      {onVolumeChange != null && (
        <AudioPlayerVolume
          disabled={disabled}
          label={words.volume}
          muteLabel={words.mute}
          onVolumeChange={onVolumeChange}
          unmuteLabel={words.unmute}
          volume={volume}
        />
      )}

      {showsChapters && (
        <AudioPlayerChapters
          chapters={chapters}
          currentId={chapter?.id}
          disabled={disabled}
          onSeek={seek}
        />
      )}
    </View>
  )
}

interface SideButtonProps {
  label: string
  disabled: boolean
  expanded?: boolean
  onPress: () => void
  children: ReactNode
}

function SideButton({
  label,
  disabled,
  expanded,
  onPress,
  children,
}: SideButtonProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={expanded}
      disabled={disabled}
      onPress={onPress}
      style={function pickSideLook({ pressed }) {
        return [
          styles.sideButton,
          expanded == true && styles.openSideButton,
          pressed && styles.pressed,
        ]
      }}
    >
      {children}
    </Pressable>
  )
}

interface MoveButtonProps {
  direction: 'back' | 'forward'
  label: string
  disabled: boolean
  onPress: () => void
}

function TrackButton({ direction, label, disabled, onPress }: MoveButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={function pickTrackLook({ pressed }) {
        return [styles.moveButton, pressed && styles.pressed]
      }}
    >
      <TrackMark color={design.foreground} direction={direction} side={26} />
    </Pressable>
  )
}

interface SkipButtonProps extends MoveButtonProps {
  seconds: number
}

// The ring turns with every press, the way the time does.
function SkipButton({
  direction,
  label,
  disabled,
  onPress,
  seconds,
}: SkipButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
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
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={pressAndTurn}
      style={function pickSkipLook({ pressed }) {
        return [styles.moveButton, pressed && styles.pressed]
      }}
    >
      <Animated.View style={{ transform: [{ rotate }] }}>
        <SkipMark color={design.foreground} direction={direction} side={32} />
      </Animated.View>
      {/* Part of the drawing, so it keeps the size of the ring around it. */}
      <Text allowFontScaling={false} style={styles.skipSeconds}>
        {seconds}
      </Text>
    </Pressable>
  )
}

const COMMON_SPEEDS = [1, 1.25, 1.5, 2]
const NO_CHAPTERS: readonly AudioChapter[] = []
const SEEN_ZOOM = 1.15
// Both times and the words between them share one line.
const MOST_TIME_GROWTH = 1.4

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    chapter: {
      marginBottom: 8,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    times: {
      minHeight: 20,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 4,
    },
    scrubWords: {
      flex: 1,
      textAlign: 'center',
    },
    time: {
      color: design.mutedForeground,
      fontSize: 12.5,
      fontVariant: ['tabular-nums'],
    },
    heldTime: {
      color: design.foreground,
      fontWeight: '600',
    },
    controls: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 12,
      marginBottom: 4,
    },
    lowerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 4,
    },
    // The buttons reach past the edge, so their drawings line up with the wave.
    side: {
      alignItems: 'flex-start',
      marginHorizontal: -SIDE_REACH,
    },
    lastSide: {
      alignItems: 'flex-end',
    },
    sideButton: {
      minWidth: BUTTON_SIDE,
      minHeight: BUTTON_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      userSelect: 'none',
    },
    openSideButton: {
      backgroundColor: design.secondary,
    },
    speed: {
      color: design.foreground,
      fontSize: design.labelSize - 1,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    middle: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: BUTTON_GAP,
    },
    play: {
      width: PLAY_SIDE,
      height: PLAY_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: PLAY_SIDE / 2,
      backgroundColor: design.primary,
    },
    pressedPlay: {
      transform: [{ scale: 0.94 }],
    },
    moveButton: {
      width: BUTTON_SIDE,
      height: BUTTON_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BUTTON_SIDE / 2,
    },
    pressed: {
      opacity: 0.55,
    },
    skipSeconds: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      color: design.foreground,
      fontSize: 10.5,
      fontWeight: '700',
      lineHeight: 45,
      userSelect: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
