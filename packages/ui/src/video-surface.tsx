import { StyleSheet, View } from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'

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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      flex: 1,
      backgroundColor: design.foreground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
