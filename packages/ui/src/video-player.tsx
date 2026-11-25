import { useState } from 'react'
import {
  type GestureResponderEvent,
  Image,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { AspectRatio } from './aspect-ratio'
import { Entrance, type EntrancePreset } from './entrance'
import { PlayButton, type PlayMarkKind } from './play-button'
import { theme } from './theme'
import {
  type SeekDirection,
  type VideoClock,
  VideoSurface,
  type VolumeDirection,
} from './video-surface'

type PlaybackRate = 1 | 1.5 | 2
type VideoPlayerSize = 'sm' | 'md' | 'lg'

interface VideoPlayerProps {
  videoUrl: string
  size?: VideoPlayerSize
  thumbnailUrl?: string
  showThumbnailOverlay?: boolean
  entrance?: EntrancePreset
}

function SpeakerMark({ isMuted }: { isMuted: boolean }) {
  return (
    <Svg height={barIconSide} viewBox="0 0 16 16" width={barIconSide}>
      <Path d="M2 6 H5 L9 3 V13 L5 10 H2 Z" fill={theme.primaryForeground} />
      <MuteSlash isMuted={isMuted} />
    </Svg>
  )
}

function MuteSlash({ isMuted }: { isMuted: boolean }) {
  if (isMuted == false) {
    return null
  }

  return (
    <Path
      d="M11 5 L15 11"
      fill="none"
      stroke={theme.primaryForeground}
      strokeWidth={1.5}
    />
  )
}

function FullscreenMark() {
  return (
    <Svg height={barIconSide} viewBox="0 0 16 16" width={barIconSide}>
      <Path
        d="M1 6 V1 H6 M10 1 H15 V6 M15 10 V15 H10 M6 15 H1 V10"
        fill="none"
        stroke={theme.primaryForeground}
        strokeWidth={1.5}
      />
    </Svg>
  )
}

function PosterImage({ thumbnailUrl }: { thumbnailUrl: string | null }) {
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
  if (isVisible == false) {
    return null
  }

  return <View style={looks.veil} />
}

function Poster({
  isVisible,
  onPlay,
  showVeil,
  thumbnailUrl,
}: {
  isVisible: boolean
  onPlay: () => void
  showVeil: boolean
  thumbnailUrl: string | null
}) {
  if (isVisible == false) {
    return null
  }

  return (
    <Pressable accessibilityRole="button" style={looks.poster} onPress={onPlay}>
      <PosterImage thumbnailUrl={thumbnailUrl} />
      <PosterVeil isVisible={showVeil} />
      <PlayButton mark="play" size="l" />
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
}: {
  durationSeconds: number
  isVisible: boolean
  ratio: number
  trackWidth: number
  onSeek: (seconds: number) => void
  onTrackWidth: (width: number) => void
}) {
  if (isVisible == false) {
    return null
  }

  function handleTrackPress(event: GestureResponderEvent) {
    const nextSeconds = readSeekSeconds({
      durationSeconds,
      locationX: event.nativeEvent.locationX,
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
      accessibilityRole="button"
      style={looks.track}
      onLayout={handleTrackLayout}
      onPress={handleTrackPress}
    >
      <View style={[looks.fill, { width: fillSide }]} />
    </Pressable>
  )
}

function VolumeButton({
  isVisible,
  onPress,
}: {
  isVisible: boolean
  onPress: () => void
}) {
  if (isVisible == false) {
    return null
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={looks.barButton}
      onPress={onPress}
    >
      <SpeakerMark isMuted={false} />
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
}: {
  currentSeconds: number
  durationSeconds: number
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
  const showsTime = readShowsTime(size)
  const showsVolume = readShowsVolume(size)
  const mark = readPlayMark(isPlaying)
  const ratio = readProgressRatio(currentSeconds, durationSeconds)

  return (
    <View style={looks.bar}>
      <View pointerEvents="none" style={looks.barVeil} />
      <PlayButton mark={mark} size="s" onPress={onPlay} />
      <ClockWords isVisible={showsTime} seconds={currentSeconds} />
      <ProgressTrack
        durationSeconds={durationSeconds}
        isVisible={showsTime}
        ratio={ratio}
        trackWidth={trackWidth}
        onSeek={onSeek}
        onTrackWidth={onTrackWidth}
      />
      <ClockWords isVisible={showsTime} seconds={durationSeconds} />
      <Pressable
        accessibilityRole="button"
        style={looks.barButton}
        onPress={onMute}
      >
        <SpeakerMark isMuted={isMuted} />
      </Pressable>
      <VolumeButton isVisible={showsVolume} onPress={onVolume} />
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
    </View>
  )
}

export function VideoPlayer({
  showThumbnailOverlay = false,
  size = 'md',
  thumbnailUrl,
  videoUrl,
  entrance = 'rise',
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [hasEnded, setHasEnded] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [playbackRate, setPlaybackRate] = useState<PlaybackRate>(1)
  const [currentSeconds, setCurrentSeconds] = useState(0)
  const [durationSeconds, setDurationSeconds] = useState(0)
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
  }

  function handleTime(clock: VideoClock) {
    setCurrentSeconds(clock.currentSeconds)
    setDurationSeconds(clock.durationSeconds)
  }

  function handleSeek(seconds: number) {
    setSeekSeconds(seconds)
    setCurrentSeconds(seconds)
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

  return (
    <Entrance preset={entrance}>
      <AspectRatio ratio={16 / 9}>
        <View style={looks.stage}>
          <VideoSurface
            fullscreenAsk={fullscreenAsk}
            isMuted={isMuted}
            isPlaying={isPlaying}
            playbackRate={playbackRate}
            seekSeconds={seekSeconds}
            seekToken={seekToken}
            videoUrl={videoUrl}
            volume={volume}
            onEnded={handleEnded}
            onFullscreen={handleFullscreenPress}
            onPlayFailed={handlePlayFailed}
            onSeekStep={handleSeekStep}
            onTime={handleTime}
            onToggleMute={handleMutePress}
            onTogglePlay={handlePlayPress}
            onVolumeStep={handleVolumeStep}
          />

          <Poster
            isVisible={showsPoster}
            showVeil={showThumbnailOverlay}
            thumbnailUrl={posterUrl}
            onPlay={handlePlayPress}
          />

          <ControlBar
            currentSeconds={currentSeconds}
            durationSeconds={durationSeconds}
            isMuted={isMuted}
            isPlaying={isPlaying}
            playbackRate={playbackRate}
            size={size}
            trackWidth={trackWidth}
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
const posterVeilOpacity = 0.35
const controlVeilOpacity = 0.72

const looks = StyleSheet.create({
  stage: {
    flex: 1,
    backgroundColor: theme.foreground,
  },
  poster: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  veil: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: theme.foreground,
    opacity: posterVeilOpacity,
  },
  bar: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
    padding: theme.actionGap,
  },
  barVeil: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: theme.foreground,
    opacity: controlVeilOpacity,
  },
  barButton: {
    width: theme.controlHeightSmall,
    height: theme.controlHeightSmall,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.border,
    justifyContent: 'center',
  },
  fill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.primaryForeground,
  },
  time: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
  },
  speed: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
})

export function readClockLabel(seconds: number): string {
  const isFiniteSeconds = Number.isFinite(seconds)

  if (isFiniteSeconds == false) {
    return '0:00'
  }

  const wholeSeconds = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(wholeSeconds / 60)
  const remain = wholeSeconds % 60
  const padded = String(remain).padStart(2, '0')

  return `${minutes}:${padded}`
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
