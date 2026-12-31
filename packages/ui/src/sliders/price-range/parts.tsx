// How a price range works. How it looks is in price-range.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { FormatValue } from '../../charts/chart/reading'
import { ChartShape } from '../../charts/chart/shape'
import type { SomeWords } from '../../design/language'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { glideEase } from '../../hooks/use-glide'
import { useOwnValue } from '../../hooks/use-own-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { PriceField } from './fields'
import { RangeHandle } from './handle'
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
  readNextPrice,
  readPriceShare,
  settleRange,
} from './rules'
import { englishWords } from './words'

export interface PriceRangeProps {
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

interface PriceRangeRootProps extends PriceRangeProps {
  frameStyle: StyleProp<ViewStyle>
  handleSize: number
  children: ReactNode
}

interface PriceRangeHeadingProps {
  style: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
  countStyle: StyleProp<TextStyle>
}

interface PriceRangeTrackProps {
  style: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface PriceRangeBarsProps {
  height: number
  style: StyleProp<ViewStyle>
  otherBarsStyle: StyleProp<ViewStyle>
  railStyle: StyleProp<ViewStyle>
  chosenPartStyle: StyleProp<ViewStyle>
  chosenBarsStyle: StyleProp<ViewStyle>
  chosenRailStyle: StyleProp<ViewStyle>
}

interface PriceRangeHandlesProps {
  style: StyleProp<ViewStyle>
  // What is drawn on each handle.
  children: ReactNode
}

interface PriceRangeFieldsProps {
  style: StyleProp<ViewStyle>
  dashStyle: StyleProp<ViewStyle>
}

interface FingerStart extends RangeGrab {
  pageX: number
}

type PriceRangeState = ReturnType<typeof usePriceRangeState>

const TOUCH_REACH = 24
const SETTLE_MILLISECONDS = 220

const SharedPriceRange = createContext<PriceRangeState | null>(null)

export function PriceRangeRoot({
  frameStyle,
  children,
  style,
  entrance,
  ...settings
}: PriceRangeRootProps) {
  const priceRange = usePriceRangeState(settings)

  return (
    <Entrance preset={entrance} style={[frameStyle, style]}>
      <SharedPriceRange value={priceRange}>{children}</SharedPriceRange>
    </Entrance>
  )
}

function usePriceRangeState({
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
  handleSize,
}: Omit<PriceRangeRootProps, 'frameStyle' | 'children'>) {
  const words = useWords('priceRange', englishWords, passedWords)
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
    const place = event.nativeEvent.locationX - handleSize / 2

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

  const touches = useSidewaysDrag({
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
    setRailWidth(event.nativeEvent.layout.width - handleSize)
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

  let countLine: string | null = null

  if (countLabel != null) {
    countLine = `${countInRange(counts, range, scale)} ${countLabel}`
  }

  return {
    label,
    countLine,
    counts,
    min,
    max,
    lowest,
    highest,
    lowestWritten: formatValue(lowest),
    highestWritten: writeHighest(),
    words,
    disabled,
    isRightToLeft,
    railWidth,
    heldPart,
    lowestShare,
    highestShare,
    touches,
    measureRail,
    placeOnRail,
    stepHandle,
    changeTypedPrice,
  }
}

// The label, and how many are in the chosen range.
export function PriceRangeHeading({
  style,
  labelStyle,
  countStyle,
}: PriceRangeHeadingProps) {
  const { label, countLine } = usePriceRange()

  return (
    <View style={style}>
      <Text style={labelStyle}>{label}</Text>
      {countLine != null && <Text style={countStyle}>{countLine}</Text>}
    </View>
  )
}

// Takes the finger. Draws nothing inside until its width is known.
export function PriceRangeTrack({
  style,
  disabledStyle,
  children,
}: PriceRangeTrackProps) {
  const { touches, measureRail, disabled, railWidth } = usePriceRange()

  return (
    <BackSwipeHold disabled={disabled}>
      <View {...touches.frameTouches}>
        <View
          {...touches.pictureTouches}
          onLayout={measureRail}
          style={[style, disabled && disabledStyle]}
        >
          {railWidth > 0 && children}
        </View>
      </View>
    </BackSwipeHold>
  )
}

// The bars of the counts, faint outside the chosen range and strong inside.
export function PriceRangeBars({
  height,
  style,
  otherBarsStyle,
  railStyle,
  chosenPartStyle,
  chosenBarsStyle,
  chosenRailStyle,
}: PriceRangeBarsProps) {
  const {
    counts,
    isRightToLeft,
    railWidth,
    lowestShare,
    highestShare,
    placeOnRail,
  } = usePriceRange()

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
      size={{ height, pad: 0, peak: 1, width: railWidth }}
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
    <View style={style}>
      <View style={otherBarsStyle}>{bars}</View>
      <View style={railStyle} />

      <Animated.View
        style={[
          chosenPartStyle,
          { width: chosenWidth, transform: [{ translateX: chosenStart }] },
        ]}
      >
        <Animated.View
          style={[
            chosenBarsStyle,
            { width: railWidth, transform: [{ translateX: barsStart }] },
          ]}
        >
          {bars}
        </Animated.View>

        <View style={chosenRailStyle} />
      </Animated.View>
    </View>
  )
}

export function PriceRangeHandles({ style, children }: PriceRangeHandlesProps) {
  const range = usePriceRange()
  const { words, disabled, heldPart, lowest, highest, stepHandle } = range

  return (
    <>
      <RangeHandle
        disabled={disabled}
        handle="lowest"
        held={heldPart == 'lowest' || heldPart == 'both'}
        label={words.lowestPrice}
        limits={[range.min, highest]}
        onStep={stepHandle}
        place={range.placeOnRail(range.lowestShare)}
        price={lowest}
        spokenPrice={range.lowestWritten}
        style={style}
      >
        {children}
      </RangeHandle>

      <RangeHandle
        disabled={disabled}
        handle="highest"
        held={heldPart == 'highest' || heldPart == 'both'}
        label={words.highestPrice}
        limits={[lowest, range.max]}
        onStep={stepHandle}
        place={range.placeOnRail(range.highestShare)}
        price={highest}
        spokenPrice={range.highestWritten}
        style={style}
      >
        {children}
      </RangeHandle>
    </>
  )
}

// A field to type each price in.
export function PriceRangeFields({ style, dashStyle }: PriceRangeFieldsProps) {
  const range = usePriceRange()
  const { words, disabled, changeTypedPrice } = range

  return (
    <View style={style}>
      <PriceField
        disabled={disabled}
        handle="lowest"
        label={words.lowestPrice}
        onPriceTyped={changeTypedPrice}
        price={range.lowest}
        shownPrice={range.lowestWritten}
      />

      <View style={dashStyle} />

      <PriceField
        disabled={disabled}
        handle="highest"
        label={words.highestPrice}
        onPriceTyped={changeTypedPrice}
        price={range.highest}
        shownPrice={range.highestWritten}
      />
    </View>
  )
}

function usePriceRange(): PriceRangeState {
  const priceRange = useContext(SharedPriceRange)

  if (priceRange == null) {
    throw new Error('A part of a price range only works inside PriceRangeRoot.')
  }

  return priceRange
}
