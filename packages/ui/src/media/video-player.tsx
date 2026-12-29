import { type ReactNode, useState } from 'react'
import {
  type GestureResponderEvent,
  Image,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { writeDuration } from '../dates-and-times/duration-text'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SomeWords, WordsOfControls } from '../design/language'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { AspectRatio } from '../layout/aspect-ratio'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { LoadingMark } from './audio-player-marks'
import { PlayButton, type PlayMarkKind } from './play-button'
import {
  type SeekDirection,
  type VideoClock,
  type VideoPreload,
  VideoSurface,
  type VideoSurfaceProps,
  type VolumeDirection,
} from './video-surface'

export type { VideoSurfaceProps } from './video-surface'

const englishWords = {
  // Only heard, with a screen reader.
  play: 'Play',
  mute: 'Mute',
  unmute: 'Unmute',
  seek: 'Seek',
  volume: 'Volume',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    videoPlayer: typeof englishWords
  }
}

type PlaybackRate = 1 | 1.5 | 2
type VideoPlayerSize = 'sm' | 'md' | 'lg'

interface TrackPress {
  locationX: number
  offsetX?: number
}

interface VideoPlayerProps {
  videoUrl: string
  size?: VideoPlayerSize
  thumbnailUrl?: string
  showThumbnailOverlay?: boolean
  // How long the film is, for a film that loads nothing before the first press.
  seconds?: number
  preload?: VideoPreload
  // Your own player in place of the browser's, such as expo-video on a phone.
  renderVideo?: (surface: VideoSurfaceProps) => ReactNode
  words?: SomeWords<WordsOfControls['videoPlayer']>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function SpeakerMark({ isMuted }: { isMuted: boolean }) {
  const design = useDesign()

  return (
    <Svg height={barIconSide} viewBox="0 0 16 16" width={barIconSide}>
      <Path
        d="M2 6 H5 L9 3 V13 L5 10 H2 Z"
        fill={design.destructiveForeground}
      />
      <MuteSlash isMuted={isMuted} />
    </Svg>
  )
}

function MuteSlash({ isMuted }: { isMuted: boolean }) {
  const design = useDesign()

  if (isMuted == false) {
    return null
  }

  return (
    <Path
      d="M11 5 L15 11"
      fill="none"
      stroke={design.destructiveForeground}
      strokeWidth={1.5}
    />
  )
}

function VolumeMark({ volume }: { volume: number }) {
  const design = useDesign()
  const litBars = readLitVolumeBars(volume)
  const shortOpacity = pickVolumeBarOpacity(litBars >= 1)
  const middleOpacity = pickVolumeBarOpacity(litBars >= 2)
  const tallOpacity = pickVolumeBarOpacity(litBars >= 3)

  return (
    <Svg height={barIconSide} viewBox="0 0 16 16" width={barIconSide}>
      <Path
        d="M2 10 H5 V14 H2 Z"
        fill={design.destructiveForeground}
        opacity={shortOpacity}
      />
      <Path
        d="M6.5 6 H9.5 V14 H6.5 Z"
        fill={design.destructiveForeground}
        opacity={middleOpacity}
      />
      <Path
        d="M11 2 H14 V14 H11 Z"
        fill={design.destructiveForeground}
        opacity={tallOpacity}
      />
    </Svg>
  )
}

function readLitVolumeBars(volume: number): number {
  if (volume > 0.5) {
    return 3
  }

  if (volume > 0) {
    return 2
  }

  return 0
}

function pickVolumeBarOpacity(isLit: boolean): number {
  if (isLit) {
    return 1
  }

  return 0.35
}

function FullscreenMark() {
  const design = useDesign()

  return (
    <Svg height={barIconSide} viewBox="0 0 16 16" width={barIconSide}>
      <Path
        d="M1 6 V1 H6 M10 1 H15 V6 M15 10 V15 H10 M6 15 H1 V10"
        fill="none"
        stroke={design.destructiveForeground}
        strokeWidth={1.5}
      />
    </Svg>
  )
}

function PosterImage({ thumbnailUrl }: { thumbnailUrl: string | null }) {
  const looks = useLooks(describeLooks)
  const isMissing = thumbnailUrl == null

  if (isMissing) {
    return null
  }

  return (
    <Image
      resizeMode="cover"
      source={{ uri: thumbnailUrl }}
      style={looks.posterImage}
    />
  )
}

function PosterVeil({ isVisible }: { isVisible: boolean }) {
  const looks = useLooks(describeLooks)

  if (isVisible == false) {
    return null
  }

  return <View style={looks.veil} />
}

function Poster({
  isVisible,
  onPlay,
  showVeil,
  size,
  thumbnailUrl,
  words: ownWords,
}: {
  words: SomeWords<WordsOfControls['videoPlayer']> | undefined
  isVisible: boolean
  onPlay: () => void
  showVeil: boolean
  size: VideoPlayerSize
  thumbnailUrl: string | null
}) {
  const looks = useLooks(describeLooks)
  const words = useWords('videoPlayer', englishWords, ownWords)

  if (isVisible == false) {
    return null
  }

  const posterLook = pickPosterLook(size, looks)

  return (
    <Pressable
      accessibilityLabel={words.play}
      accessibilityRole="button"
      style={posterLook}
      onPress={onPlay}
    >
      <PosterImage thumbnailUrl={thumbnailUrl} />
      <PosterVeil isVisible={showVeil} />
      <PlayButton mark="play" size="lg" />
    </Pressable>
  )
}

function ClockWords({
  isVisible,
  seconds,
}: {
  isVisible: boolean
  seconds: number
}) {
  const looks = useLooks(describeLooks)

  if (isVisible == false) {
    return null
  }

  return <Text style={looks.time}>{readClockLabel(seconds)}</Text>
}

function ProgressTrack({
  durationSeconds,
  isVisible,
  ratio,
  trackWidth,
  onSeek,
  onTrackWidth,
  words: ownWords,
}: {
  words: SomeWords<WordsOfControls['videoPlayer']> | undefined
  durationSeconds: number
  isVisible: boolean
  ratio: number
  trackWidth: number
  onSeek: (seconds: number) => void
  onTrackWidth: (width: number) => void
}) {
  const looks = useLooks(describeLooks)
  const words = useWords('videoPlayer', englishWords, ownWords)

  if (isVisible == false) {
    return null
  }

  function handleTrackPress(event: GestureResponderEvent) {
    const press: TrackPress = event.nativeEvent
    let pressedX = press.locationX

    // On the web a press is a mouse click, which has offsetX and no locationX.
    if (press.offsetX != null) {
      pressedX = press.offsetX
    }

    const nextSeconds = readSeekSeconds({
      durationSeconds,
      locationX: pressedX,
      trackWidth,
    })

    onSeek(nextSeconds)
  }

  function handleTrackLayout(event: LayoutChangeEvent) {
    onTrackWidth(event.nativeEvent.layout.width)
  }

  const fillSide = readFillSide(ratio, trackWidth)

  return (
    <Pressable
      accessibilityLabel={words.seek}
      accessibilityRole="button"
      style={looks.trackHit}
      onLayout={handleTrackLayout}
      onPress={handleTrackPress}
    >
      <View pointerEvents="none" style={looks.track}>
        <View style={[looks.fill, { width: fillSide }]} />
      </View>
    </Pressable>
  )
}

function VolumeButton({
  isVisible,
  onPress,
  volume,
  words: ownWords,
}: {
  words: SomeWords<WordsOfControls['videoPlayer']> | undefined
  isVisible: boolean
  onPress: () => void
  volume: number
}) {
  const looks = useLooks(describeLooks)
  const words = useWords('videoPlayer', englishWords, ownWords)

  if (isVisible == false) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={words.volume}
      accessibilityRole="button"
      style={looks.barButton}
      onPress={onPress}
    >
      <VolumeMark volume={volume} />
    </Pressable>
  )
}

