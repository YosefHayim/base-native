import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useStyles } from '../design/design-provider'

export interface VideoClock {
  currentSeconds: number
  durationSeconds: number
}

export type VolumeDirection = 'up' | 'down'
export type SeekDirection = 'back' | 'forward'

// How much of the film loads before the first press.
export type VideoPreload = 'none' | 'metadata' | 'auto'

export interface VideoSurfaceProps {
  videoUrl: string
  // Shown until the first picture of the film is there.
  posterUrl: string | null
  preload: VideoPreload
  isPlaying: boolean
  isMuted: boolean
  volume: number
  playbackRate: number
  seekSeconds: number
  seekToken: number
  fullscreenAsk: number
  onTime: (clock: VideoClock) => void
  onEnded: () => void
  onLoadingChange: (isLoading: boolean) => void
  // Something else stopped the film, such as a headphone or another player.
  onPaused: () => void
  onPlayFailed: () => void
  onTogglePlay: () => void
  onToggleMute: () => void
  onVolumeStep: (direction: VolumeDirection) => void
  onSeekStep: (direction: SeekDirection) => void
  onFullscreen: () => void
}

export function VideoSurface(props: VideoSurfaceProps) {
  const styles = useStyles(createStyles)

  return <View accessibilityLabel={props.videoUrl} style={styles.plate} />
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      flex: 1,
      backgroundColor: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
