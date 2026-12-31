// How a tilt card works. How it looks is in tilt-card.tsx.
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
  View,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { readLayerShift } from './tilt-card-lean'
import { CardLight } from './tilt-card-light'
import { type ListenToPhone, useTilt } from './tilt-card-movement'

export interface TiltCardProps {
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

interface TiltCardRootProps extends TiltCardProps {
  usualRadius: number
  cardStyle: StyleProp<ViewStyle>
  shadowStyle: StyleProp<ViewStyle>
  surfaceStyle: StyleProp<ViewStyle>
  // How far the shadow moves as the card leans, in points.
  shadowWay: number
  // How small a pressed card gets.
  pressedScale: number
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

const EYE_DISTANCE = 900
const PRESS_MILLISECONDS = 120

export function TiltCardRoot({
  children,
  onPress,
  label,
  degrees = 8,
  light: hasLight = true,
  radius,
  listenToPhone,
  style,
  usualRadius,
  cardStyle,
  shadowStyle,
  surfaceStyle,
  shadowWay,
  pressedScale,
}: TiltCardRootProps) {
  const timeScale = useTimeScale()
  const [box, setBox] = useState({ width: 0, height: 0 })
  const { frame, across, down, strength, touches } = useTilt(listenToPhone)
  const pressScale = useAnimatedValue(1)

  const sharedTilt = useMemo(
    function shareTilt() {
      return { across, down, degrees }
    },
    [across, degrees, down],
  )

  const corners = { borderRadius: radius ?? usualRadius }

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
      { translateX: shiftWith(across, -shadowWay) },
      { translateY: shiftWith(down, -shadowWay) },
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
    scaleTo(pressedScale)
  }

  function rise() {
    scaleTo(1)
  }

  const inside = (
    <TiltContext value={sharedTilt}>
      {children}
      {hasLight && (
        <CardLight across={across} box={box} down={down} strength={strength} />
      )}
    </TiltContext>
  )

  return (
    <View onLayout={rememberBox} ref={frame} style={style} {...touches}>
      <Animated.View style={[cardStyle, lean]}>
        <Animated.View
          pointerEvents="none"
          style={[shadowStyle, corners, shadowMove]}
        />

        {onPress == null && (
          <View style={[surfaceStyle, corners]}>{inside}</View>
        )}

        {onPress != null && (
          <Pressable
            accessibilityLabel={label}
            accessibilityRole="button"
            onPress={onPress}
            onPressIn={sink}
            onPressOut={rise}
            style={[surfaceStyle, corners]}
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
