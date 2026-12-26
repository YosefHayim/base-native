import { StyleSheet, View } from 'react-native'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export interface VideoClock {
  currentSeconds: number
  durationSeconds: number
}

export type VolumeDirection = 'up' | 'down'
export type SeekDirection = 'back' | 'forward'

export interface VideoSurfaceProps {
  videoUrl: string
  isPlaying: boolean
  isMuted: boolean
  volume: number
  playbackRate: number
  seekSeconds: number
  seekToken: number
  fullscreenAsk: number
  onTime: (clock: VideoClock) => void
  onEnded: () => void
  onPlayFailed: () => void
  onTogglePlay: () => void
  onToggleMute: () => void
  onVolumeStep: (direction: VolumeDirection) => void
  onSeekStep: (direction: SeekDirection) => void
  onFullscreen: () => void
}

export function VideoSurface(props: VideoSurfaceProps) {
  const looks = useLooks(describeLooks)

  return <View accessibilityLabel={props.videoUrl} style={looks.plate} />
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      flex: 1,
      backgroundColor: theme.foreground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
