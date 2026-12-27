import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import {
  type AudioChapter,
  formatPlayTime,
  keepBetween,
  moveByFinger,
  pickMostZoom,
  pickWaveView,
  pickZoom,
  readWaveBars,
  type WaveView,
} from './audio-player-rules'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { useDirection } from './direction'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

export interface Scrub {
  position: number
  // Where the finger is along the wave, in pixels from its start.
  headPlace: number
  zoom: number
}

interface AudioPlayerWaveProps {
  levels: readonly number[]
  seconds: number
  position: number
  chapters: readonly AudioChapter[]
  scrub: Scrub | null
  label: string
  valueText: string
  disabled: boolean
  onScrub: (scrub: Scrub | null) => void
  onSeek: (seconds: number) => void
}

interface FingerHold {
  startPageX: number
  startPageY: number
  lastPlace: number
  isScrubbing: boolean
}

interface WaveOutline {
  bars: readonly number[]
  width: number
}

export function AudioPlayerWave({
  levels,
  seconds,
  position,
  chapters,
  scrub,
  label,
  valueText,
  disabled,
  onScrub,
  onSeek,
}: AudioPlayerWaveProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [width, setWidth] = useState(0)
  const [isFocused, setIsFocused] = useState(false)
  const hold = useRef<FingerHold | null>(null)
  const latestScrub = useRef<Scrub | null>(null)
  const [closing] = useState(function createClosing() {
    return new Animated.Value(0)
  })
  // After the finger is gone the wave closes again around this place.
  const [opened, setOpened] = useState({ headPlace: 0, zoom: 1 })

  const { headPlace, zoom } = scrub ?? opened
  const view = pickWaveView({ position, headPlace, zoom, seconds, width })
  const barCount = Math.floor(width / BAR_STEP)
  const outline = drawBars({
    bars: readWaveBars({ levels, seconds, view, barCount }),
    width,
  })
  const playedWidth = findPlace(position, view, width)

  useEffect(
    function followClosing() {
      const listener = closing.addListener(function closeWave({ value }) {
        setOpened(function shrinkZoom(before) {
          return { ...before, zoom: 2 ** value }
        })
      })

      return function stopFollowing() {
        closing.removeListener(listener)
      }
    },
    [closing],
  )

  function showScrub(next: Scrub) {
    latestScrub.current = next
    onScrub(next)
  }

  function takeHold(event: GestureResponderEvent) {
    const { locationX, pageX, pageY } = event.nativeEvent

    closing.stopAnimation()
    hold.current = {
      startPageX: pageX,
      startPageY: pageY,
      lastPlace: locationX,
      isScrubbing: false,
    }
  }

  function startScrubbing(place: number) {
    const headStart = keepBetween(place, 0, width)

    showScrub({
      position: (headStart / width) * seconds,
      headPlace: headStart,
      zoom: 1,
    })
  }

  function followFinger(event: GestureResponderEvent) {
    const finger = hold.current

    if (finger == null) {
      return
    }

    const { pageX, pageY } = event.nativeEvent
    const movedAcross = pageX - finger.startPageX

    if (finger.isScrubbing == false) {
      if (Math.abs(movedAcross) < SCRUB_START) {
        return
      }

      finger.isScrubbing = true
      startScrubbing(finger.lastPlace)
      finger.startPageX = pageX
      return
    }

    moveScrub({ movedAcross, distance: Math.abs(pageY - finger.startPageY) })
    finger.startPageX = pageX
  }

  function moveScrub({ movedAcross, distance }: FingerMove) {
    const before = latestScrub.current

    if (before == null) {
      return
    }

    const mostZoom = pickMostZoom({ seconds, width })
    const nextZoom = pickZoom({ distance, mostZoom })
    const nextPlace = keepBetween(before.headPlace + movedAcross, 0, width)

    showScrub({
      position: moveByFinger({
        position: before.position,
        moved: nextPlace - before.headPlace,
        zoom: nextZoom,
        seconds,
        width,
      }),
      headPlace: nextPlace,
      zoom: nextZoom,
    })
  }

  function letGo() {
    const finger = hold.current
    const last = latestScrub.current

    hold.current = null
    latestScrub.current = null

    if (finger == null) {
      return
    }

    if (finger.isScrubbing == false || last == null) {
      onSeek(keepBetween(finger.lastPlace / width, 0, 1) * seconds)
      return
    }

    closeAround(last)
    onScrub(null)
    onSeek(last.position)
  }

  function closeAround(last: Scrub) {
    if (isMotionReduced) {
      setOpened({ headPlace: 0, zoom: 1 })
      return
    }

    setOpened({ headPlace: last.headPlace, zoom: last.zoom })
    closing.setValue(Math.log2(last.zoom))

    Animated.timing(closing, {
      toValue: 0,
      duration: CLOSE_MILLISECONDS * timeScale,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start()
  }

  // The page took the finger to scroll, so nothing is moved.
  function forgetHold() {
    hold.current = null
    latestScrub.current = null
    onScrub(null)
  }

  function mayLoseFinger() {
    return hold.current == null || hold.current.isScrubbing == false
  }

  function canTakeTouch() {
    return disabled == false && width > 0
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function seekTo(wanted: number) {
    if (disabled == false) {
      onSeek(keepBetween(wanted, 0, seconds))
    }
  }

  function seekByKey(event: KeyDownEvent) {
    const places = new Map([
      ['ArrowLeft', position - KEY_SECONDS],
      ['ArrowRight', position + KEY_SECONDS],
      ['ArrowDown', position - KEY_SECONDS],
      ['ArrowUp', position + KEY_SECONDS],
      ['PageDown', position - PAGE_KEY_SECONDS],
      ['PageUp', position + PAGE_KEY_SECONDS],
      ['Home', 0],
      ['End', seconds],
    ])
    const wanted = places.get(event.nativeEvent.key)

    if (wanted == null) {
      return
    }

    event.preventDefault()
    seekTo(wanted)
  }

  function seekByScreenReader(event: ActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      seekTo(position + PAGE_KEY_SECONDS)
      return
    }

    seekTo(position - PAGE_KEY_SECONDS)
  }

  // A ring only for the keyboard: a finger already sees where it is.
  function showFocus() {
    setIsFocused(hold.current == null)
  }

  function hideFocus() {
    setIsFocused(false)
  }

  return (
    <View
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityState={{ disabled }}
      accessible={true}
      aria-valuemax={Math.round(seconds)}
      aria-valuemin={0}
      aria-valuenow={Math.round(position)}
      aria-valuetext={valueText}
      onAccessibilityAction={seekByScreenReader}
      onBlur={hideFocus}
      onFocus={showFocus}
      onKeyDown={seekByKey}
      onLayout={rememberWidth}
      onMoveShouldSetResponder={canTakeTouch}
      onResponderGrant={takeHold}
      onResponderMove={followFinger}
      onResponderRelease={letGo}
      onResponderTerminate={forgetHold}
      onResponderTerminationRequest={mayLoseFinger}
      onStartShouldSetResponder={canTakeTouch}
      style={[looks.track, isFocused && looks.focused]}
      tabIndex={0}
    >
      <View aria-hidden={true} pointerEvents="none" style={looks.drawing}>
        <WaveBars color={design.switchTrack} outline={outline} width={width} />

        <View style={[looks.played, { width: playedWidth }]}>
          <WaveBars color={design.primary} outline={outline} width={width} />
        </View>

        {width > 0 && (
          <View
            style={[
              looks.head,
              scrub != null && looks.heldHead,
              { start: playedWidth },
            ]}
          />
        )}

        {chapters.map(function markChapter(chapter) {
          return (
            <ChapterMark
              key={chapter.id}
              place={findChapterPlace(chapter, view, width)}
            />
          )
        })}
      </View>
    </View>
  )
}

interface FingerMove {
  movedAcross: number
  distance: number
}

interface ActionEvent {
  nativeEvent: { actionName: string }
}

interface WaveBarsProps {
  color: string
  outline: string
  width: number
}

function WaveBars({ color, outline, width }: WaveBarsProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.bars, { width }]}>
      <Svg height={WAVE_HEIGHT} width={width}>
        <Path
          d={outline}
          stroke={color}
          strokeLinecap="round"
          strokeWidth={BAR_WIDTH}
        />
      </Svg>
    </View>
  )
}