function SpeedButton({
  isVisible,
  onPress,
  rate,
}: {
  isVisible: boolean
  onPress: () => void
  rate: PlaybackRate
}) {
  const looks = useLooks(describeLooks)

  if (isVisible == false) {
    return null
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={looks.barButton}
      onPress={onPress}
    >
      <Text style={looks.speed}>{readSpeedLabel(rate)}</Text>
    </Pressable>
  )
}

function ControlBar({
  currentSeconds,
  durationSeconds,
  hasPlayButton,
  isMuted,
  isPlaying,
  onFullscreen,
  onMute,
  onPlay,
  onSeek,
  onSpeed,
  onTrackWidth,
  onVolume,
  playbackRate,
  size,
  trackWidth,
  volume,
  words: ownWords,
}: {
  words: SomeWords<WordsOfControls['videoPlayer']> | undefined
  volume: number
  currentSeconds: number
  durationSeconds: number
  hasPlayButton: boolean
  isMuted: boolean
  isPlaying: boolean
  onFullscreen: () => void
  onMute: () => void
  onPlay: () => void
  onSeek: (seconds: number) => void
  onSpeed: () => void
  onTrackWidth: (width: number) => void
  onVolume: () => void
  playbackRate: PlaybackRate
  size: VideoPlayerSize
  trackWidth: number
}) {
  const looks = useLooks(describeLooks)
  const words = useWords('videoPlayer', englishWords, ownWords)
  const showsTime = readShowsTime(size)
  let muteLabel = words.mute

  if (isMuted) {
    muteLabel = words.unmute
  }

  const showsVolume = readShowsVolume(size)
  const mark = readPlayMark(isPlaying)
  const ratio = readProgressRatio(currentSeconds, durationSeconds)
  const isLengthKnown = Number.isFinite(durationSeconds) && durationSeconds > 0
  const showsLength = showsTime && isLengthKnown

  const playButton = hasPlayButton && (
    <PlayButton
      mark={mark}
      size="sm"
      words={{ play: ownWords?.play }}
      onPress={onPlay}
    />
  )

  const seekLine = (
    <>
      <ClockWords isVisible={showsTime} seconds={currentSeconds} />
      <ProgressTrack
        durationSeconds={durationSeconds}
        isVisible={showsTime}
        ratio={ratio}
        trackWidth={trackWidth}
        words={ownWords}
        onSeek={onSeek}
        onTrackWidth={onTrackWidth}
      />
      <ClockWords isVisible={showsLength} seconds={durationSeconds} />
    </>
  )

  const endButtons = (
    <>
      <Pressable
        accessibilityLabel={muteLabel}
        accessibilityRole="button"
        style={looks.barButton}
        onPress={onMute}
      >
        <SpeakerMark isMuted={isMuted} />
      </Pressable>
      <VolumeButton
        isVisible={showsVolume}
        volume={volume}
        words={ownWords}
        onPress={onVolume}
      />
      <SpeedButton
        isVisible={showsVolume}
        rate={playbackRate}
        onPress={onSpeed}
      />
      <Pressable
        accessibilityRole="button"
        style={looks.barButton}
        onPress={onFullscreen}
      >
        <FullscreenMark />
      </Pressable>
    </>
  )

  // The large player has too many buttons to share a row with the seek line.
  if (size == 'lg') {
    return (
      <View style={[looks.bar, looks.tallBar]}>
        <View pointerEvents="none" style={looks.barVeil} />
        <View style={looks.barRow}>{seekLine}</View>
        <View style={looks.barRow}>
          {playButton}
          <View style={looks.barSpace} />
          {endButtons}
        </View>
      </View>
    )
  }

  return (
    <View style={looks.bar}>
      <View pointerEvents="none" style={looks.barVeil} />
      {playButton}
      {seekLine}
      {endButtons}
    </View>
  )
}

