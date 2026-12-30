import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { FormatValue } from '../charts/chart-reading'
import type { PlotSize } from '../charts/chart-scale'
import { ChartShape } from '../charts/chart-shape'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { scrollsUpAndDown } from '../device/web-touches'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { glideEase } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useSidewaysDrag } from '../hooks/use-sideways-drag'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { PriceField } from './price-range-fields'
import {
  countInRange,
  decidePart,
  type GrabbedPart,
  moveRange,
  type PriceHandle,
  type PriceRangeValue,
  pickGrabbedPart,
  placeTypedPrice,
  type RangeGrab,
  readActionSteps,
  readNextPrice,
  readPriceShare,
  settleRange,
} from './price-range-rules'

export { countInRange, type PriceRangeValue } from './price-range-rules'

const englishWords = {
  lowestPrice: 'Lowest price',
  highestPrice: 'Highest price',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    priceRange: typeof englishWords
  }
}

interface PriceRangeProps {
  label: string
  // How many there are in each bar, from the lowest price to the highest.
  counts: readonly number[]
  min: number
  max: number
  step?: number
  value?: PriceRangeValue
  defaultValue?: PriceRangeValue
  onValueChange?: (nextRange: PriceRangeValue) => void
  formatValue?: FormatValue
  // The far end also stands for everything above it.
  openEnded?: boolean
  countLabel?: string
  words?: SomeWords<typeof englishWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FingerStart extends RangeGrab {
  pageX: number
}

interface RangeHandleProps {
  handle: PriceHandle
  held: boolean
  label: string
  limits: PriceRangeValue
  place: Animated.AnimatedInterpolation<number>
  price: number
  spokenPrice: string
  disabled: boolean
  onStep: (handle: PriceHandle, steps: number) => void
}

export function PriceRange({
  label,
  counts,
  min,
  max,
  step = 1,
  value,
  defaultValue = [min, max],
  onValueChange,
  formatValue = String,
  openEnded = false,
  countLabel,
  words: passedWords,
  disabled = false,
  style,
  entrance,
}: PriceRangeProps) {
  const words = useWords('priceRange', englishWords, passedWords)
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const timeScale = useTimeScale()
  const [range, setRange] = useOwnValue(value, defaultValue, onValueChange)
  const [railWidth, setRailWidth] = useState(0)
  const [heldPart, setHeldPart] = useState<GrabbedPart | null>(null)
  const fingerStart = useRef<FingerStart | null>(null)

  const [lowest, highest] = range
  const scale = { min, max, step }
  const lowestTarget = readPriceShare(lowest, scale)
  const highestTarget = readPriceShare(highest, scale)

  const lowestShare = useAnimatedValue(lowestTarget)
  const highestShare = useAnimatedValue(highestTarget)

  useEffect(
    function settleHandles() {
      if (heldPart != null) {
        return
      }

      const timing = {
        duration: SETTLE_MILLISECONDS * timeScale,
        easing: glideEase,
        // The width of the colored part moves too, which the phone's own driver
        // can't do.
        useNativeDriver: false,
      }

      const settling = Animated.parallel([
        Animated.timing(lowestShare, { ...timing, toValue: lowestTarget }),
        Animated.timing(highestShare, { ...timing, toValue: highestTarget }),
      ])

      settling.start()
    },
    [
      heldPart,
      highestShare,
      highestTarget,
      lowestShare,
      lowestTarget,
      timeScale,
    ],
  )

  function changeRange(nextRange: PriceRangeValue) {
    const [nextLowest, nextHighest] = nextRange

    if (nextLowest == lowest && nextHighest == highest) {
      return
    }

    setRange(nextRange)
  }

  function readMovedPrice(event: GestureResponderEvent, start: FingerStart) {
    let movedForward = event.nativeEvent.pageX - start.pageX

    if (isRightToLeft) {
      movedForward = -movedForward
    }

    return (movedForward / railWidth) * (max - min)
  }

  function readFingerPlace(event: GestureResponderEvent) {
    const place = event.nativeEvent.locationX - HANDLE_SIDE / 2

    if (isRightToLeft) {
      return railWidth - place
    }

    return place
  }

  function grab(event: GestureResponderEvent) {
    const place = readFingerPlace(event)
    const lowestPlace = lowestTarget * railWidth
    const highestPlace = highestTarget * railWidth

    const part = pickGrabbedPart({
      place,
      lowestPlace,
      highestPlace,
      reach: TOUCH_REACH,
    })

    const priceUnderFinger = min + (place / railWidth) * (max - min)
    let grabbedRange = range

    // A tap beside the handles brings the nearest one to the finger.
    if (part == 'lowest' && lowestPlace - place > TOUCH_REACH) {
      grabbedRange = [priceUnderFinger, highest]
    }

    if (part == 'highest' && place - highestPlace > TOUCH_REACH) {
      grabbedRange = [lowest, priceUnderFinger]
    }

    fingerStart.current = {
      part,
      range: grabbedRange,
      pageX: event.nativeEvent.pageX,
    }

    setHeldPart(part)
  }

  function follow(event: GestureResponderEvent) {
    const start = fingerStart.current

    if (start == null) {
      return
    }

    const movedPrice = readMovedPrice(event, start)

    start.part = decidePart(start.part, movedPrice)

    const [lowestUnderFinger, highestUnderFinger] = moveRange(
      start,
      movedPrice,
      scale,
    )

    lowestShare.setValue(readPriceShare(lowestUnderFinger, scale))
    highestShare.setValue(readPriceShare(highestUnderFinger, scale))
    setHeldPart(start.part)
    changeRange(settleRange(start, movedPrice, scale))
  }

  // A press never moved, so only here its handle comes to the finger.
  function finish(event: GestureResponderEvent) {
    follow(event)
    letGo()
  }

  function letGo() {
    fingerStart.current = null
    setHeldPart(null)
  }

  function canTakeTouch() {
    return disabled == false && railWidth > 0
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canTakeTouch,
    onStart: grab,
    onMove: follow,
    onEnd: finish,
    onLose: letGo,
  })

