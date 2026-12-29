import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { readLayerShift } from './tilt-card-lean'
import { CardLight } from './tilt-card-light'
import { type ListenToPhone, useTilt } from './tilt-card-movement'

export type { PhoneAngle } from './tilt-card-lean'
export type { ListenToPhone } from './tilt-card-movement'

interface TiltCardProps {
  children: ReactNode
  onPress?: () => void
  // What a screen reader says for the press. Needed with `onPress`.
  label?: string
  // How far it leans at the edge.
  degrees?: number
  light?: boolean
  radius?: number
  listenToPhone?: ListenToPhone
  style?: StyleProp<ViewStyle>
}

interface TiltLayerProps {
  children: ReactNode
  // How high it floats over the card, in points. Below zero it lies deeper.
  depth: number
  style?: StyleProp<ViewStyle>
}

interface SharedTilt {
  across: Animated.Value
  down: Animated.Value
  degrees: number
}

const TiltContext = createContext<SharedTilt | null>(null)

export function TiltCard({
  children,
  onPress,
  label,
  degrees = 8,
  light: hasLight = true,
  radius,
  listenToPhone,
  style,
}: TiltCardProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const [box, setBox] = useState({ width: 0, height: 0 })
  const { frame, across, down, strength, touches } = useTilt(listenToPhone)
  const [pressScale] = useState(function createPressScale() {
    return new Animated.Value(1)
  })

  const sharedTilt = useMemo(
    function shareTilt() {
      return { across, down, degrees }
    },
    [across, degrees, down],
  )

  const corners = { borderRadius: radius ?? design.radiusExtraLarge }

  const lean = {
    transform: [
      { perspective: EYE_DISTANCE },
      { rotateX: turnAround(down, -degrees) },
      { rotateY: turnAround(across, degrees) },
      { scale: pressScale },
    ],
  }

  // The side that comes up throws its shadow further.
  const shadowMove = {
    opacity: strength.interpolate({
      inputRange: [0, 1],
      outputRange: [0.4, 1],
      extrapolate: 'clamp',
    }),
    transform: [
      { translateX: shiftWith(across, -SHADOW_WAY) },
      { translateY: shiftWith(down, -SHADOW_WAY) },
    ],
  }

  function rememberBox({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    setBox({ width, height })
  }

  function scaleTo(nextScale: number) {
    const pressing = Animated.timing(pressScale, {
      toValue: nextScale,
      duration: PRESS_MILLISECONDS * timeScale,
      useNativeDriver: canUseNativeDriver(),
    })

    pressing.start()
  }

  function sink() {
    scaleTo(PRESSED_SCALE)
  }

  function rise() {
    scaleTo(1)
  }

  const inside = (
    <TiltContext.Provider value={sharedTilt}>
      {children}
      {hasLight && (
        <CardLight across={across} box={box} down={down} strength={strength} />
      )}
    </TiltContext.Provider>
  )

  return (
    <View onLayout={rememberBox} ref={frame} style={style} {...touches}>
      <Animated.View style={[looks.card, lean]}>
        <Animated.View
          pointerEvents="none"
          style={[looks.shadow, corners, shadowMove]}
        />

        {onPress == null && (
          <View style={[looks.surface, corners]}>{inside}</View>
        )}

        {onPress != null && (
          <Pressable
            accessibilityLabel={label}
            accessibilityRole="button"
            onPress={onPress}
            onPressIn={sink}
            onPressOut={rise}
            style={[looks.surface, corners]}
          >
            {inside}
          </Pressable>
        )}
      </Animated.View>
    </View>
  )
}

// Only inside a TiltCard. Anywhere else it is a plain box.
export function TiltLayer({ children, depth, style }: TiltLayerProps) {
  const tilt = useContext(TiltContext)

  if (tilt == null) {
    return <View style={style}>{children}</View>
  }

  const way = readLayerShift(depth, tilt.degrees)

  const shift = {
    transform: [
      { translateX: shiftWith(tilt.across, way) },
      { translateY: shiftWith(tilt.down, way) },
    ],
  }

  return <Animated.View style={[style, shift]}>{children}</Animated.View>
}

function turnAround(lean: Animated.Value, degrees: number) {
  return lean.interpolate({
    inputRange: [-1, 1],
    outputRange: [`${-degrees}deg`, `${degrees}deg`],
  })
}

function shiftWith(lean: Animated.Value, way: number) {
  return lean.interpolate({ inputRange: [-1, 1], outputRange: [-way, way] })
}

const EYE_DISTANCE = 900
const SHADOW_WAY = 9
const SHADOW_INSET = 10
const PRESSED_SCALE = 0.98
const PRESS_MILLISECONDS = 120

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      flexGrow: 1,
    },
    // Smaller than the card, so only the shadow itself ever shows.
    shadow: {
      position: 'absolute',
      top: SHADOW_INSET,
      bottom: SHADOW_INSET,
      start: SHADOW_INSET,
      end: SHADOW_INSET,
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    surface: {
      flexGrow: 1,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
  })

  return looks
}

prepareLooks(describeLooks)
