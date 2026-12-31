import { useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  PixelRatio,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { keepBetween } from '../../device/keep-between'
import { scrollsUpAndDown } from '../../device/web-touches'
import { mixNumbers, useGlide } from '../../hooks/use-glide'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import {
  countBars,
  pickBarSizes,
  snapToPixels,
  swellAtHead,
} from '../../media/sharp-bars'
import { fitLevels, readLatestLevels } from './rules'

interface VoiceNoteWaveProps {
  levels: number[]
  // The whole note, or while recording only what was heard last.
  shows?: 'whole' | 'latest'
  playing?: boolean
  // Shares of the whole, from 0 to 1.
  played?: number
  from?: number
  to?: number
  scatter?: Animated.Value
}

interface VoiceNoteBarProps {
  // Where it begins, and how much of it is played, in points.
  start: number
  width: number
  playedWidth: number
  halfHeight: number
  isTrimmedAway: boolean
  fall: ReturnType<typeof describeFall> | null
}

interface VoiceNoteSliderProps {
  label: string
  valueText: string
  now: number
  most: number
  step: number
  onChange: (seconds: number) => void
  // Where its handle stands, as a share of the whole.
  handleAt?: number
}

interface WaveTrackProps {
  levels: number[]
  playing: boolean
  seconds: number
  position: number
  start: number
  end: number
  positionLabel: string
  trimStartLabel: string
  trimEndLabel: string
  onSeek: (seconds: number) => void
  onTrim?: ((start: number, end: number) => void) | undefined
  describeSeconds: (seconds: number) => string
}

type Grabbed = 'position' | 'start' | 'end'

export function VoiceNoteWave({
  levels,
  shows = 'whole',
  playing = false,
  played = 1,
  from = 0,
  to = 1,
  scatter,
}: VoiceNoteWaveProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const [width, setWidth] = useState(0)

  // With less motion the bars stay as they are.
  const wantedLiveliness = Number(playing && isMotionReduced == false)
  const liveliness = useGlide({
    start: wantedLiveliness,
    target: wantedLiveliness,
    mix: mixNumbers,
  })

  const pixelDensity = PixelRatio.get()
  const { barWidth, barStep } = pickBarSizes(pixelDensity)
  const barCount = countBars(width, { barWidth, barStep })
  const playedPlace = snapToPixels(played * width, pixelDensity)

  function readBars() {
    if (shows == 'latest') {
      return readLatestLevels(levels, barCount)
    }

    return fitLevels(levels, barCount)
  }

  const bars = swellAtHead({
    bars: readBars(),
    playedBars: playedPlace / barStep,
    liveliness,
  })

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View aria-hidden={true} onLayout={rememberWidth} style={styles.wave}>
      {Array.from(bars.entries(), function drawBar([barNumber, level]) {
        const start = barNumber * barStep
        const share = (start + barWidth / 2) / width
        const wantedHalf = QUIET_HALF + level * (LOUDEST_HALF - QUIET_HALF)
        let fall = null

        if (scatter != null) {
          fall = describeFall(scatter, barNumber, bars.length)
        }

        return (
          <VoiceNoteBar
            fall={fall}
            halfHeight={snapToPixels(wantedHalf, pixelDensity)}
            isTrimmedAway={share < from || share > to}
            key={barNumber}
            playedWidth={keepBetween(playedPlace - start, 0, barWidth)}
            start={start}
            width={barWidth}
          />
        )
      })}
    </View>
  )
}

// The played color ends inside the bar, exactly where the sound is.
function VoiceNoteBar({
  start,
  width,
  playedWidth,
  halfHeight,
  isTrimmedAway,
  fall,
}: VoiceNoteBarProps) {
  const styles = useStyles(createStyles)
  const size = {
    start,
    top: WAVE_HEIGHT / 2 - halfHeight,
    width,
    height: halfHeight * 2,
    borderRadius: width / 2,
  }

  return (
    <Animated.View
      style={[styles.bar, isTrimmedAway && styles.trimmedBar, size, fall]}
    >
      {isTrimmedAway == false && (
        <View style={[styles.playedBar, { width: playedWidth }]} />
      )}
    </Animated.View>
  )
}

