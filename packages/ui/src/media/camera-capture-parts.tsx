import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { pickImportance } from '../device/screen-reader-reach'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type CameraCaptureWords,
  englishCameraCaptureWords,
} from './camera-capture-words'
import {
  type CameraZoomStep,
  readZoomAtPlace,
  readZoomPlace,
} from './camera-capture-zoom'

export interface CameraCaptureMode {
  id: string
  label: string
  films?: boolean
}

export interface CameraCaptureProps {
  // The camera of the app. It fills the picture.
  children?: ReactNode
  modes?: readonly CameraCaptureMode[]
  mode?: string
  defaultMode?: string
  onModeChange?: (mode: string) => void
  onCapture?: () => void
  recording?: boolean
  onRecordingChange?: (recording: boolean) => void
  holdToFilm?: boolean
  maxSeconds?: number
  zoomSteps?: readonly CameraZoomStep[]
  zoom?: number
  defaultZoom?: number
  onZoomChange?: (zoom: number) => void
  grid?: boolean
  defaultGrid?: boolean
  onGridChange?: (grid: boolean) => void
  onFlip?: () => void
  lastPicture?: ReactNode
  onLastPicturePress?: () => void
  words?: SomeWords<CameraCaptureWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function useCameraCapture({
  modes: passedModes,
  mode,
  defaultMode = passedModes?.[0]?.id ?? 'picture',
  onModeChange,
  onCapture,
  recording,
  onRecordingChange,
  maxSeconds,
  zoomSteps = NO_STEPS,
  zoom,
  defaultZoom = zoomSteps[0]?.value ?? 0,
  onZoomChange,
  grid,
  defaultGrid = false,
  onGridChange,
  words: passedWords,
}: CameraCaptureProps) {
  const [currentMode, changeMode] = useOwnValue(mode, defaultMode, onModeChange)
  const [isRecording, setIsRecording] = useOwnValue(
    recording,
    false,
    onRecordingChange,
  )
  const [shownZoom, changeZoom] = useOwnValue(zoom, defaultZoom, onZoomChange)
  const [isGridShown, changeGridShown] = useOwnValue(
    grid,
    defaultGrid,
    onGridChange,
  )
  const [pictureCount, setPictureCount] = useState(0)

  const words = useWords(
    'cameraCapture',
    englishCameraCaptureWords,
    passedWords,
  )
  const defaultModes: readonly CameraCaptureMode[] = [
    { id: 'picture', label: words.photo },
    { id: 'video', label: words.video, films: true },
  ]
  const modes = passedModes ?? defaultModes

  const chosenMode = modes.find(function isChosen(possibleMode) {
    return possibleMode.id == currentMode
  })
  const isFilmMode = chosenMode?.films == true

  const filmedSeconds = useFilmedSeconds(isRecording)
  const isTimeUp = maxSeconds != null && filmedSeconds >= maxSeconds

  const stopAtTheEnd = useEffectEvent(function stopAtTheEnd() {
    changeRecording(false)
  })

  useEffect(
    function endWhenTimeIsUp() {
      if (isTimeUp) {
        stopAtTheEnd()
      }
    },
    [isTimeUp],
  )

  function changeRecording(nextRecording: boolean) {
    if (nextRecording == isRecording) {
      return
    }

    setIsRecording(nextRecording)
  }

  function takePicture() {
    setPictureCount(pictureCount + 1)
    onCapture?.()
  }

  function changeZoomPlace(place: number) {
    const nextZoom = readZoomAtPlace(place, zoomSteps)

    changeZoom(nextZoom)
  }

  function switchGrid() {
    changeGridShown(isGridShown == false)
  }

  function pickShutterLabel() {
    if (isRecording) {
      return words.stopFilming
    }

    if (isFilmMode) {
      return words.startFilming
    }

    return words.takePicture
  }

  return {
    words,
    modes,
    chosenModeId: chosenMode?.id,
    isFilmMode,
    isRecording,
    isGridShown,
    pictureCount,
    filmedSeconds,
    timeShare: readTimeShare(filmedSeconds, maxSeconds),
    zoomSteps,
    zoomPlace: readZoomPlace(shownZoom, zoomSteps),
    shutterLabel: pickShutterLabel(),
    changeMode,
    changeRecording,
    changeZoomPlace,
    takePicture,
    switchGrid,
  }
}

interface GridSwitchProps {
  label: string
  isOn: boolean
  onPress: () => void
  style: StyleProp<ViewStyle>
  onStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function GridSwitch({
  label,
  isOn,
  onPress,
  style,
  onStyle,
  children,
}: GridSwitchProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="switch"
      aria-checked={isOn}
      onPress={onPress}
      style={[style, isOn && onStyle]}
    >
      {children}
    </Pressable>
  )
}

interface CameraCornerButtonProps {
  label: string
  disabled: boolean
  onPress: (() => void) | undefined
  style: StyleProp<ViewStyle>
  pressedStyle?: StyleProp<ViewStyle>
  children: ReactNode
}

export function CameraCornerButton({
  label,
  disabled,
  onPress,
  style,
  pressedStyle,
  children,
}: CameraCornerButtonProps) {
  function pickLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={pickLook}
    >
      {children}
    </Pressable>
  )
}