interface ChapterMarkProps {
  // Null when the chapter begins outside the part in sight.
  place: number | null
}

function ChapterMark({ place }: ChapterMarkProps) {
  const looks = useLooks(describeLooks)

  if (place == null) {
    return null
  }

  return <View style={[looks.chapterMark, { start: place }]} />
}

function findPlace(position: number, view: WaveView, width: number): number {
  if (view.span <= 0) {
    return 0
  }

  return keepBetween((position - view.start) / view.span, 0, 1) * width
}

function findChapterPlace(
  chapter: AudioChapter,
  view: WaveView,
  width: number,
): number | null {
  const isInSight =
    chapter.start > view.start && chapter.start < view.start + view.span

  if (isInSight == false || width == 0) {
    return null
  }

  return findPlace(chapter.start, view, width)
}

function drawBars({ bars, width }: WaveOutline): string {
  const middle = WAVE_HEIGHT / 2
  const step = width / Math.max(bars.length, 1)

  return Array.from(bars.entries(), function drawBar([barNumber, level]) {
    const reach = QUIET_REACH + level * (middle - QUIET_REACH - BAR_WIDTH)
    const place = ((barNumber + 0.5) * step).toFixed(2)

    return `M${place} ${(middle - reach).toFixed(2)}V${(middle + reach).toFixed(2)}`
  }).join('')
}

