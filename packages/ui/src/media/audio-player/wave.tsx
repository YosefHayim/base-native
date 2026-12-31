import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  PixelRatio,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { keepBetween } from '../../device/keep-between'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { mixNumbers, useGlide } from '../../hooks/use-glide'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import {
  type BarSizes,
  countBars,
  pickBarSizes,
  snapToPixels,
  swellAtHead,
} from '../sharp-bars'
import {
  type AudioChapter,
  formatPlayTime,
  moveByFinger,
  pickMostZoom,
  pickWaveView,
  pickZoom,
  readWaveBars,
  type WaveView,
} from './rules'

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
  playing: boolean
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
  sizes: BarSizes
  pixelDensity: number
}

export function AudioPlayerWave({
  levels,
  seconds,
  position,
  playing,
  chapters,
  scrub,
  label,
  valueText,
  disabled,
  onScrub,
  onSeek,
}: AudioPlayerWaveProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [width, setWidth] = useState(0)
  const [isFocused, setIsFocused] = useState(false)
  const hold = useRef<FingerHold | null>(null)
  const latestScrub = useRef<Scrub | null>(null)
  const closing = useAnimatedValue(0)
  // After the finger is gone the wave closes again around this place.
  const [opened, setOpened] = useState({ headPlace: 0, zoom: 1 })

  const { headPlace, zoom } = scrub ?? opened
  const view = pickWaveView({ position, headPlace, zoom, seconds, width })
  const pixelDensity = PixelRatio.get()
  const sizes = pickBarSizes(pixelDensity)
  const barCount = countBars(width, sizes)
  const playedPlace = findPlace(position, view, width)
  const playedWidth = snapToPixels(playedPlace, pixelDensity)

  // With less motion the bars stay as they are.
  const wantedLiveliness = Number(playing && isMotionReduced == false)
  const liveliness = useGlide({
    start: wantedLiveliness,
    target: wantedLiveliness,
    mix: mixNumbers,
  })

  const outline = drawBars({
    bars: swellAtHead({
      bars: readWaveBars({ levels, seconds, view, barCount }),
      playedBars: playedPlace / sizes.barStep,
      liveliness,
    }),
    sizes,
    pixelDensity,
  })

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

  function canTakeTouch() {
    return disabled == false && width > 0
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canTakeTouch,
    onStart: takeHold,
    onMove: followFinger,
    onEnd: letGo,
    onLose: forgetHold,
  })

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
    <BackSwipeHold disabled={disabled}>
      <View {...frameTouches}>
        <View
          {...pictureTouches}
          accessibilityActions={ADJUST_ACTIONS}
          accessibilityLabel={label}
          accessibilityRole="adjustable"
          aria-disabled={disabled}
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
          style={[styles.track, isFocused && styles.focused]}
          tabIndex={0}
        >
          <View aria-hidden={true} pointerEvents="none" style={styles.drawing}>
            <WaveBars
              barWidth={sizes.barWidth}
              color={design.switchTrack}
              outline={outline}
              width={width}
            />

            <View style={[styles.played, { width: playedWidth }]}>
              <WaveBars
                barWidth={sizes.barWidth}
                color={design.primary}
                outline={outline}
                width={width}
              />
            </View>

            {width > 0 && (
              <View
                style={[
                  styles.head,
                  scrub != null && styles.heldHead,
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
      </View>
    </BackSwipeHold>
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
  barWidth: number
}

function WaveBars({ color, outline, width, barWidth }: WaveBarsProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.bars, { width }]}>
      <Svg height={WAVE_HEIGHT} width={width}>
        <Path
          d={outline}
          stroke={color}
          strokeLinecap="round"
          strokeWidth={barWidth}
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
  const styles = useStyles(createStyles)

  if (place == null) {
    return null
  }

  return <View style={[styles.chapterMark, { start: place }]} />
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

function drawBars({ bars, sizes, pixelDensity }: WaveOutline): string {
  const middle = WAVE_HEIGHT / 2
  // A line ends in a half circle, which is part of the height of its bar.
  const roundEnd = sizes.barWidth / 2
  const loudest = middle - 1

  return Array.from(bars.entries(), function drawBar([barNumber, level]) {
    const wantedHalf = QUIET_HALF + level * (loudest - QUIET_HALF)
    const half = snapToPixels(wantedHalf, pixelDensity) - roundEnd
    const place = (barNumber * sizes.barStep + roundEnd).toFixed(3)

    return `M${place} ${(middle - half).toFixed(3)}V${(middle + half).toFixed(3)}`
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

const WAVE_HEIGHT = 56
// Half the height of a bar where nothing is heard.
const QUIET_HALF = 2

const SCRUB_START = 4
const CLOSE_MILLISECONDS = 320
const KEY_SECONDS = 5
const PAGE_KEY_SECONDS = 15

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    track: {
      height: WAVE_HEIGHT + 12,
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    focused: {
      outlineColor: design.focusRing,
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

  return styles
}

prepareStyles(createStyles)