// The wave comes apart from its middle and each bar drops at its own pace.
function describeFall(
  scatter: Animated.Value,
  barNumber: number,
  barCount: number,
) {
  const fromMiddle = barNumber - barCount / 2
  const drop = 18 + (barNumber % 5) * 9
  const lean = ((barNumber % 7) - 3) * 14

  const translateX = scatter.interpolate({
    inputRange: [0, 1],
    outputRange: [0, fromMiddle * 2.4],
  })
  const translateY = scatter.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [0, drop / 8, drop],
  })
  const rotate = scatter.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${lean}deg`],
  })
  const opacity = scatter.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [1, 0.7, 0],
  })

  return { opacity, transform: [{ translateX }, { translateY }, { rotate }] }
}

export function VoiceNoteWaveTrack({
  levels,
  playing,
  seconds,
  position,
  start,
  end,
  positionLabel,
  trimStartLabel,
  trimEndLabel,
  onSeek,
  onTrim,
  describeSeconds,
}: WaveTrackProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const grab = useRef<{ what: Grabbed; pageX: number; seconds: number }>({
    what: 'position',
    pageX: 0,
    seconds: 0,
  })

  const length = Math.max(seconds, 0.001)
  let edge = 0

  if (onTrim != null) {
    edge = HANDLE_REACH
  }

  const waveWidth = width - edge * 2

  function moveTo(what: Grabbed, wanted: number) {
    if (what == 'position') {
      onSeek(keepBetween(wanted, start, end))
      return
    }

    if (onTrim == null) {
      return
    }

    if (what == 'start') {
      onTrim(Math.min(wanted, end - 1), end)
      return
    }

    onTrim(start, Math.max(wanted, start + 1))
  }

  function readGrabbed(pointSeconds: number): Grabbed {
    const reach = (HANDLE_REACH / waveWidth) * length
    const fromStart = Math.abs(pointSeconds - start)
    const fromEnd = Math.abs(pointSeconds - end)

    if (onTrim == null || Math.min(fromStart, fromEnd) > reach) {
      return 'position'
    }

    if (fromStart < fromEnd) {
      return 'start'
    }

    return 'end'
  }

  function takeHold(event: GestureResponderEvent) {
    const { locationX, pageX } = event.nativeEvent
    let along = (locationX - edge) / waveWidth

    if (isRightToLeft) {
      along = 1 - along
    }

    const pointSeconds = along * length
    const what = readGrabbed(pointSeconds)

    grab.current = { what, pageX, seconds: pointSeconds }
  }

  function drag(event: GestureResponderEvent) {
    let moved = event.nativeEvent.pageX - grab.current.pageX

    if (isRightToLeft) {
      moved = -moved
    }

    const wanted = grab.current.seconds + (moved / waveWidth) * length

    moveTo(grab.current.what, wanted)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function canTakeTouch() {
    return width > 0
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canTakeTouch,
    onStart: takeHold,
    onMove: drag,
    onEnd: drag,
  })

  return (
    <BackSwipeHold style={styles.trackFrame}>
      <View {...frameTouches} style={styles.trackFrame}>
        <View
          {...pictureTouches}
          onLayout={rememberWidth}
          style={[styles.track, onTrim != null && styles.trimTrack]}
        >
          {/* The drawing takes no touches, so the place is measured on the track. */}
          <View pointerEvents="none">
            <VoiceNoteWave
              from={start / length}
              levels={levels}
              played={position / length}
              playing={playing}
              to={end / length}
            />

            {position > start && (
              <View
                style={[
                  styles.playhead,
                  { start: `${(position / length) * 100}%` },
                ]}
              />
            )}

            {onTrim != null && (
              <>
                <View
                  style={[
                    styles.handle,
                    { start: `${(start / length) * 100}%` },
                  ]}
                />
                <View
                  style={[styles.handle, { start: `${(end / length) * 100}%` }]}
                />
              </>
            )}

            <VoiceNoteSlider
              label={positionLabel}
              most={seconds}
              now={position}
              onChange={function seekInside(wanted) {
                moveTo('position', wanted)
              }}
              step={1}
              valueText={describeSeconds(position)}
            />

            {onTrim != null && (
              <>
                <VoiceNoteSlider
                  handleAt={start / length}
                  label={trimStartLabel}
                  most={seconds}
                  now={start}
                  onChange={function trimStart(wanted) {
                    moveTo('start', wanted)
                  }}
                  step={1}
                  valueText={describeSeconds(start)}
                />
                <VoiceNoteSlider
                  handleAt={end / length}
                  label={trimEndLabel}
                  most={seconds}
                  now={end}
                  onChange={function trimEnd(wanted) {
                    moveTo('end', wanted)
                  }}
                  step={1}
                  valueText={describeSeconds(end)}
                />
              </>
            )}
          </View>
        </View>
      </View>
    </BackSwipeHold>
  )
}

// Unseen and untouchable by a pointer: the slider of keyboard and screen reader.
function VoiceNoteSlider({
  label,
  valueText,
  now,
  most,
  step,
  onChange,
  handleAt,
}: VoiceNoteSliderProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const [isFocused, setIsFocused] = useState(false)
  let handlePlace: StyleProp<ViewStyle> = null

  if (handleAt != null) {
    handlePlace = [styles.handleSlider, { start: `${handleAt * 100}%` }]
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent
    let towardRight = step

    // The wave is mirrored, so its later part lies on the left.
    if (isRightToLeft) {
      towardRight = -step
    }

    const places = new Map([
      ['ArrowLeft', now - towardRight],
      ['ArrowDown', now - step],
      ['ArrowRight', now + towardRight],
      ['ArrowUp', now + step],
      ['Home', 0],
      ['End', most],
    ])
    const wanted = places.get(key)

    if (wanted == null) {
      return
    }

    event.preventDefault()
    onChange(keepBetween(wanted, 0, most))
  }

  function stepByScreenReader(event: { nativeEvent: { actionName: string } }) {
    if (event.nativeEvent.actionName == 'increment') {
      onChange(keepBetween(now + step, 0, most))
      return
    }

    onChange(keepBetween(now - step, 0, most))
  }

  return (
    <View
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessible={true}
      onAccessibilityAction={stepByScreenReader}
      onBlur={function hideFocus() {
        setIsFocused(false)
      }}
      onFocus={function showFocus() {
        setIsFocused(true)
      }}
      onKeyDown={handleKeyDown}
      pointerEvents="none"
      style={[styles.slider, handlePlace, isFocused && styles.focused]}
      aria-valuemax={Math.round(most)}
      aria-valuemin={0}
      aria-valuenow={Math.round(now)}
      aria-valuetext={valueText}
      tabIndex={0}
    />
  )
}

const WAVE_HEIGHT = 36
// Half the height of a bar where nothing is heard, and of the loudest one.
const QUIET_HALF = 1.5
const LOUDEST_HALF = 17
const HANDLE_REACH = 22

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    wave: {
      height: WAVE_HEIGHT,
    },
    bar: {
      position: 'absolute',
      overflow: 'hidden',
      backgroundColor: design.switchTrack,
    },
    playedBar: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      backgroundColor: design.primary,
    },
    trimmedBar: {
      backgroundColor: design.border,
    },
    // Room beside the ends, so a handle there is still 44 wide to grab.
    trimTrack: {
      paddingHorizontal: HANDLE_REACH,
    },
    handleSlider: {
      top: -4,
      bottom: -4,
      end: 'auto',
      width: HANDLE_REACH * 2,
      marginStart: -HANDLE_REACH,
    },
    trackFrame: {
      flex: 1,
    },
    track: {
      flexGrow: 1,
      minHeight: 44,
      justifyContent: 'center',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    playhead: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 2,
      marginStart: -1,
      borderRadius: 1,
      backgroundColor: design.foreground,
    },
    handle: {
      position: 'absolute',
      top: -4,
      bottom: -4,
      width: 4,
      marginStart: -2,
      borderRadius: 2,
      backgroundColor: design.primary,
    },
    slider: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusMedium,
    },
    focused: {
      borderWidth: 2,
      borderColor: design.focusRing,
    },
  })

  return styles
}

prepareStyles(createStyles)