export function describePlace(position: number, seconds: number): string {
  return `${formatPlayTime(position)} / ${formatPlayTime(seconds)}`
}

interface PlayingDirectionProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

// Sound runs from left to right in every language, as on the players
// themselves: https://m1.material.io/usability/bidirectionality.html
export function PlayingDirection({ children, style }: PlayingDirectionProps) {
  return (
    <View dir="ltr" style={[style, pickPhoneDirection()]}>
      {children}
    </View>
  )
}

// A phone reads the direction from the style, a browser from dir.
function pickPhoneDirection(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

// A phone follows its own language, the web follows the DirectionProvider.
export function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const WAVE_HEIGHT = 56
const BAR_WIDTH = 2.5
const BAR_STEP = 5
const QUIET_REACH = 0.8

const SCRUB_START = 4
const CLOSE_MILLISECONDS = 320
const KEY_SECONDS = 5
const PAGE_KEY_SECONDS = 15

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    track: {
      height: WAVE_HEIGHT + 12,
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      cursor: 'pointer',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    focused: {
      outlineColor: design.ring,
      outlineOffset: 4,
      outlineStyle: 'solid',
      outlineWidth: 2,
    },
    drawing: {
      height: WAVE_HEIGHT,
    },
    bars: {
      position: 'absolute',
      top: 0,
      start: 0,
      height: WAVE_HEIGHT,
    },
    played: {
      position: 'absolute',
      top: 0,
      start: 0,
      height: WAVE_HEIGHT,
      overflow: 'hidden',
    },
    head: {
      position: 'absolute',
      top: 2,
      bottom: 2,
      width: 2,
      marginStart: -1,
      borderRadius: 1,
      backgroundColor: design.foreground,
    },
    heldHead: {
      top: -4,
      bottom: -4,
      width: 3,
      marginStart: -1.5,
      borderRadius: 1.5,
    },
    chapterMark: {
      position: 'absolute',
      bottom: -5,
      width: 4,
      height: 4,
      marginStart: -2,
      borderRadius: 2,
      backgroundColor: design.mutedForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
