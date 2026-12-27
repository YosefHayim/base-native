import { useRef, useState } from 'react'
import {
  Animated,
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
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { useDirection } from './direction'
import { keepBetween } from './voice-note-rules'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface VoiceNoteWaveProps {
  bars: number[]
  // Shares of the whole, from 0 to 1.
  played?: number
  from?: number
  to?: number
  scatter?: Animated.Value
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
  bars: number[]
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
  bars,
  played = 1,
  from = 0,
  to = 1,
  scatter,
}: VoiceNoteWaveProps) {
  const looks = useLooks(describeLooks)

  return (
    <View aria-hidden={true} style={looks.wave}>
      {Array.from(bars.entries(), function drawBar([barNumber, level]) {
        const share = (barNumber + 0.5) / bars.length
        const height = 3 + level * (WAVE_HEIGHT - 7)
        const isTrimmedAway = share < from || share > to
        const isAhead = share > played

        return (
          <Animated.View
            key={barNumber}
            style={[
              looks.bar,
              isAhead && looks.aheadBar,
              isTrimmedAway && looks.trimmedBar,
              { height },
              scatter != null && describeFall(scatter, barNumber, bars.length),
            ]}
          />
        )
      })}
    </View>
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
  bars,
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
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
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
    moveTo(what, pointSeconds)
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

  function keepTouch() {
    return false
  }

  return (
    <View
      onLayout={rememberWidth}
      onMoveShouldSetResponder={canTakeTouch}
      onResponderGrant={takeHold}
      onResponderMove={drag}
      onResponderTerminationRequest={keepTouch}
      onStartShouldSetResponder={canTakeTouch}
      style={[looks.track, onTrim != null && looks.trimTrack]}
    >
      {/* The drawing takes no touches, so the place is measured on the track. */}
      <View pointerEvents="none">
        <VoiceNoteWave
          bars={bars}
          from={start / length}
          played={position / length}
          to={end / length}
        />

        {position > start && (
          <View
            style={[looks.playhead, { start: `${(position / length) * 100}%` }]}
          />
        )}

        {onTrim != null && (
          <>
            <View
              style={[looks.handle, { start: `${(start / length) * 100}%` }]}
            />
            <View
              style={[looks.handle, { start: `${(end / length) * 100}%` }]}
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
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const [isFocused, setIsFocused] = useState(false)
  let handlePlace: StyleProp<ViewStyle> = null

  if (handleAt != null) {
    handlePlace = [looks.handleSlider, { start: `${handleAt * 100}%` }]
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
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityValue={{
        min: 0,
        max: Math.round(most),
        now: Math.round(now),
        text: valueText,
      }}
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
      style={[looks.slider, handlePlace, isFocused && looks.focused]}
      aria-valuemax={Math.round(most)}
      aria-valuemin={0}
      aria-valuenow={Math.round(now)}
      aria-valuetext={valueText}
      tabIndex={0}
    />
  )
}

// A phone follows its own language, the web follows the DirectionProvider.
export function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const WAVE_HEIGHT = 36
const HANDLE_REACH = 22

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    wave: {
      height: WAVE_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    bar: {
      width: 2.5,
      flexShrink: 1,
      marginHorizontal: 0.25,
      borderRadius: 2,
      backgroundColor: design.primary,
    },
    aheadBar: {
      backgroundColor: design.switchTrack,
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
    track: {
      minHeight: 44,
      flex: 1,
      justifyContent: 'center',
      touchAction: 'pan-y',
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
      borderColor: design.ring,
    },
  })

  return looks
}

prepareLooks(describeLooks)