export function VideoPlayer({
  showThumbnailOverlay = false,
  size = 'md',
  thumbnailUrl,
  videoUrl,
  seconds = 0,
  preload = 'metadata',
  renderVideo,
  words: ownWords,
  style,
  entrance,
}: VideoPlayerProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [hasEnded, setHasEnded] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [playbackRate, setPlaybackRate] = useState<PlaybackRate>(1)
  const [currentSeconds, setCurrentSeconds] = useState(0)
  const [durationSeconds, setDurationSeconds] = useState(seconds)
  const [seekSeconds, setSeekSeconds] = useState(0)
  const [seekToken, setSeekToken] = useState(0)
  const [fullscreenAsk, setFullscreenAsk] = useState(0)
  const [trackWidth, setTrackWidth] = useState(0)
  const posterUrl = thumbnailUrl ?? null
  const showsPoster = readShowsPoster(hasStarted, hasEnded)

  function handlePlayPress() {
    const willPlay = isPlaying == false

    if (willPlay) {
      setHasStarted(true)
      setHasEnded(false)
    }

    setIsPlaying(willPlay)
  }

  function handleMutePress() {
    const willMute = isMuted == false

    setIsMuted(willMute)
  }

  function handleVolumePress() {
    const nextVolume = readPressedVolume(volume)

    setVolume(nextVolume)
  }

  function handleSpeedPress() {
    const nextRate = readNextPlaybackRate(playbackRate)

    setPlaybackRate(nextRate)
  }

  function handleFullscreenPress() {
    setFullscreenAsk(function bumpAsk(seen) {
      return seen + 1
    })
  }

  function handleEnded() {
    setIsPlaying(false)
    setHasEnded(true)
  }

  function handlePlayFailed() {
    setIsPlaying(false)
    setIsLoading(false)
  }

  function handlePaused() {
    setIsPlaying(false)
  }

  function handleTime(clock: VideoClock) {
    setCurrentSeconds(clock.currentSeconds)

    if (Number.isFinite(clock.durationSeconds) && clock.durationSeconds > 0) {
      setDurationSeconds(clock.durationSeconds)
    }
  }

  function handleSeek(wantedSeconds: number) {
    setSeekSeconds(wantedSeconds)
    setCurrentSeconds(wantedSeconds)
    setSeekToken(function bumpSeek(seen) {
      return seen + 1
    })
  }

  function handleVolumeStep(direction: VolumeDirection) {
    const nextVolume = readSteppedVolume(volume, direction)

    setVolume(nextVolume)
  }

  function handleSeekStep(direction: SeekDirection) {
    const nextSeconds = readSteppedSeconds({
      currentSeconds,
      direction,
      durationSeconds,
    })

    handleSeek(nextSeconds)
  }

  function handleTrackWidth(width: number) {
    setTrackWidth(width)
  }

  const surface: VideoSurfaceProps = {
    fullscreenAsk,
    isMuted,
    isPlaying,
    playbackRate,
    posterUrl,
    preload,
    seekSeconds,
    seekToken,
    videoUrl,
    volume,
    onEnded: handleEnded,
    onFullscreen: handleFullscreenPress,
    onLoadingChange: setIsLoading,
    onPaused: handlePaused,
    onPlayFailed: handlePlayFailed,
    onSeekStep: handleSeekStep,
    onTime: handleTime,
    onToggleMute: handleMutePress,
    onTogglePlay: handlePlayPress,
    onVolumeStep: handleVolumeStep,
  }

  return (
    <Entrance preset={entrance} style={style}>
      <AspectRatio ratio={16 / 9}>
        <View style={looks.stage}>
          {renderVideo?.(surface)}
          {renderVideo == null && <VideoSurface {...surface} />}

          {isPlaying && isLoading && (
            <View aria-hidden pointerEvents="none" style={looks.loading}>
              <LoadingMark color={design.destructiveForeground} side={44} />
            </View>
          )}

          <Poster
            isVisible={showsPoster}
            showVeil={showThumbnailOverlay}
            size={size}
            thumbnailUrl={posterUrl}
            words={ownWords}
            onPlay={handlePlayPress}
          />

          <ControlBar
            currentSeconds={currentSeconds}
            durationSeconds={durationSeconds}
            // The poster already has the large one.
            hasPlayButton={showsPoster == false}
            isMuted={isMuted}
            isPlaying={isPlaying}
            playbackRate={playbackRate}
            size={size}
            trackWidth={trackWidth}
            volume={volume}
            words={ownWords}
            onFullscreen={handleFullscreenPress}
            onMute={handleMutePress}
            onPlay={handlePlayPress}
            onSeek={handleSeek}
            onSpeed={handleSpeedPress}
            onTrackWidth={handleTrackWidth}
            onVolume={handleVolumePress}
          />
        </View>
      </AspectRatio>
    </Entrance>
  )
}
const posterVeilOpacity = 0.7

