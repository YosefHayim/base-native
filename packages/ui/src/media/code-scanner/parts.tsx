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
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import {
  makeRoomAround,
  placeRestingFrame,
  readCodeCorners,
  type ScannedCode,
  type ScannerFrame,
  stepFrame,
} from './code-scanner-corners'
import {
  type CodeScannerWords,
  englishCodeScannerWords,
} from './code-scanner-words'

export type CodeScannerStatus = 'searching' | 'found' | 'invalid'

export interface CodeScannerProps {
  // The camera of the app. It fills the scanner.
  children?: ReactNode
  code?: ScannedCode | null
  status?: CodeScannerStatus
  label?: string
  words?: SomeWords<CodeScannerWords>
  torch?: boolean
  defaultTorch?: boolean
  onTorchChange?: (torch: boolean) => void
  onTypePress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ViewSize {
  width: number
  height: number
}

export function useCodeScanner({
  code = null,
  status = 'searching',
  label,
  words: passedWords,
  torch,
  defaultTorch = false,
  onTorchChange,
}: CodeScannerProps) {
  const [size, setSize] = useState<ViewSize | null>(null)
  const [isTorchOn, changeTorchOn] = useOwnValue(
    torch,
    defaultTorch,
    onTorchChange,
  )
  const codeInSight = useCodeInSight(code, status)

  const words = useWords('codeScanner', englishCodeScannerWords, {
    ...passedWords,
    scannerName: label ?? passedWords?.scannerName,
  })
  const messages = {
    searching: words.searching,
    found: words.found,
    invalid: words.invalid,
  }

  function rememberSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setSize({ width, height })
  }

  function switchTorch() {
    changeTorchOn(isTorchOn == false)
  }

  return {
    words,
    status,
    size,
    codeInSight,
    isTorchOn,
    message: messages[status],
    rememberSize,
    switchTorch,
  }
}

// A camera tells when it sees a code, but not when the code has gone. Without
// news for a moment, the frame goes home and searches again.
function useCodeInSight(
  code: ScannedCode | null,
  status: CodeScannerStatus,
): ScannedCode | null {
  const [lostCode, setLostCode] = useState<ScannedCode | null>(null)

  useEffect(
    function loseOldCode() {
      if (code == null || status != 'searching') {
        return
      }

      const timer = setTimeout(setLostCode, LOST_MILLISECONDS, code)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [code, status],
  )

  if (status == 'searching' && code == lostCode) {
    return null
  }

  return code
}

interface FramePlace {
  size: ViewSize
  code: ScannedCode | null
  status: CodeScannerStatus
}

// How long the brackets are: longer the surer the scanner is.
interface ArmShares {
  open: number
  touching: number
  closed: number
}

export function pickFrame(
  { size, code, status }: FramePlace,
  arms: ArmShares,
): ScannerFrame {
  let armShare = arms.open

  if (code != null) {
    armShare = arms.touching
  }

  if (status == 'found') {
    armShare = arms.closed
  }

  if (code == null) {
    return { corners: placeRestingFrame(size), armShare }
  }

  const corners = readCodeCorners(code)

  if (corners == null) {
    return { corners: placeRestingFrame(size), armShare }
  }

  return { corners: makeRoomAround(corners), armShare }
}

export function useMovingFrame(target: ScannerFrame): ScannerFrame {
  const isMotionReduced = useReducedMotion()
  const [shown, setShown] = useState(target)
  const onScreen = useRef(target)

  // The app hands over a new object with every picture of the camera.
  const targetPlace = JSON.stringify(target)

  const takeStep = useEffectEvent(function takeStep(milliseconds: number) {
    const nextFrame = stepFrame({
      shown: onScreen.current,
      target,
      milliseconds,
    })

    onScreen.current = nextFrame
    setShown(nextFrame)

    return nextFrame != target
  })

  useEffect(
    function followTarget() {
      if (targetPlace == '') {
        return
      }

      let lastMoment: number | null = null
      let animationFrame = requestAnimationFrame(moveOn)

      function moveOn(moment: number) {
        const milliseconds = moment - (lastMoment ?? moment - FIRST_STEP)
        const isStillMoving = takeStep(milliseconds)

        lastMoment = moment

        if (isStillMoving) {
          animationFrame = requestAnimationFrame(moveOn)
        }
      }

      return function stopFollowing() {
        cancelAnimationFrame(animationFrame)
      }
    },
    [targetPlace],
  )

  if (isMotionReduced) {
    return target
  }

  return shown
}

export function useBreath(isBreathing: boolean): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const glow = useAnimatedValue(1)

  useEffect(
    function breathe() {
      if (isBreathing == false || isMotionReduced) {
        const wake = Animated.timing(glow, {
          toValue: 1,
          duration: 120 * timeScale,
          useNativeDriver: canUseNativeDriver(),
        })

        wake.start()
        return
      }

      const breath = {
        duration: BREATH_MILLISECONDS,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: canUseNativeDriver(),
      }

      const breathing = Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { ...breath, toValue: 0.55 }),
          Animated.timing(glow, { ...breath, toValue: 1 }),
        ]),
      )

      breathing.start()

      return function stopBreathing() {
        breathing.stop()
      }
    },
    [glow, isBreathing, isMotionReduced, timeScale],
  )

  return glow
}

interface ScannerButtonProps {
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function TypeCodeButton({
  onPress,
  style,
  pressedStyle,
  children,
}: ScannerButtonProps) {
  function pickLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle]
  }

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={pickLook}>
      {children}
    </Pressable>
  )
}

export function TorchSwitch({
  label,
  isOn,
  onPress,
  style,
  pressedStyle,
  onStyle,
  children,
}: ScannerButtonProps & {
  label: string
  isOn: boolean
  onStyle: StyleProp<ViewStyle>
}) {
  function pickLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle, isOn && onStyle]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="switch"
      aria-checked={isOn}
      onPress={onPress}
      style={pickLook}
    >
      {children}
    </Pressable>
  )
}

const LOST_MILLISECONDS = 900
const BREATH_MILLISECONDS = 1500
const FIRST_STEP = 16