interface BlinkProps {
  count: number
  style: StyleProp<ViewStyle>
}

// The picture goes dark for a blink, so the hand knows it was taken.
export function Blink({ count, style }: BlinkProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const darkness = useAnimatedValue(0)

  useEffect(
    function blinkOnce() {
      if (count == 0 || isMotionReduced) {
        return
      }

      darkness.setValue(0.85)

      const opening = Animated.timing(darkness, {
        toValue: 0,
        duration: BLINK_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      opening.start()

      return function stopBlink() {
        opening.stop()
        darkness.setValue(0)
      }
    },
    [count, darkness, isMotionReduced, timeScale],
  )

  return (
    <Animated.View
      pointerEvents="none"
      style={[style, { opacity: darkness }]}
    />
  )
}

interface ModeRowProps {
  modes: readonly CameraCaptureMode[]
  chosenId: string | undefined
  label: string
  disabled: boolean
  hidden: boolean
  onChoose: (id: string) => void
  style: StyleProp<ViewStyle>
  hiddenStyle: StyleProp<ViewStyle>
  lineStyle: StyleProp<ViewStyle>
  modeStyle: StyleProp<ViewStyle>
  wordsStyle: StyleProp<TextStyle>
  chosenWordsStyle: StyleProp<TextStyle>
}

// The words move, not the mark: the chosen mode always stands over the shutter.
export function ModeRow({
  modes,
  chosenId,
  label,
  disabled,
  hidden,
  onChoose,
  style,
  hiddenStyle,
  lineStyle,
  modeStyle,
  wordsStyle,
  chosenWordsStyle,
}: ModeRowProps) {
  const timeScale = useTimeScale()
  const [lineWidth, setLineWidth] = useState(0)
  const [middles, setMiddles] = useState<ReadonlyMap<string, number>>(new Map())
  const hasPlace = useRef(false)
  const shift = useAnimatedValue(0)

  const middle = middles.get(chosenId ?? '')

  useEffect(
    function bringToTheMiddle() {
      if (middle == null || lineWidth == 0) {
        return
      }

      let milliseconds = MODE_MILLISECONDS * timeScale

      if (hasPlace.current == false) {
        milliseconds = 0
      }

      hasPlace.current = true

      const glide = Animated.timing(shift, {
        toValue: lineWidth / 2 - middle,
        duration: milliseconds,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      glide.start()
    },
    [lineWidth, middle, shift, timeScale],
  )

  if (modes.length < 2) {
    return null
  }

  function rememberLineWidth(event: LayoutChangeEvent) {
    setLineWidth(event.nativeEvent.layout.width)
  }

  function renderMode(possibleMode: CameraCaptureMode) {
    const isChosen = possibleMode.id == chosenId

    function chooseMode() {
      onChoose(possibleMode.id)
    }

    function rememberMiddle(event: LayoutChangeEvent) {
      const { x, width } = event.nativeEvent.layout

      setMiddles(function addMiddle(oldMiddles) {
        return new Map(oldMiddles).set(possibleMode.id, x + width / 2)
      })
    }

    return (
      <Pressable
        accessibilityRole="radio"
        aria-disabled={disabled}
        aria-checked={isChosen}
        disabled={disabled}
        key={possibleMode.id}
        onLayout={rememberMiddle}
        onPress={chooseMode}
        style={modeStyle}
      >
        <Text style={[wordsStyle, isChosen && chosenWordsStyle]}>
          {possibleMode.label}
        </Text>
      </Pressable>
    )
  }

  return (
    <View
      accessibilityElementsHidden={hidden}
      aria-hidden={hidden}
      aria-label={label}
      importantForAccessibility={pickImportance(hidden)}
      role="radiogroup"
      style={[style, hidden && hiddenStyle]}
    >
      <Animated.View
        onLayout={rememberLineWidth}
        style={[lineStyle, { transform: [{ translateX: shift }] }]}
      >
        {modes.map(renderMode)}
      </Animated.View>
    </View>
  )
}

const NO_STEPS: readonly CameraZoomStep[] = []
const CLOCK_STEP_MILLISECONDS = 100
const BLINK_MILLISECONDS = 220
const MODE_MILLISECONDS = 260

function readTimeShare(seconds: number, maxSeconds: number | undefined) {
  if (maxSeconds == null || maxSeconds <= 0) {
    return 0
  }

  return Math.min(seconds / maxSeconds, 1)
}

function useFilmedSeconds(isRecording: boolean): number {
  const [seconds, setSeconds] = useState(0)

  useEffect(
    function countWhileFilming() {
      if (isRecording == false) {
        return
      }

      const startedAt = Date.now()

      const clock = setInterval(function countOn() {
        setSeconds((Date.now() - startedAt) / 1000)
      }, CLOCK_STEP_MILLISECONDS)

      return function stopCounting() {
        clearInterval(clock)
        setSeconds(0)
      }
    },
    [isRecording],
  )

  return seconds
}
