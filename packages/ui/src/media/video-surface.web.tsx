import { createElement, useEffect, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type {
  SeekDirection,
  VideoClock,
  VideoSurfaceProps,
  VolumeDirection,
} from './video-surface'

interface ClipKeyEvent {
  key: string
  preventDefault: () => void
}

interface ClipTimeEvent {
  currentTarget: PlayableClip
}

interface PlayableClip {
  play: () => Promise<void>
  pause: () => void
  paused: boolean
  ended: boolean
  currentTime: number
  duration: number
  muted: boolean
  volume: number
  playbackRate: number
  requestFullscreen?: () => Promise<void>
  addEventListener: (
    name: string,
    listener: (event: ClipKeyEvent) => void,
  ) => void
  removeEventListener: (
    name: string,
    listener: (event: ClipKeyEvent) => void,
  ) => void
}

interface SurfaceCalls {
  onTime: (clock: VideoClock) => void
  onPlayFailed: () => void
  onSeekStep: (direction: SeekDirection) => void
  onToggleMute: () => void
  onTogglePlay: () => void
  onVolumeStep: (direction: VolumeDirection) => void
}

export type { SeekDirection, VideoClock, VolumeDirection }

export function VideoSurface({
  fullscreenAsk,
  isMuted,
  isPlaying,
  onEnded,
  onFullscreen,
  onLoadingChange,
  onPaused,
  onPlayFailed,
  onSeekStep,
  onTime,
  onToggleMute,
  onTogglePlay,
  onVolumeStep,
  playbackRate,
  posterUrl,
  preload,
  seekSeconds,
  seekToken,
  videoUrl,
  volume,
}: VideoSurfaceProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const callsRef = useRef<SurfaceCalls | null>(null)
  const clipRef = useRef<PlayableClip | null>(null)

  useEffect(
    function rememberCalls() {
      callsRef.current = {
        onPlayFailed,
        onSeekStep,
        onTime,
        onToggleMute,
        onTogglePlay,
        onVolumeStep,
      }
    },
    [
      onPlayFailed,
      onSeekStep,
      onTime,
      onToggleMute,
      onTogglePlay,
      onVolumeStep,
    ],
  )

  // The clip can load its length before the page is ready to hear about it.
  useEffect(function reportLoadedLength() {
    const clip = readClip(clipRef)
    const calls = callsRef.current

    if (clip == null || calls == null) {
      return
    }

    if (Number.isFinite(clip.duration)) {
      calls.onTime({
        currentSeconds: clip.currentTime,
        durationSeconds: clip.duration,
      })
    }
  }, [])

  function handleTime(event: ClipTimeEvent) {
    const clock: VideoClock = {
      currentSeconds: event.currentTarget.currentTime,
      durationSeconds: event.currentTarget.duration,
    }

    onTime(clock)
  }

  useEffect(
    function syncSound() {
      const clip = readClip(clipRef)
      const isMissing = clip == null

      if (isMissing) {
        return
      }

      clip.muted = isMuted
      clip.volume = volume
      clip.playbackRate = playbackRate
    },
    [isMuted, playbackRate, volume],
  )

  useEffect(
    function syncPlayback() {
      const clip = readClip(clipRef)
      const isMissing = clip == null

      if (isMissing) {
        return
      }

      if (isPlaying == false) {
        clip.pause()
        return
      }

      const playingClip = clip
      let isCancelled = false

      async function startClip() {
        try {
          await playingClip.play()
        } catch (error) {
          const wasCancelled = isCancelled

          if (wasCancelled || isStoppedBeforeStart(error)) {
            return
          }

          console.error({ error })

          const calls = callsRef.current
          const areCallsMissing = calls == null

          if (areCallsMissing) {
            return
          }

          calls.onPlayFailed()
        }
      }

      void startClip()

      return function stopPlayback() {
        isCancelled = true
      }
    },
    [isPlaying],
  )

  function stopLoading() {
    onLoadingChange(false)
  }

  function startLoading() {
    onLoadingChange(true)
  }

  function handlePause(event: ClipTimeEvent) {
    const { ended, paused } = event.currentTarget

    stopLoading()

    // At the end a browser pauses first, and then tells the end.
    if (paused && ended == false) {
      onPaused()
    }
  }

  useEffect(
    function syncSeek() {
      const clip = readClip(clipRef)
      const isMissing = clip == null

      if (isMissing) {
        return
      }

      const isFirst = seekToken == 0

      if (isFirst) {
        return
      }

      clip.currentTime = seekSeconds
    },
    [seekSeconds, seekToken],
  )

  useEffect(
    function syncFullscreen() {
      const isFirst = fullscreenAsk == 0

      if (isFirst) {
        return
      }

      const clip = readClip(clipRef)
      const isMissing = clip == null

      if (isMissing) {
        return
      }

      const ask = clip.requestFullscreen
      const isAskMissing = ask == null

      if (isAskMissing) {
        return
      }

      const openAsk = ask
      const playingClip = clip

      async function openFullscreen() {
        try {
          await openAsk.call(playingClip)
        } catch (error) {
          console.error({ error })
        }
      }

      void openFullscreen()
    },
    [fullscreenAsk],
  )

  useEffect(function listenForKeys() {
    const clip = readClip(clipRef)
    const isMissing = clip == null

    if (isMissing) {
      return
    }

    function onKey(event: ClipKeyEvent) {
      const calls = callsRef.current
      const areCallsMissing = calls == null

      if (areCallsMissing) {
        return
      }

      const key = event.key.toLowerCase()
      const isPlayKey = key == ' '
      const isPlayLetter = key == 'k'

      if (isPlayKey) {
        event.preventDefault()
        calls.onTogglePlay()
        return
      }

      if (isPlayLetter) {
        event.preventDefault()
        calls.onTogglePlay()
        return
      }

      const isMuteKey = key == 'm'

      if (isMuteKey) {
        event.preventDefault()
        calls.onToggleMute()
        return
      }

      const isVolumeUp = key == 'arrowup'

      if (isVolumeUp) {
        event.preventDefault()
        calls.onVolumeStep('up')
        return
      }

      const isVolumeDown = key == 'arrowdown'

      if (isVolumeDown) {
        event.preventDefault()
        calls.onVolumeStep('down')
        return
      }

      const isSeekBack = key == 'arrowleft'

      if (isSeekBack) {
        event.preventDefault()
        calls.onSeekStep('back')
        return
      }

      const isSeekForward = key == 'arrowright'

      if (isSeekForward) {
        event.preventDefault()
        calls.onSeekStep('forward')
      }
    }

    clip.addEventListener('keydown', onKey)

    return function stopListening() {
      clip.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <View style={looks.plate}>
      {createElement('video', {
        ref: clipRef,
        playsInline: true,
        poster: posterUrl ?? undefined,
        preload,
        src: videoUrl,
        tabIndex: 0,
        style: {
          backgroundColor: design.foreground,
          height: '100%',
          objectFit: 'cover',
          outlineColor: design.viewerInk,
          outlineOffset: -4,
          width: '100%',
        },
        onDoubleClick: onFullscreen,
        onEnded,
        onDurationChange: handleTime,
        onLoadedMetadata: handleTime,
        onPause: handlePause,
        onPlaying: stopLoading,
        onTimeUpdate: handleTime,
        onWaiting: startLoading,
      })}
    </View>
  )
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

// A film that is paused while it still loads gives up its start. No problem.
function isStoppedBeforeStart(error: unknown): boolean {
  return error instanceof DOMException && error.name == 'AbortError'
}

function readClip(holder: {
  current: PlayableClip | null
}): PlayableClip | null {
  return holder.current
}

prepareLooks(describeLooks)
