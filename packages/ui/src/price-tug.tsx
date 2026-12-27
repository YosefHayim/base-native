import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { type Direction, useDirection } from './direction'
import { useLocale } from './locale'
import { MovingNumber, type NumberEffect } from './moving-number'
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
  readShareOfWidth,
  shapeRope,
  useRopePose,
} from './price-tug-rope'
import { Text } from './text'
import { useWords } from './use-words'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

const englishWords = {
  yourOffer: 'You offer',
  theirAsk: 'They ask',
  likely: 'Likely',
  // Only heard, with a screen reader.
  price: 'Price',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    priceTug: typeof englishWords
  }
}

interface PriceTugProps {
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
  yourLabel?: string
  theirLabel?: string
  likelyLabel?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface CaptionProps {
  label: string
  price: string
  side: CaptionSide
}

interface GapLabelProps {
  gap: string
  ropeShare: number
  middleShare: number
  middleDown: number
}

interface PriceTagProps {
  price: string
  numberEffect: NumberEffect | undefined
  isFilled: boolean
}

type CaptionSide = 'start' | 'middle' | 'end'

export function PriceTug({
  yourPrice,
  theirPrice,
  value,
  defaultValue = (yourPrice + theirPrice) / 2,
  onValueChange,
  step = 5,
  likelyFrom,
  likelyTo,
  currency = '',
  formatPrice: ownFormatPrice,
  numberEffect,
  label,
  yourLabel,
  theirLabel,
  likelyLabel,
  disabled = false,
  style,
}: PriceTugProps) {
  const words = useWords('priceTug', englishWords, {
    yourOffer: yourLabel,
    theirAsk: theirLabel,
    likely: likelyLabel,
    price: label,
  })
  const looks = useLooks(describeLooks)
  const locale = useLocale()
  const direction = useRopeDirection()
  const isRightToLeft = direction == 'rtl'
  const [width, setWidth] = useState(WIDTH_BEFORE_MEASURING)
  const [heldPrice, setHeldPrice] = useState(function pickFirstPrice() {
    return snapPrice({ price: defaultValue, yourPrice, theirPrice, step })
  })

  const priceKnownToApp = useRef(heldPrice)

  const price = keepBetweenPrices({
    price: value ?? heldPrice,
    yourPrice,
    theirPrice,
  })

  if (value == null && heldPrice != price) {
    setHeldPrice(price)
  }

  function formatPrice(amount: number): string {
    if (ownFormatPrice != null) {
      return ownFormatPrice(amount)
    }

    return `${currency}${amount.toLocaleString(locale)}`
  }

  const place = readPlace({ price, yourPrice, theirPrice })
  const yourGap = writeGap(price - yourPrice, formatPrice)
  const theirGap = writeGap(price - theirPrice, formatPrice)

  const hasLikelyPart = likelyFrom != null && likelyTo != null
  const isLikely = hasLikelyPart && price >= likelyFrom && price <= likelyTo

  const { grip, touches } = useKnotGrip({
    knotPlace: place,
    width,
    isRightToLeft,
    disabled,
    onPlaceChange: changePlace,
  })

  const pose = useRopePose({
    place: grip?.place ?? place,
    pulledDown: grip?.pulledDown ?? 0,
    isHeld: grip != null,
  })

  const shape = shapeRope(pose, width)
  const knotShare = shape.knot.across / width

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
    setHeldPrice(nextPrice)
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

  function handleKeyDown(event: KeyDownEvent) {
    const nextPrice = readKeyedPrice({
      key: event.nativeEvent.key,
      price,
      yourPrice,
      theirPrice,
      step,
      direction,
    })

    if (nextPrice == null) {
      return
    }

    event.preventDefault()
    changePrice(nextPrice)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changePrice(
          snapPrice({ price: price + step, yourPrice, theirPrice, step }),
        )
        return

      case 'decrement':
        changePrice(
          snapPrice({ price: price - step, yourPrice, theirPrice, step }),
        )
    }
  }

  function rememberWidth(event: LayoutChangeEvent) {
    const measuredWidth = event.nativeEvent.layout.width

    if (measuredWidth > 0) {
      setWidth(measuredWidth)
    }
  }

  function describePrice() {
    const spokenParts = [formatPrice(price), yourGap, theirGap]

    if (isLikely) {
      spokenParts.push(words.likely)
    }

    return spokenParts.filter(Boolean).join(', ')
  }

  function readDyedPart() {
    if (hasLikelyPart == false) {
      return null
    }

    const placeFrom = readPlace({ price: likelyFrom, yourPrice, theirPrice })
    const placeTo = readPlace({ price: likelyTo, yourPrice, theirPrice })

    return {
      startShare: readShareOfWidth(Math.min(placeFrom, placeTo)),
      endShare: readShareOfWidth(Math.max(placeFrom, placeTo)),
    }
  }

  function readTurn() {
    if (isRightToLeft) {
      return -pose.swing.at
    }

    return pose.swing.at
  }

  const underKnot: ViewStyle = {
    start: `${knotShare * 100}%`,
    transform: [
      { translateY: shape.knot.down },
      { rotate: `${readTurn()}deg` },
    ],
  }

