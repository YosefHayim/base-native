// How the video player works. How it looks is in video-player.tsx.
import { type ReactNode, useState } from 'react'
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { writeDuration } from '../../dates-and-times/duration-text'
import type { SomeWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import type { PlayMarkKind } from '../play-button'
import {
  type SeekDirection,
  type VideoClock,
  type VideoPreload,
  VideoSurface,
  type VideoSurfaceProps,
  type VolumeDirection,
} from '../video-surface'
import { englishVideoPlayerWords, type VideoPlayerWords } from './words'

type PlaybackRate = 1 | 1.5 | 2
export type VideoPlayerSize = 'sm' | 'md' | 'lg'

export interface VideoPlayerProps {
  videoUrl: string
  size?: VideoPlayerSize
  thumbnailUrl?: string
  showThumbnailOverlay?: boolean
  // How long the film is, for a film that loads nothing before the first press.
  seconds?: number
  preload?: VideoPreload
  // Your own player in place of the browser's, such as expo-video on a phone.
  renderVideo?: (surface: VideoSurfaceProps) => ReactNode
  words?: SomeWords<VideoPlayerWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// Everything the player knows and does. The file of the player decides where
// each of these lies.
export function useVideoPlayer({
  videoUrl,
  size = 'md',
  thumbnailUrl,
  seconds = 0,
  preload = 'metadata',
  words: passedWords,
}: VideoPlayerProps) {
  const words = useWords('videoPlayer', englishVideoPlayerWords, passedWords)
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
    setIsMuted(isMuted == false)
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

  let muteLabel = words.mute

  if (isMuted) {
    muteLabel = words.unmute
  }

  const showsTime = readShowsTime(size)
  const isLengthKnown = Number.isFinite(durationSeconds) && durationSeconds > 0
  const ratio = readProgressRatio(currentSeconds, durationSeconds)

  return {
    words,
    surface,
    posterUrl,
    showsPoster,
    isPlaying,
    isLoading,
    isMuted,
    muteLabel,
    volume,
    speedLabel: readSpeedLabel(playbackRate),
    playMark: readPlayMark(isPlaying),
    currentSeconds,
    durationSeconds,
    showsTime,
    showsLength: showsTime && isLengthKnown,
    showsVolume: readShowsVolume(size),
    fillSide: readFillSide(ratio, trackWidth),
    trackWidth,
    setTrackWidth,
    handlePlayPress,
    handleMutePress,
    handleVolumePress,
    handleSpeedPress,
    handleFullscreenPress,
    handleSeek,
  }
}

interface VideoPictureProps {
  surface: VideoSurfaceProps
  renderVideo: VideoPlayerProps['renderVideo']
}

export function VideoPicture({ surface, renderVideo }: VideoPictureProps) {
  if (renderVideo != null) {
    return renderVideo(surface)
  }

  return <VideoSurface {...surface} />
}

interface VideoButtonProps {
  label?: string
  style: StyleProp<ViewStyle>
  onPress: () => void
  children: ReactNode
}

export function VideoButton({
  label,
  style,
  onPress,
  children,
}: VideoButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={style}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

interface TrackPress {
  locationX: number
  offsetX?: number
}

interface SeekTrackProps {
  label: string
  durationSeconds: number
  trackWidth: number
  style: StyleProp<ViewStyle>
  onSeek: (seconds: number) => void
  onTrackWidth: (width: number) => void
  children: ReactNode
}

export function SeekTrack({
  label,
  durationSeconds,
  trackWidth,
  style,
  onSeek,
  onTrackWidth,
  children,
}: SeekTrackProps) {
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

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={style}
      onLayout={handleTrackLayout}
      onPress={handleTrackPress}
    >
      {children}
    </Pressable>
  )
}

interface VideoMarkProps {
  color: string
  side: number
}

export function SpeakerMark({
  color,
  side,
  isMuted,
}: VideoMarkProps & { isMuted: boolean }) {
  return (
    <Svg height={side} viewBox="0 0 16 16" width={side}>
      <Path d="M2 6 H5 L9 3 V13 L5 10 H2 Z" fill={color} />
      {isMuted && (
        <Path d="M11 5 L15 11" fill="none" stroke={color} strokeWidth={1.5} />
      )}
    </Svg>
  )
}

export function VolumeMark({
  color,
  side,
  volume,
}: VideoMarkProps & { volume: number }) {
  const litBars = readLitVolumeBars(volume)
  const shortOpacity = pickVolumeBarOpacity(litBars >= 1)
  const middleOpacity = pickVolumeBarOpacity(litBars >= 2)
  const tallOpacity = pickVolumeBarOpacity(litBars >= 3)

  return (
    <Svg height={side} viewBox="0 0 16 16" width={side}>
      <Path d="M2 10 H5 V14 H2 Z" fill={color} opacity={shortOpacity} />
      <Path d="M6.5 6 H9.5 V14 H6.5 Z" fill={color} opacity={middleOpacity} />
      <Path d="M11 2 H14 V14 H11 Z" fill={color} opacity={tallOpacity} />
    </Svg>
  )
}

export function FullscreenMark({ color, side }: VideoMarkProps) {
  return (
    <Svg height={side} viewBox="0 0 16 16" width={side}>
      <Path
        d="M1 6 V1 H6 M10 1 H15 V6 M15 10 V15 H10 M6 15 H1 V10"
        fill="none"
        stroke={color}
        strokeWidth={1.5}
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

export function readClockLabel(seconds: number): string {
  if (Number.isFinite(seconds) == false) {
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
  if (Number.isFinite(currentSeconds) == false) {
    return 0
  }

  if (Number.isFinite(durationSeconds) == false) {
    return 0
  }

  if (durationSeconds <= 0) {
    return 0
  }

  const ratio = currentSeconds / durationSeconds

  if (ratio > 1) {
    return 1
  }

  if (ratio < 0) {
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
  if (seek.trackWidth <= 0) {
    return 0
  }

  if (seek.durationSeconds <= 0) {
    return 0
  }

  const ratio = seek.locationX / seek.trackWidth

  return ratio * seek.durationSeconds
}

function readFillSide(ratio: number, trackWidth: number): number {
  return ratio * trackWidth
}

function readPressedVolume(volume: number): number {
  if (volume > 0.5) {
    return 0.5
  }

  if (volume > 0) {
    return 0
  }

  return 1
}

function readSteppedVolume(volume: number, direction: VolumeDirection): number {
  const step = 0.1

  switch (direction) {
    case 'up': {
      const raised = volume + step

      if (raised > 1) {
        return 1
      }

      return raised
    }

    case 'down': {
      const lowered = volume - step

      if (lowered < 0) {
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

  switch (step.direction) {
    case 'back': {
      const earlier = step.currentSeconds - stepSeconds

      if (earlier < 0) {
        return 0
      }

      return earlier
    }

    case 'forward': {
      const later = step.currentSeconds + stepSeconds

      if (Number.isFinite(step.durationSeconds) == false) {
        return later
      }

      if (later > step.durationSeconds) {
        return step.durationSeconds
      }

      return later
    }
  }
}
