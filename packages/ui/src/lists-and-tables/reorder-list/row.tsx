import {
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { canUseNativeDriver } from '../../device/native-driver'
import { neverScrolls, scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'

export type ReorderListLayout = 'handle' | 'row'

export interface ReorderRowActions {
  followFinger: (top: number) => void
}

// How a row looks. It comes from reorder-list.tsx.
export interface ReorderRowStyles {
  card: StyleProp<ViewStyle>
  liftedCard: StyleProp<ViewStyle>
  liftedWholeRow: StyleProp<ViewStyle>
  content: StyleProp<ViewStyle>
  handle: StyleProp<ViewStyle>
  shadow: ViewStyle
  gap: StyleProp<ViewStyle>
}

export interface ReorderRowInks {
  handle: string
  liftedHandle: string
  fixedMark: string
}

interface ReorderRowProps {
  rowStyles: ReorderRowStyles
  inks: ReorderRowInks
  children: ReactNode
  ref: Ref<ReorderRowActions>
  top: number
  layout: ReorderListLayout
  grip: ViewProps | null
  hasPlaces: boolean
  measured: boolean
  lifted: boolean
  followsFinger: boolean
  fixed: boolean
  onHeightChange: (height: number) => void
}

interface GapProps {
  top: number
  height: number
  style?: StyleProp<ViewStyle>
}

interface PlaceMove {
  place: Animated.Value
  top: number
  isMotionReduced: boolean
}

export function ReorderRow({
  children,
  ref,
  top,
  layout,
  grip,
  hasPlaces,
  measured,
  lifted,
  followsFinger,
  fixed,
  onHeightChange,
  rowStyles,
  inks,
}: ReorderRowProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const hasFirstPlace = useRef(false)
  const [isOnTop, setIsOnTop] = useState(lifted)

  const place = useAnimatedValue(top)

  const lift = useAnimatedValue(0)

  // A row that was let go stays above the others until it has landed.
  if (lifted && isOnTop == false) {
    setIsOnTop(true)
  }

  useImperativeHandle(
    ref,
    function shareActions() {
      return {
        followFinger(nextTop: number) {
          place.setValue(nextTop)
        },
      }
    },
    [place],
  )

  useLayoutEffect(
    function goToPlace() {
      if (measured == false || followsFinger) {
        return
      }

      if (hasFirstPlace.current == false) {
        hasFirstPlace.current = true
        place.setValue(top)
        return
      }

      const move = createMove({ place, top, isMotionReduced })

      move.start(function rememberLanding({ finished }) {
        if (finished && lifted == false) {
          setIsOnTop(false)
        }
      })
    },
    [followsFinger, isMotionReduced, lifted, measured, place, top],
  )

  useEffect(
    function riseOrSink() {
      const rise = Animated.timing(lift, {
        toValue: Number(lifted),
        duration: LIFT_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      rise.start()
    },
    [lift, lifted, timeScale],
  )

  function measureHeight(event: LayoutChangeEvent) {
    onHeightChange(event.nativeEvent.layout.height)
  }

  const scale = lift.interpolate({
    inputRange: [0, 1],
    outputRange: [1, LIFTED_SCALE],
  })

  let handleInk = inks.handle

  if (lifted) {
    handleInk = inks.liftedHandle
  }

  return (
    <Animated.View
      onLayout={measureHeight}
      role="listitem"
      style={[
        hasPlaces && styles.placed,
        hasPlaces && { transform: [{ translateY: place }, { scale }] },
        hasPlaces && measured == false && styles.unseen,
        isOnTop && styles.onTop,
      ]}
    >
      <Animated.View style={[rowStyles.shadow, { opacity: lift }]} />

      <View
        style={[
          rowStyles.card,
          layout == 'row' && grip != null && styles.wholeGrip,
          lifted && rowStyles.liftedCard,
          lifted && layout == 'row' && rowStyles.liftedWholeRow,
        ]}
        {...(layout == 'row' && grip)}
      >
        <View style={rowStyles.content}>{children}</View>

        {layout == 'handle' && fixed == false && (
          <View
            style={[rowStyles.handle, grip != null && styles.handleGrip]}
            {...grip}
          >
            <HandleDots ink={handleInk} />
          </View>
        )}

        {fixed && (
          <View style={rowStyles.handle}>
            <FixedMark ink={inks.fixedMark} />
          </View>
        )}
      </View>
    </Animated.View>
  )
}

// The gap the others leave: it shows where the row will land.
export function ReorderGap({ top, height, style }: GapProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const place = useAnimatedValue(top)

  useEffect(
    function moveAlong() {
      createMove({ place, top, isMotionReduced }).start()
    },
    [isMotionReduced, place, top],
  )

  return (
    <Animated.View
      style={[
        styles.gap,
        style,
        { height, transform: [{ translateY: place }] },
      ]}
    />
  )
}

interface MarkProps {
  ink: string
}

function HandleDots({ ink }: MarkProps) {
  return (
    <Svg height={18} viewBox="0 0 12 18" width={12}>
      <Circle cx={2.5} cy={3} fill={ink} r={1.5} />
      <Circle cx={9.5} cy={3} fill={ink} r={1.5} />
      <Circle cx={2.5} cy={9} fill={ink} r={1.5} />
      <Circle cx={9.5} cy={9} fill={ink} r={1.5} />
      <Circle cx={2.5} cy={15} fill={ink} r={1.5} />
      <Circle cx={9.5} cy={15} fill={ink} r={1.5} />
    </Svg>
  )
}

function FixedMark({ ink }: MarkProps) {
  return (
    <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
      <Path
        d="M5 7V5a3 3 0 0 1 6 0v2M4.5 7h7A1.5 1.5 0 0 1 13 8.5v4a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 12.5v-4A1.5 1.5 0 0 1 4.5 7z"
        stroke={ink}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.4}
      />
    </Svg>
  )
}

const LIFT_MILLISECONDS = 160
const LIFTED_SCALE = 1.02

function createMove({ place, top, isMotionReduced }: PlaceMove) {
  if (isMotionReduced) {
    return Animated.timing(place, {
      toValue: top,
      duration: 0,
      useNativeDriver: canUseNativeDriver(),
    })
  }

  return Animated.spring(place, {
    toValue: top,
    stiffness: 420,
    damping: 36,
    mass: 0.9,
    useNativeDriver: canUseNativeDriver(),
  })
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    placed: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
    },
    unseen: {
      opacity: 0,
    },
    onTop: {
      zIndex: 2,
    },
    wholeGrip: {
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    // The mark of the keyboard stays inside the row.
    handleGrip: {
      borderRadius: design.radiusExtraLarge,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
      ...drawInsideRing(design.radiusExtraLarge, 5),
    },
    gap: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
  })

  return styles
}

prepareStyles(createStyles)
