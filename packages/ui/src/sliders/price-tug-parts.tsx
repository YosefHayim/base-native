// How a price tug works. How it looks is in price-tug.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { Direction } from '../design/direction'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { RopeDrawing } from './price-tug-drawing'
import { useKnotGrip } from './price-tug-grip'
import {
  keepBetweenPrices,
  readKeyedPrice,
  readPlace,
  readPriceAtPlace,
  snapPrice,
  writeGap,
} from './price-tug-prices'
import {
  PEG_DOWN,
  type RopeShape,
  readShareOfWidth,
  shapeRope,
  useRopePose,
} from './price-tug-rope'

const englishWords = {
  yourOffer: 'You offer',
  theirAsk: 'They ask',
  likely: 'Likely',
  // Only heard, with a screen reader.
  price: 'Price',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    priceTug: typeof englishWords
  }
}

export interface PriceTugProps {
  yourPrice: number
  theirPrice: number
  value?: number
  defaultValue?: number
  onValueChange?: (price: number) => void
  step?: number
  likelyFrom?: number
  likelyTo?: number
  currency?: string
  formatPrice?: (price: number) => string
  numberEffect?: NumberEffect
  label?: string
  words?: SomeWords<typeof englishWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface PriceTugRootProps extends PriceTugProps {
  frameStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface PriceTugCaptionsProps {
  style: StyleProp<ViewStyle>
  captionStyle: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
  priceStyle: StyleProp<TextStyle>
}

interface PriceTugStageProps {
  style: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface PriceTugRopeProps {
  height: number
  style: StyleProp<ViewStyle>
  mirroredStyle: StyleProp<ViewStyle>
}

interface PriceTugGapsProps {
  style: StyleProp<ViewStyle>
  wordsStyle: StyleProp<TextStyle>
}

interface PriceTugTagProps {
  hangingStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
  // The tag is filled when a deal at this price is likely.
  tagStyle: StyleProp<ViewStyle>
  filledTagStyle: StyleProp<ViewStyle>
  priceStyle: StyleProp<TextStyle>
  filledPriceStyle: StyleProp<TextStyle>
  // What the tag hangs from.
  children: ReactNode
}

interface GapLabelProps extends PriceTugGapsProps {
  gap: string
  ropeShare: number
  middleShare: number
  middleDown: number
}

interface PriceTugState {
  yourPrice: number
  theirPrice: number
  price: number
  step: number
  likelyFrom: number | undefined
  likelyTo: number | undefined
  words: typeof englishWords
  numberEffect: NumberEffect | undefined
  disabled: boolean
  direction: Direction
  width: number
  shape: RopeShape
  swing: number
  formatPrice: (amount: number) => string
  changePrice: (nextPrice: number) => void
  rememberWidth: (event: LayoutChangeEvent) => void
  touches: Pick<
    ReturnType<typeof useKnotGrip>,
    'pictureTouches' | 'frameTouches'
  > | null
}

const SharedPriceTug = createContext<PriceTugState | null>(null)

function usePriceTug(): PriceTugState {
  const priceTug = useContext(SharedPriceTug)

  if (priceTug == null) {
    throw new Error('The parts of a price tug belong inside its root.')
  }

  return priceTug
}

export function PriceTugRoot({
  yourPrice,
  theirPrice,
  value,
  defaultValue = (yourPrice + theirPrice) / 2,
  onValueChange,
  step = 5,
  likelyFrom,
  likelyTo,
  currency = '',
  formatPrice: passedFormatPrice,
  numberEffect,
  label,
  words: passedWords,
  disabled = false,
  style,
  frameStyle,
  disabledStyle,
  children,
}: PriceTugRootProps) {
  const words = useWords('priceTug', englishWords, {
    ...passedWords,
    price: label ?? passedWords?.price,
  })
  const locale = useLocale()
  const direction = useRopeDirection()
  const [width, setWidth] = useState(WIDTH_BEFORE_MEASURING)
  const [wantedPrice, setWantedPrice] = useOwnValue(
    value,
    function pickFirstPrice() {
      return snapPrice({ price: defaultValue, yourPrice, theirPrice, step })
    },
  )

  const priceKnownToApp = useRef(wantedPrice)

  const price = keepBetweenPrices({
    price: wantedPrice,
    yourPrice,
    theirPrice,
  })

  if (wantedPrice != price) {
    setWantedPrice(price)
  }

  function formatPrice(amount: number): string {
    if (passedFormatPrice != null) {
      return passedFormatPrice(amount)
    }

    return `${currency}${amount.toLocaleString(locale)}`
  }

  const place = readPlace({ price, yourPrice, theirPrice })

  const { grip, pictureTouches, frameTouches } = useKnotGrip({
    knotPlace: place,
    width,
    isRightToLeft: direction == 'rtl',
    disabled,
    onPlaceChange: changePlace,
  })

  const pose = useRopePose({
    place: grip?.place ?? place,
    pulledDown: grip?.pulledDown ?? 0,
    isHeld: grip != null,
  })

  const tellApp = useEffectEvent(function tellApp() {
    onValueChange?.(price)
  })

  // A new price from the other side can leave the old one outside. The app
  // hears the fitted price, so it never sends another one than the tag shows.
  useEffect(
    function tellAppAboutFittedPrice() {
      const knownPrice = value ?? priceKnownToApp.current

      priceKnownToApp.current = price

      if (knownPrice != price) {
        tellApp()
      }
    },
    [value, price],
  )

  function changePrice(nextPrice: number) {
    if (disabled || nextPrice == price) {
      return
    }

    priceKnownToApp.current = nextPrice
    setWantedPrice(nextPrice)
    onValueChange?.(nextPrice)
  }

  function changePlace(nextPlace: number) {
    const nextPrice = readPriceAtPlace({
      place: nextPlace,
      yourPrice,
      theirPrice,
      step,
    })

    changePrice(nextPrice)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    const measuredWidth = event.nativeEvent.layout.width

    if (measuredWidth > 0) {
      setWidth(measuredWidth)
    }
  }

  const priceTug = {
    yourPrice,
    theirPrice,
    price,
    step,
    likelyFrom,
    likelyTo,
    words,
    numberEffect,
    disabled,
    direction,
    width,
    shape: shapeRope(pose, width),
    swing: pose.swing.at,
    formatPrice,
    changePrice,
    rememberWidth,
    touches: { pictureTouches, frameTouches },
  }

  return (
    <View style={[frameStyle, disabled && disabledStyle, style]}>
      <SharedPriceTug.Provider value={priceTug}>
        {children}
      </SharedPriceTug.Provider>
    </View>
  )
}

export function PriceTugCaptions({
  style,
  captionStyle,
  labelStyle,
  priceStyle,
}: PriceTugCaptionsProps) {
  const { words, yourPrice, theirPrice, likelyFrom, likelyTo, formatPrice } =
    usePriceTug()

  function drawCaption(label: string, price: string, sideStyle: ViewStyle) {
    return (
      <View style={[captionStyle, sideStyle]}>
        <Text numberOfLines={1} style={labelStyle}>
          {label}
        </Text>
        <Text numberOfLines={1} style={priceStyle}>
          {price}
        </Text>
      </View>
    )
  }

  return (
    <View style={style}>
      {drawCaption(words.yourOffer, formatPrice(yourPrice), sides.start)}

      {likelyFrom != null &&
        likelyTo != null &&
        drawCaption(
          words.likely,
          `${formatPrice(likelyFrom)}–${formatPrice(likelyTo)}`,
          sides.middle,
        )}

      {drawCaption(words.theirAsk, formatPrice(theirPrice), sides.end)}
    </View>
  )
}

export function PriceTugStage({
  style,
  disabledStyle,
  children,
}: PriceTugStageProps) {
  const priceTug = usePriceTug()
  const { price, yourPrice, theirPrice, step, disabled } = priceTug

  function stepPrice(stepped: number) {
    priceTug.changePrice(
      snapPrice({ price: stepped, yourPrice, theirPrice, step }),
    )
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextPrice = readKeyedPrice({
      key: event.nativeEvent.key,
      price,
      yourPrice,
      theirPrice,
      step,
      direction: priceTug.direction,
    })

    if (nextPrice == null) {
      return
    }

    event.preventDefault()
    priceTug.changePrice(nextPrice)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        stepPrice(price + step)
        return

      case 'decrement':
        stepPrice(price - step)
    }
  }

  function describePrice() {
    const spokenParts = [
      priceTug.formatPrice(price),
      writeGap(price - yourPrice, priceTug.formatPrice),
      writeGap(price - theirPrice, priceTug.formatPrice),
    ]

    if (isLikelyPrice(priceTug)) {
      spokenParts.push(priceTug.words.likely)
    }

    return spokenParts.filter(Boolean).join(', ')
  }

  return (
    <View {...priceTug.touches?.frameTouches}>
      <View
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={priceTug.words.price}
        accessibilityRole="adjustable"
        aria-disabled={disabled}
        aria-valuemin={Math.min(yourPrice, theirPrice)}
        aria-valuemax={Math.max(yourPrice, theirPrice)}
        aria-valuenow={price}
        aria-valuetext={describePrice()}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onLayout={priceTug.rememberWidth}
        style={[style, disabled && disabledStyle]}
        tabIndex={pickTabIndex(disabled)}
        {...priceTug.touches?.pictureTouches}
      >
        {children}
      </View>
    </View>
  )
}

export function PriceTugRope({
  height,
  style,
  mirroredStyle,
}: PriceTugRopeProps) {
  const {
    likelyFrom,
    likelyTo,
    yourPrice,
    theirPrice,
    direction,
    shape,
    width,
  } = usePriceTug()

  function readDyedPart() {
    if (likelyFrom == null || likelyTo == null) {
      return null
    }

    const placeFrom = readPlace({ price: likelyFrom, yourPrice, theirPrice })
    const placeTo = readPlace({ price: likelyTo, yourPrice, theirPrice })

    return {
      startShare: readShareOfWidth(Math.min(placeFrom, placeTo)),
      endShare: readShareOfWidth(Math.max(placeFrom, placeTo)),
    }
  }

  return (
    <View style={[style, direction == 'rtl' && mirroredStyle]}>
      <RopeDrawing
        dyedPart={readDyedPart()}
        height={height}
        shape={shape}
        width={width}
      />
    </View>
  )
}

// How far the price is from each side, written over the two pieces of rope.
export function PriceTugGaps({ style, wordsStyle }: PriceTugGapsProps) {
  const { price, yourPrice, theirPrice, shape, width, formatPrice } =
    usePriceTug()
  const knotShare = shape.knot.across / width

  return (
    <>
      <GapLabel
        gap={writeGap(price - yourPrice, formatPrice)}
        middleDown={shape.yourMiddle.down}
        middleShare={shape.yourMiddle.across / width}
        ropeShare={knotShare}
        style={style}
        wordsStyle={wordsStyle}
      />
      <GapLabel
        gap={writeGap(price - theirPrice, formatPrice)}
        middleDown={shape.theirMiddle.down}
        middleShare={shape.theirMiddle.across / width}
        ropeShare={1 - knotShare}
        style={style}
        wordsStyle={wordsStyle}
      />
    </>
  )
}

// The tag that hangs under the knot and swings with it.
export function PriceTugTag({
  hangingStyle,
  style,
  tagStyle,
  filledTagStyle,
  priceStyle,
  filledPriceStyle,
  children,
}: PriceTugTagProps) {
  const priceTug = usePriceTug()
  const { shape, width, direction, likelyFrom, likelyTo } = priceTug
  const hasLikelyPart = likelyFrom != null && likelyTo != null
  const isFilled = isLikelyPrice(priceTug) || hasLikelyPart == false

  function readTurn() {
    if (direction == 'rtl') {
      return -priceTug.swing
    }

    return priceTug.swing
  }

  const underKnot: ViewStyle = {
    start: `${(shape.knot.across / width) * 100}%`,
    transform: [
      { translateY: shape.knot.down },
      { rotate: `${readTurn()}deg` },
    ],
  }

  return (
    <View style={[hangingStyle, underKnot]}>
      <View style={style}>
        <View style={[tagStyle, isFilled && filledTagStyle]}>
          <MovingNumber
            effect={priceTug.numberEffect}
            numberOfLines={1}
            style={[priceStyle, isFilled && filledPriceStyle]}
          >
            {priceTug.formatPrice(priceTug.price)}
          </MovingNumber>
        </View>

        {children}
      </View>
    </View>
  )
}

// On a short piece of rope the words move up, clear of the peg.
function GapLabel({
  gap,
  ropeShare,
  middleShare,
  middleDown,
  style,
  wordsStyle,
}: GapLabelProps) {
  const roomOnRope = (ropeShare - 0.2) / 0.15
  const keptRoom = Math.min(1, Math.max(0, roomOnRope))
  const downOverPeg = PEG_DOWN - 32
  const downOverRope = middleDown - 28
  const down = downOverPeg + (downOverRope - downOverPeg) * keptRoom

  return (
    <View style={[style, { start: `${middleShare * 100}%`, top: down }]}>
      <Text numberOfLines={1} style={wordsStyle}>
        {gap}
      </Text>
    </View>
  )
}

const WIDTH_BEFORE_MEASURING = 320

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

function isLikelyPrice({ price, likelyFrom, likelyTo }: PriceTugState) {
  if (likelyFrom == null || likelyTo == null) {
    return false
  }

  return price >= likelyFrom && price <= likelyTo
}

function pickTabIndex(isDisabled: boolean): 0 | -1 {
  if (isDisabled) {
    return -1
  }

  return 0
}

function useRopeDirection(): Direction {
  const isRightToLeft = useRightToLeft()

  if (isRightToLeft) {
    return 'rtl'
  }

  return 'ltr'
}

// Each caption lines up with its own end of the rope.
const sides = StyleSheet.create({
  start: {
    alignItems: 'flex-start',
  },
  middle: {
    alignItems: 'center',
  },
  end: {
    alignItems: 'flex-end',
  },
})
