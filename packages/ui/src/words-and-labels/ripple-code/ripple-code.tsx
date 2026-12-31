import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { isScreenReaderClick } from '../../buttons/confirm-slider/confirm-slider'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../../design/touchmade'
import { canUseNativeDriver } from '../../device/native-driver'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { readFrameSeconds } from '../../hooks/use-moving-pose'
import { useFadeScale, useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import {
  type QrCodeSize,
  QUIET_MODULES,
  readQrCodeSide,
  readQrModules,
} from '../../media/qr-code'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import {
  ageRipples,
  type CodePlace,
  floatSquare,
  listDarkPlaces,
  type Ripple,
  writeSquares,
} from './water'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    rippleCode: RippleCodeWords
  }
}

interface RippleCodeWords {
  qrCode: string
}

const englishWords = {
  // Only heard, with a screen reader.
  qrCode: 'QR code',
}

interface RippleCodeProps {
  text: string
  size?: QrCodeSize
  label?: string
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FingerOnWater {
  // Where the left top corner of the plate lies on the page.
  pageLeft: number
  pageTop: number
  startX: number
  startY: number
  hasMoved: boolean
  lastRipple: CodePlace
}

export function RippleCode({
  text,
  size = 'md',
  label,
  onPress,
  style,
  entrance,
}: RippleCodeProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const vibrate = useVibration()
  const timeScale = useTimeScale()
  const words = useWords('rippleCode', englishWords, { qrCode: label })
  const { ripples, startRipple } = useWater(timeScale)
  const { brightness, dim } = useCalmAnswer()
  const finger = useRef<FingerOnWater | null>(null)

  const code = useMemo(
    function readCode() {
      const modules = readQrModules(text)

      return {
        side: modules.side,
        darkPlaces: listDarkPlaces(modules.dark),
      }
    },
    [text],
  )

  const plateSide = readQrCodeSide(size)
  const plateModules = code.side + QUIET_MODULES * 2
  const moduleSide = plateSide / plateModules

  const squares = code.darkPlaces.map(function float(place) {
    return floatSquare(place, { codeSide: code.side, ripples })
  })

  function touchWater(place: CodePlace) {
    if (timeScale == 0) {
      dim()
      return
    }

    startRipple(place)
  }

  function readPlace(left: number, top: number): CodePlace {
    return {
      x: left / moduleSide - QUIET_MODULES,
      y: top / moduleSide - QUIET_MODULES,
    }
  }

  function startTouch(event: GestureResponderEvent) {
    const { locationX, locationY, pageX, pageY } = event.nativeEvent
    const place = readPlace(locationX, locationY)

    finger.current = {
      pageLeft: pageX - locationX,
      pageTop: pageY - locationY,
      startX: pageX,
      startY: pageY,
      hasMoved: false,
      lastRipple: place,
    }

    vibrate('tick')
    touchWater(place)
  }

  // A finger that moves over the water pulls new ripples behind it.
  function followTouch(event: GestureResponderEvent) {
    if (finger.current == null) {
      return
    }

    const { pageX, pageY } = event.nativeEvent
    const { pageLeft, pageTop, startX, startY, lastRipple } = finger.current

    if (Math.hypot(pageX - startX, pageY - startY) > PRESS_REACH) {
      finger.current.hasMoved = true
    }

    const place = readPlace(pageX - pageLeft, pageY - pageTop)
    const way = Math.hypot(place.x - lastRipple.x, place.y - lastRipple.y)

    if (way < code.side * WAKE_SHARE || timeScale == 0) {
      return
    }

    finger.current.lastRipple = place
    startRipple(place)
  }

  function endTouch() {
    const isPress = finger.current?.hasMoved == false

    finger.current = null

    if (isPress) {
      onPress?.()
    }
  }

  function dropTouch() {
    finger.current = null
  }

  function pressInTheMiddle() {
    const middle = { x: code.side / 2, y: code.side / 2 }

    vibrate('tick')
    touchWater(middle)
    onPress?.()
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()

    if (repeat != true) {
      pressInTheMiddle()
    }
  }

  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      pressInTheMiddle()
    }
  }

  const plateShape = { width: plateSide, height: plateSide }

  return (
    <Entrance preset={entrance} style={[plateShape, style]}>
      <View
        accessibilityActions={PRESS_ACTIONS}
        accessibilityLabel={words.qrCode}
        accessibilityRole="button"
        accessible
        onAccessibilityAction={pressInTheMiddle}
        onKeyDown={handleKeyDown}
        onResponderGrant={startTouch}
        onResponderMove={followTouch}
        onResponderRelease={endTouch}
        onResponderTerminate={dropTouch}
        onStartShouldSetResponder={takeTouch}
        style={[styles.plate, plateShape]}
        tabIndex={0}
        {...(Platform.OS == 'web' && { onClick: handleWebClick })}
      >
        <Animated.View pointerEvents="none" style={{ opacity: brightness }}>
          <Svg
            height={plateSide}
            viewBox={`${-QUIET_MODULES} ${-QUIET_MODULES} ${plateModules} ${plateModules}`}
            width={plateSide}
          >
            <Path d={writeSquares(squares)} fill={design.qrInk} />
          </Svg>
        </Animated.View>
      </View>
    </Entrance>
  )
}

function useWater(timeScale: number) {
  const [ripples, setRipples] = useState<readonly Ripple[]>([])
  const lastFrameTime = useRef<number | null>(null)

  function startRipple(place: CodePlace) {
    setRipples(function addRipple(current) {
      return [...current, { ...place, age: 0 }]
    })
  }

  useEffect(
    function moveUntilFlat() {
      if (ripples.length == 0) {
        lastFrameTime.current = null
        return
      }

      const nextFrame = requestAnimationFrame(function drawFrame(frameTime) {
        const seconds = readFrameSeconds(lastFrameTime.current, frameTime)

        lastFrameTime.current = frameTime

        // Somebody asked for less movement while the water still moved.
        if (timeScale == 0) {
          setRipples([])
          return
        }

        // In a calm app the same ripple takes longer.
        setRipples(function moveOn(current) {
          return ageRipples(current, seconds / timeScale)
        })
      })

      return function skipFrame() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [ripples, timeScale],
  )

  return { ripples, startRipple }
}

// With less motion nothing travels. The code only gets paler for a moment.
function useCalmAnswer() {
  const fadeScale = useFadeScale()
  const brightness = useAnimatedValue(1)

  function dim() {
    const useNativeDriver = canUseNativeDriver()

    const answer = Animated.sequence([
      Animated.timing(brightness, {
        toValue: PALE_OPACITY,
        duration: DIM_MILLISECONDS * fadeScale,
        useNativeDriver,
      }),
      Animated.timing(brightness, {
        toValue: 1,
        duration: DIM_MILLISECONDS * 2 * fadeScale,
        useNativeDriver,
      }),
    ])

    answer.start()
  }

  return { brightness, dim }
}

// A finger may tremble this far, in points, and it is still a press.
const PRESS_REACH = 8
// How much of the code lies between two ripples of a moving finger.
const WAKE_SHARE = 0.16

const PALE_OPACITY = 0.55
const DIM_MILLISECONDS = 140

const PRESS_ACTIONS = [{ name: 'activate' }]

function takeTouch() {
  return true
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      borderRadius: design.radiusMedium,
      backgroundColor: design.qrPlate,
      cursor: 'pointer',
      userSelect: 'none',
      ...scrollsUpAndDown,
    },
  })

  return styles
}

prepareStyles(createStyles)