  function stepHandle(handle: PriceHandle, steps: number) {
    let price = highest

    if (handle == 'lowest') {
      price = lowest
    }

    const movedPrice = readNextPrice(price, steps, scale) - price

    changeRange(settleRange({ part: handle, range }, movedPrice, scale))
  }

  function changeTypedPrice(handle: PriceHandle, price: number) {
    changeRange(placeTypedPrice(range, { handle, price }, scale))
  }

  function measureRail(event: LayoutChangeEvent) {
    setRailWidth(event.nativeEvent.layout.width - HANDLE_SIDE)
  }

  function placeOnRail(share: Animated.Value) {
    let farEnd = railWidth

    if (isRightToLeft) {
      farEnd = -railWidth
    }

    return share.interpolate({ inputRange: [0, 1], outputRange: [0, farEnd] })
  }

  function writeHighest() {
    if (openEnded && highest >= max) {
      return `${formatValue(highest)}+`
    }

    return formatValue(highest)
  }

  const highestCount = Math.max(1, ...counts)
  const heights = counts.map(function readHeight(count) {
    return count / highestCount
  })

  const bars = (
    <ChartShape
      amounts={[heights]}
      drawsIn={true}
      isMirrored={isRightToLeft}
      isSmall={true}
      size={{ ...PLOT, width: railWidth }}
      type="bars"
    />
  )

  const chosenWidth = Animated.subtract(highestShare, lowestShare).interpolate({
    inputRange: [0, 1],
    outputRange: [0, railWidth],
  })
  const chosenStart = placeOnRail(lowestShare)
  const barsStart = Animated.multiply(chosenStart, -1)

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View style={styles.heading}>
        <Text style={styles.label}>{label}</Text>

        {countLabel != null && (
          <Text style={styles.count}>
            {`${countInRange(counts, range, scale)} ${countLabel}`}
          </Text>
        )}
      </View>

      <View {...frameTouches}>
        <View
          {...pictureTouches}
          onLayout={measureRail}
          style={[styles.touchArea, disabled && styles.disabled]}
        >
          {railWidth > 0 && (
            <>
              <View style={styles.plot}>
                <View style={styles.otherBars}>{bars}</View>
                <View style={styles.rail} />

                <Animated.View
                  style={[
                    styles.chosenPart,
                    {
                      width: chosenWidth,
                      transform: [{ translateX: chosenStart }],
                    },
                  ]}
                >
                  <Animated.View
                    style={[
                      styles.chosenBars,
                      {
                        width: railWidth,
                        transform: [{ translateX: barsStart }],
                      },
                    ]}
                  >
                    {bars}
                  </Animated.View>

                  <View style={styles.chosenRail} />
                </Animated.View>
              </View>

              <RangeHandle
                disabled={disabled}
                handle="lowest"
                held={heldPart == 'lowest' || heldPart == 'both'}
                label={words.lowestPrice}
                limits={[min, highest]}
                onStep={stepHandle}
                place={chosenStart}
                price={lowest}
                spokenPrice={formatValue(lowest)}
              />

              <RangeHandle
                disabled={disabled}
                handle="highest"
                held={heldPart == 'highest' || heldPart == 'both'}
                label={words.highestPrice}
                limits={[lowest, max]}
                onStep={stepHandle}
                place={placeOnRail(highestShare)}
                price={highest}
                spokenPrice={writeHighest()}
              />
            </>
          )}
        </View>
      </View>

      <View style={styles.fields}>
        <PriceField
          disabled={disabled}
          handle="lowest"
          label={words.lowestPrice}
          onPriceTyped={changeTypedPrice}
          price={lowest}
          shownPrice={formatValue(lowest)}
        />

        <View style={styles.dash} />