// The scrim and destructiveForeground stay dark and white in both themes,
// which is what controls over a video need.
function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    stage: {
      flex: 1,
      backgroundColor: design.scrim,
    },
    poster: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
      // What stands outside of it is cut off, so the ring of the keys stays inside.
      outlineOffset: -4,
      outlineColor: design.viewerInk,
    },
    loading: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    posterImage: {
      // Under the ring of the part, which would be hidden otherwise.
      zIndex: -1,
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
    veil: {
      zIndex: -1,
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.scrim,
      opacity: posterVeilOpacity,
    },
    bar: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      left: 0,
      flexDirection: 'row',
      alignItems: 'center',
      // Small gaps give the seek line more of a narrow player.
      gap: design.switchInset,
      padding: design.actionGap,
    },
    tallBar: {
      flexDirection: 'column',
      alignItems: 'stretch',
    },
    barRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.switchInset,
    },
    barSpace: {
      flex: 1,
    },
    // Keeps the middle play button clear of the two-row bar.
    posterAboveTallBar: {
      paddingBottom:
        design.controlHeightSmall * 2 +
        design.actionGap * 2 +
        design.switchInset,
    },
    barVeil: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.scrim,
    },
    barButton: {
      outlineColor: design.viewerInk,
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // The hit area is as tall as the buttons, so the thin line is easy to press.
    trackHit: {
      outlineColor: design.viewerInk,
      flex: 1,
      height: design.controlHeightSmall,
      justifyContent: 'center',
    },
    track: {
      height: 4,
      borderRadius: 2,
      backgroundColor: design.mutedForeground,
    },
    fill: {
      height: 4,
      borderRadius: 2,
      backgroundColor: design.destructiveForeground,
    },
    time: {
      marginHorizontal: design.switchInset,
      color: design.destructiveForeground,
      fontSize: design.labelSize,
    },
    speed: {
      color: design.destructiveForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickPosterLook(size: VideoPlayerSize, looks: Looks) {
  if (size == 'lg') {
    return [looks.poster, looks.posterAboveTallBar]
  }

  return looks.poster
}

export function readClockLabel(seconds: number): string {
  const isFiniteSeconds = Number.isFinite(seconds)

  if (isFiniteSeconds == false) {
    return '0:00'
  }

  return writeDuration(seconds)
}

export function readNextPlaybackRate(rate: PlaybackRate): PlaybackRate {
  switch (rate) {
    case 1:
      return 1.5

    case 1.5:
      return 2

    case 2:
      return 1
  }
}

function readSpeedLabel(rate: PlaybackRate): string {
  switch (rate) {
    case 1:
      return '1x'

    case 1.5:
      return '1.5x'

    case 2:
      return '2x'
  }
}

function readProgressRatio(
  currentSeconds: number,
  durationSeconds: number,
): number {
  const isCurrentFinite = Number.isFinite(currentSeconds)

  if (isCurrentFinite == false) {
    return 0
  }

  const isDurationFinite = Number.isFinite(durationSeconds)

  if (isDurationFinite == false) {
    return 0
  }

  const isDurationMissing = durationSeconds <= 0

  if (isDurationMissing) {
    return 0
  }

  const ratio = currentSeconds / durationSeconds
  const isOver = ratio > 1

  if (isOver) {
    return 1
  }

  const isUnder = ratio < 0

  if (isUnder) {
    return 0
  }

  return ratio
}

function readShowsTime(size: VideoPlayerSize): boolean {
  switch (size) {
    case 'sm':
      return false

    case 'md':
      return true

    case 'lg':
      return true
  }
}

function readShowsVolume(size: VideoPlayerSize): boolean {
  switch (size) {
    case 'sm':
      return false

    case 'md':
      return false

    case 'lg':
      return true
  }
}

function readPlayMark(isPlaying: boolean): PlayMarkKind {
  if (isPlaying) {
    return 'pause'
  }

  return 'play'
}

function readShowsPoster(hasStarted: boolean, hasEnded: boolean): boolean {
  if (hasEnded) {
    return true
  }

  return hasStarted == false
}

function readSeekSeconds(seek: {
  durationSeconds: number
  locationX: number
  trackWidth: number
}): number {
  const isWidthMissing = seek.trackWidth <= 0

  if (isWidthMissing) {
    return 0
  }

  const isDurationMissing = seek.durationSeconds <= 0

  if (isDurationMissing) {
    return 0
  }

  const ratio = seek.locationX / seek.trackWidth

  return ratio * seek.durationSeconds
}

function readFillSide(ratio: number, trackWidth: number): number {
  return ratio * trackWidth
}

function readPressedVolume(volume: number): number {
  const isHigh = volume > 0.5

  if (isHigh) {
    return 0.5
  }

  const isMid = volume > 0

  if (isMid) {
    return 0
  }

  return 1
}

function readSteppedVolume(volume: number, direction: VolumeDirection): number {
  const step = 0.1

  switch (direction) {
    case 'up': {
      const raised = volume + step
      const isOver = raised > 1

      if (isOver) {
        return 1
      }

      return raised
    }

    case 'down': {
      const lowered = volume - step
      const isUnder = lowered < 0

      if (isUnder) {
        return 0
      }

      return lowered
    }
  }
}

function readSteppedSeconds(step: {
  currentSeconds: number
  direction: SeekDirection
  durationSeconds: number
}): number {
  const stepSeconds = 10
  const isDurationReady = Number.isFinite(step.durationSeconds)

  switch (step.direction) {
    case 'back': {
      const earlier = step.currentSeconds - stepSeconds
      const isBeforeStart = earlier < 0

      if (isBeforeStart) {
        return 0
      }

      return earlier
    }

    case 'forward': {
      const later = step.currentSeconds + stepSeconds

      if (isDurationReady == false) {
        return later
      }

      const isPastEnd = later > step.durationSeconds

      if (isPastEnd) {
        return step.durationSeconds
      }

      return later
    }
  }
}

const barIconSide = 16

prepareLooks(describeLooks)