  return (
    <View style={[looks.root, disabled && looks.disabled, style]}>
      <View style={looks.captions}>
        <Caption
          label={words.yourOffer}
          price={formatPrice(yourPrice)}
          side="start"
        />

        {hasLikelyPart && (
          <Caption
            label={words.likely}
            price={`${formatPrice(likelyFrom)}–${formatPrice(likelyTo)}`}
            side="middle"
          />
        )}

        <Caption
          label={words.theirAsk}
          price={formatPrice(theirPrice)}
          side="end"
        />
      </View>

      <View
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={words.price}
        accessibilityRole="adjustable"
        accessibilityState={{ disabled }}
        accessibilityValue={{
          min: Math.min(yourPrice, theirPrice),
          max: Math.max(yourPrice, theirPrice),
          now: price,
          text: describePrice(),
        }}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onLayout={rememberWidth}
        style={[looks.stage, disabled && looks.stageDisabled]}
        tabIndex={pickTabIndex(disabled)}
        {...touches}
      >
        <View style={[looks.drawing, isRightToLeft && looks.mirrored]}>
          <RopeDrawing
            dyedPart={readDyedPart()}
            height={STAGE_HEIGHT}
            shape={shape}
            width={width}
          />
        </View>

        <GapLabel
          gap={yourGap}
          middleDown={shape.yourMiddle.down}
          middleShare={shape.yourMiddle.across / width}
          ropeShare={knotShare}
        />
        <GapLabel
          gap={theirGap}
          middleDown={shape.theirMiddle.down}
          middleShare={shape.theirMiddle.across / width}
          ropeShare={1 - knotShare}
        />

        <View style={[looks.hanging, underKnot]}>
          <PriceTag
            isFilled={isLikely || hasLikelyPart == false}
            numberEffect={numberEffect}
            price={formatPrice(price)}
          />
        </View>
      </View>
    </View>
  )
}

function Caption({ label, price, side }: CaptionProps) {
  const looks = useLooks(describeLooks)
  const sideLook = pickCaptionLook(side, looks)

  return (
    <View style={[looks.caption, sideLook]}>
      <Text numberOfLines={1} style={looks.captionLabel}>
        {label}
      </Text>
      <Text numberOfLines={1} style={looks.captionPrice}>
        {price}
      </Text>
    </View>
  )
}

// On a short piece of rope the words move up, clear of the peg.
function GapLabel({ gap, ropeShare, middleShare, middleDown }: GapLabelProps) {
  const looks = useLooks(describeLooks)
  const roomOnRope = (ropeShare - 0.2) / 0.15
  const keptRoom = Math.min(1, Math.max(0, roomOnRope))
  const downOverPeg = PEG_DOWN - 32
  const downOverRope = middleDown - 28
  const down = downOverPeg + (downOverRope - downOverPeg) * keptRoom

  return (
    <View style={[looks.gap, { start: `${middleShare * 100}%`, top: down }]}>
      <Text numberOfLines={1} style={looks.gapWords}>
        {gap}
      </Text>
    </View>
  )
}

function PriceTag({ price, numberEffect, isFilled }: PriceTagProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.tagWithString}>
      <View style={[looks.tag, isFilled && looks.tagFilled]}>
        <MovingNumber
          effect={numberEffect}
          numberOfLines={1}
          style={[looks.tagPrice, isFilled && looks.tagPriceFilled]}
        >
          {price}
        </MovingNumber>
      </View>

      <View style={looks.string}>
        <Svg height={32} viewBox="0 0 16 32" width={16}>
          <Circle
            cx={8}
            cy={24}
            fill={design.background}
            r={3.5}
            stroke={design.ring}
            strokeWidth={1.5}
          />
          <Path
            d="M8 4 C4 10 5 18 8 24 M8 4 C12 10 11 18 8 24"
            fill="none"
            stroke={design.mutedForeground}
            strokeLinecap="round"
            strokeWidth={1.25}
          />
        </Svg>
      </View>
    </View>
  )
}

const WIDTH_BEFORE_MEASURING = 320
const STAGE_HEIGHT = 144
const HANGING_WIDTH = 160
const GAP_WIDTH = 96

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      width: '100%',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    captions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 8,
      marginBottom: 8,
    },
    caption: {
      flexShrink: 1,
      gap: 2,
    },
    captionLabel: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    captionPrice: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    atStart: {
      alignItems: 'flex-start',
    },
    inMiddle: {
      alignItems: 'center',
    },
    atEnd: {
      alignItems: 'flex-end',
    },
    stage: {
      width: '100%',
      height: STAGE_HEIGHT,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      cursor: 'pointer',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    stageDisabled: {
      cursor: 'auto',
    },
    drawing: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      pointerEvents: 'none',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    gap: {
      position: 'absolute',
      width: GAP_WIDTH,
      marginStart: -GAP_WIDTH / 2,
      alignItems: 'center',
      pointerEvents: 'none',
    },
    gapWords: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    hanging: {
      position: 'absolute',
      top: 0,
      width: HANGING_WIDTH,
      marginStart: -HANGING_WIDTH / 2,
      alignItems: 'center',
      pointerEvents: 'none',
      transformOrigin: 'top center',
    },
    tagWithString: {
      alignItems: 'center',
      paddingTop: 15,
    },
    string: {
      position: 'absolute',
      top: 0,
      height: 32,
    },
    tag: {
      minWidth: 72,
      alignItems: 'center',
      paddingTop: 20,
      paddingBottom: 10,
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.accent,
      boxShadow: design.panelShadow,
    },
    tagFilled: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    tagPrice: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 24,
    },
    tagPriceFilled: {
      color: design.primaryForeground,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickCaptionLook(side: CaptionSide, looks: Looks) {
  switch (side) {
    case 'start':
      return looks.atStart

    case 'middle':
      return looks.inMiddle

    case 'end':
      return looks.atEnd
  }
}

function pickTabIndex(isDisabled: boolean): 0 | -1 {
  if (isDisabled) {
    return -1
  }

  return 0
}

// A phone follows its own language, the web follows the DirectionProvider.
function useRopeDirection(): Direction {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction
  }

  if (I18nManager.getConstants().isRTL) {
    return 'rtl'
  }

  return 'ltr'
}

prepareLooks(describeLooks)