        <PriceField
          disabled={disabled}
          handle="highest"
          label={words.highestPrice}
          onPriceTyped={changeTypedPrice}
          price={highest}
          shownPrice={writeHighest()}
        />
      </View>
    </Entrance>
  )
}

function RangeHandle({
  handle,
  held,
  label,
  limits,
  place,
  price,
  spokenPrice,
  disabled,
  onStep,
}: RangeHandleProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const size = useAnimatedValue(1)

  useEffect(
    function growUnderFinger() {
      let target = 1

      if (held && isMotionReduced == false) {
        target = HELD_SIZE
      }

      const growing = Animated.spring(size, {
        toValue: target,
        stiffness: 420,
        damping: 26,
        useNativeDriver: false,
      })

      growing.start()
    },
    [held, isMotionReduced, size],
  )

  function handleKeyDown(event: KeyDownEvent) {
    const steps = readKeySteps(event.nativeEvent.key, isRightToLeft)

    if (steps == 0 || disabled) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()
    onStep(handle, steps)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    const steps = readActionSteps(event.nativeEvent.actionName, disabled)

    if (steps == 0) {
      return
    }

    onStep(handle, steps)
  }

  // A phone takes only whole numbers here, so it gets the words alone.
  function describeForScreenReader() {
    if (Platform.OS == 'web') {
      const [lowestAllowed, highestAllowed] = limits

      return {
        'aria-valuemin': lowestAllowed,
        'aria-valuemax': highestAllowed,
        'aria-valuenow': price,
        'aria-valuetext': spokenPrice,
      }
    }

    return { 'aria-valuetext': spokenPrice }
  }

  function pickTabIndex() {
    if (disabled) {
      return -1
    }

    return 0
  }

  return (
    <Animated.View
      accessibilityActions={HANDLE_ACTIONS}
      accessibilityLabel={label}
      aria-disabled={disabled}
      {...describeForScreenReader()}
      accessible={true}
      onAccessibilityAction={handleAccessibilityAction}
      onKeyDown={handleKeyDown}
      role="slider"
      style={[
        styles.handle,
        { transform: [{ translateX: place }, { scale: size }] },
      ]}
      tabIndex={pickTabIndex()}
    >
      <View style={styles.grip} />
      <View style={styles.grip} />
    </Animated.View>
  )
}

const HANDLE_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]
const HANDLE_SIDE = 28
const HELD_SIZE = 1.14
const RAIL_THICKNESS = 4
const TOUCH_REACH = 24
const SETTLE_MILLISECONDS = 220
const MANY_STEPS = 10
const PLOT: Omit<PlotSize, 'width'> = { height: 72, pad: 0, peak: 1 }

function readKeySteps(key: string, isRightToLeft: boolean): number {
  let stepRight = 1

  if (isRightToLeft) {
    stepRight = -1
  }

  switch (key) {
    case 'ArrowRight':
      return stepRight

    case 'ArrowLeft':
      return -stepRight

    case 'ArrowUp':
      return 1

    case 'ArrowDown':
      return -1

    case 'PageUp':
      return MANY_STEPS

    case 'PageDown':
      return -MANY_STEPS

    case 'Home':
      return Number.NEGATIVE_INFINITY

    case 'End':
      return Number.POSITIVE_INFINITY
  }

  return 0
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 12,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 12,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    count: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    touchArea: {
      height: PLOT.height + RAIL_THICKNESS / 2 + 22,
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
      cursor: 'auto',
    },
    plot: {
      position: 'absolute',
      top: 0,
      start: HANDLE_SIDE / 2,
      end: HANDLE_SIDE / 2,
      height: PLOT.height + RAIL_THICKNESS,
      pointerEvents: 'none',
    },
    otherBars: {
      opacity: 0.18,
    },
    rail: {
      position: 'absolute',
      top: PLOT.height,
      start: 0,
      end: 0,
      height: RAIL_THICKNESS,
      borderRadius: RAIL_THICKNESS / 2,
      backgroundColor: design.secondary,
    },
    chosenPart: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      overflow: 'hidden',
    },
    chosenBars: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    chosenRail: {
      position: 'absolute',
      top: PLOT.height,
      start: 0,
      end: 0,
      height: RAIL_THICKNESS,
      backgroundColor: design.primaryInk,
    },
    handle: {
      position: 'absolute',
      top: PLOT.height + RAIL_THICKNESS / 2 - HANDLE_SIDE / 2,
      start: 0,
      width: HANDLE_SIDE,
      height: HANDLE_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
      borderWidth: 1,
      borderColor: design.emptyControl,
      borderRadius: HANDLE_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: '0 2px 6px rgba(0, 0, 0, 0.16)',
      pointerEvents: 'none',
    },
    grip: {
      width: 1.5,
      height: 9,
      borderRadius: 1,
      backgroundColor: design.primaryInk,
    },
    fields: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 4,
    },
    dash: {
      width: 8,
      height: 1.5,
      borderRadius: 1,
      backgroundColor: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
