import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Line } from 'react-native-svg'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useDirection } from '../../design/direction'
import type { SomeWords } from '../../design/language'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useOwnValue } from '../../hooks/use-own-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import { useWords } from '../../hooks/use-words'
import {
  MovingNumber,
  type NumberEffect,
} from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import {
  BORDER_WIDTH,
  type PlacedFlag,
  pickShownWords,
  placeFlags,
  placeSegments,
  readFreeWidth,
  readInitials,
  type SegmentPlace,
  type ShownWords,
  THINNEST_SEGMENT,
} from './places'
import {
  fitShares,
  holdsShares,
  isSplitEvenly,
  moveBorder,
  readDraggedShare,
  readKeyedShare,
  readPairTotal,
  splitEvenly,
  writePlainAmount,
  writeSharesById,
} from './shares'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    billSplitter: BillSplitterWords
  }
}

interface BillSplitterWords {
  total: string
  even: string
  moveMoneyBetween: (personBefore: string, personAfter: string) => string
}

const englishWords = {
  total: 'Total',
  even: 'Even',
  // Only heard, with a screen reader.
  moveMoneyBetween(personBefore: string, personAfter: string) {
    return `Move money between: ${personBefore}, ${personAfter}`
  },
}

export interface BillPerson {
  id: string
  name: string
  initials?: string
}

// The cents each person pays, by the person's id.
export type BillShares = Readonly<Record<string, number>>

interface BillSplitterProps {
  people: readonly BillPerson[]
  total: number
  value?: BillShares
  defaultValue?: BillShares
  onValueChange?: (shares: BillShares) => void
  step?: number
  label?: string
  words?: SomeWords<BillSplitterWords>
  formatAmount?: (cents: number) => string
  numberEffect?: NumberEffect
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface HeldBorder {
  borderIndex: number
  startShares: readonly number[]
  startX: number
  hasMoved: boolean
}

interface SegmentProps {
  person: BillPerson
  amount: string
  words: ShownWords
  weight: number
  personIndex: number
  peopleCount: number
  numberEffect: NumberEffect | undefined
  opacity: Animated.AnimatedInterpolation<number> | 1
}

interface GripProps {
  hold: Animated.Value
  isHeld: boolean
}

interface FlagsProps {
  flags: readonly PlacedFlag[]
  barWidth: number
}

export function BillSplitter({
  people,
  total,
  value,
  defaultValue,
  onValueChange,
  step = 50,
  label,
  words: passedWords,
  formatAmount = writePlainAmount,
  numberEffect,
  disabled = false,
  style,
}: BillSplitterProps) {
  const billWords = useWords('billSplitter', englishWords, {
    ...passedWords,
    total: label ?? passedWords?.total,
  })

  const styles = useStyles(createStyles)
  const direction = useDirection()
  const timeScale = useTimeScale()

  const [wantedShares, changeWantedShares] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [barWidth, setBarWidth] = useState(USUAL_BAR_WIDTH)
  const [liftedBorder, setLiftedBorder] = useState<number | null>(null)
  const [isHolding, setIsHolding] = useState(false)
  const touchedBorder = useRef(0)
  const heldBorder = useRef<HeldBorder | null>(null)
  const hold = useAnimatedValue(0)

  const shares = useMemo(
    function readShares() {
      return fitShares(wantedShares, total, people)
    },
    [wantedShares, total, people],
  )

  // The app knows an even split at the start without being told.
  const sharesKnownToApp = useRef(wantedShares)

  useEffect(
    function tellAppAboutFittedShares() {
      const sharesById = writeSharesById(shares, people)
      const knownShares = sharesKnownToApp.current

      sharesKnownToApp.current = sharesById

      const isKnown =
        knownShares == null || holdsShares(knownShares, sharesById)
      const isHeldByApp = value != null && holdsShares(value, sharesById)

      if (isKnown || isHeldByApp) {
        return
      }

      onValueChange?.(sharesById)
    },
    [shares, people, value, onValueChange],
  )

  const { drawnShares, drawShares } = useDrawnShares({
    shares,
    isHolding,
    timeScale,
  })

  const places = placeSegments(drawnShares, barWidth)
  const amounts = shares.map(function writeAmount(share) {
    return formatAmount(share)
  })

  const shownWords = people.map(function chooseWords(person, personIndex) {
    const words = {
      name: person.name,
      initials: person.initials ?? readInitials(person.name),
      amount: amounts[personIndex] ?? '',
    }

    return pickShownWords(words, readWidth(places, personIndex))
  })

  const flags = people.flatMap(function listFlag(person, personIndex) {
    const flagWords = shownWords[personIndex]?.flag
    const place = places[personIndex]

    if (flagWords == null || place == null) {
      return []
    }

    return {
      personId: person.id,
      words: flagWords,
      initials: person.initials ?? readInitials(person.name),
      segmentMiddle: place.start + place.width / 2,
    }
  })

  const restingOpacity = hold.interpolate({
    inputRange: [0, 1],
    outputRange: [1, RESTING_OPACITY],
  })

  function changeShares(nextShares: number[]) {
    const shownSharesById = writeSharesById(shares, people)
    const nextSharesById = writeSharesById(nextShares, people)

    if (disabled || holdsShares(shownSharesById, nextSharesById)) {
      return
    }

    sharesKnownToApp.current = nextSharesById
    changeWantedShares(nextSharesById)
  }

  function splitTheSame() {
    changeShares(splitEvenly(total, people.length))
  }

  function moveHold(toValue: 0 | 1) {
    const holding = Animated.timing(hold, {
      toValue,
      duration: HOLD_MILLISECONDS * timeScale,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    })

    holding.start()
  }

  function takeBorder(event: GestureResponderEvent) {
    const borderIndex = touchedBorder.current

    heldBorder.current = {
      borderIndex,
      startShares: shares,
      startX: event.nativeEvent.pageX,
      hasMoved: false,
    }

    setLiftedBorder(borderIndex)
    setIsHolding(true)
    moveHold(1)
  }

  function dragBorder(event: GestureResponderEvent) {
    const held = heldBorder.current

    if (held == null) {
      return
    }

    const movedX = event.nativeEvent.pageX - held.startX

    if (Math.abs(movedX) >= SHORTEST_DRAG) {
      held.hasMoved = true
    }

    if (held.hasMoved == false) {
      return
    }

    const wantedShare = readDraggedShare({
      startShare: held.startShares[held.borderIndex] ?? 0,
      movedX,
      centsPerPixel: total / readFreeWidth(barWidth, people.length),
      direction,
    })

    const move = {
      shares: held.startShares,
      borderIndex: held.borderIndex,
      wantedShare,
    }

    // The bar follows the finger to the cent, the amounts go by whole steps.
    drawShares(moveBorder({ ...move, step: 1 }))
    changeShares(moveBorder({ ...move, step }))
  }

  function letBorderGo() {
    heldBorder.current = null
    setIsHolding(false)
    moveHold(0)
  }

  function canDrag() {
    return disabled == false
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canDrag,
    onStart: takeBorder,
    onMove: dragBorder,
    onEnd: letBorderGo,
    onLose: letBorderGo,
  })

  function placeBorderAt(borderIndex: number, wantedShare: number) {
    changeShares(moveBorder({ shares, borderIndex, wantedShare, step }))
  }

  function rememberBarWidth(event: LayoutChangeEvent) {
    setBarWidth(event.nativeEvent.layout.width)
  }

  function showBorder(borderIndex: number) {
    const share = shares[borderIndex] ?? 0
    const pairTotal = readPairTotal(shares, borderIndex)
    const personBefore = people[borderIndex]?.name ?? ''
    const personAfter = people[borderIndex + 1]?.name ?? ''
    const amountBefore = amounts[borderIndex] ?? ''
    const amountAfter = amounts[borderIndex + 1] ?? ''
    const reach = readReach(places, borderIndex)

    function handleTouch(event: GestureResponderEvent) {
      touchedBorder.current = borderIndex

      return pictureTouches.onResponderGrant(event)
    }

    function handleKeyDown(event: KeyDownEvent) {
      const wantedShare = readKeyedShare({
        key: event.nativeEvent.key,
        share,
        pairTotal,
        step,
        direction,
      })

      if (wantedShare == null) {
        return
      }

      event.preventDefault()
      placeBorderAt(borderIndex, wantedShare)
    }

    function handleAccessibilityAction(event: AccessibilityActionEvent) {
      switch (event.nativeEvent.actionName) {
        case 'increment':
          placeBorderAt(borderIndex, share + step)
          return

        case 'decrement':
          placeBorderAt(borderIndex, share - step)
      }
    }

    return (
      <View
        {...pictureTouches}
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={billWords.moveMoneyBetween(
          personBefore,
          personAfter,
        )}
        accessibilityRole="adjustable"
        aria-disabled={disabled}
        aria-valuemin={0}
        aria-valuemax={pairTotal}
        aria-valuenow={share}
        aria-valuetext={`${personBefore} ${amountBefore}, ${personAfter} ${amountAfter}`}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onResponderGrant={handleTouch}
        style={[
          styles.border,
          describeReach(reach),
          disabled && styles.borderDisabled,
        ]}
        tabIndex={pickTabIndex(disabled)}
      >
        <Grip hold={hold} isHeld={liftedBorder == borderIndex} />
      </View>
    )
  }

  function pickOpacity(personIndex: number) {
    const isBesideBorder =
      personIndex == liftedBorder || personIndex - 1 == liftedBorder

    if (liftedBorder == null || isBesideBorder) {
      return 1
    }

    return restingOpacity
  }

  return (
    <View style={[styles.frame, style]}>
      <View style={styles.heading}>
        <View style={styles.total}>
          <Text style={styles.label}>{billWords.total}</Text>
          <MovingNumber effect={numberEffect} style={styles.totalAmount}>
            {formatAmount(total)}
          </MovingNumber>
        </View>

        <Button
          disabled={disabled || isSplitEvenly(shares)}
          entrance="none"
          label={billWords.even}
          onPress={splitTheSame}
          size="sm"
          variant="secondary"
        />
      </View>

      <Flags barWidth={barWidth} flags={placeFlags(flags, barWidth)} />

      <BackSwipeHold disabled={disabled}>
        <View
          {...frameTouches}
          onLayout={rememberBarWidth}
          style={[styles.bar, disabled && styles.disabled]}
        >
          {people.map(function showPerson(person, personIndex) {
            return (
              <Fragment key={person.id}>
                {personIndex > 0 && showBorder(personIndex - 1)}

                <Segment
                  amount={amounts[personIndex] ?? ''}
                  numberEffect={numberEffect}
                  opacity={pickOpacity(personIndex)}
                  peopleCount={people.length}
                  person={person}
                  personIndex={personIndex}
                  weight={drawnShares[personIndex] ?? 0}
                  words={shownWords[personIndex] ?? NO_WORDS}
                />
              </Fragment>
            )
          })}
        </View>
      </BackSwipeHold>
    </View>
  )
}

function Segment({
  person,
  amount,
  words,
  weight,
  personIndex,
  peopleCount,
  numberEffect,
  opacity,
}: SegmentProps) {
  const styles = useStyles(createStyles)
  const isFirst = personIndex == 0
  const tintLook = { opacity: pickTint(personIndex, peopleCount) }
  const inkLook = isFirst && styles.firstInk

  return (
    <Animated.View
      accessibilityLabel={`${person.name} ${amount}`}
      accessibilityRole="image"
      accessible
      style={[
        styles.segment,
        isFirst && styles.firstSegment,
        personIndex == peopleCount - 1 && styles.lastSegment,
        { flexGrow: weight, opacity },
      ]}
    >
      <View style={[styles.tint, tintLook]} />

      {words.name != null && (
        <Text numberOfLines={1} style={[styles.name, inkLook]}>
          {words.name}
        </Text>
      )}

      {words.amount != null && (
        <MovingNumber
          effect={numberEffect}
          frameStyle={styles.amountPlace}
          numberOfLines={1}
          style={[styles.amount, inkLook]}
        >
          {words.amount}
        </MovingNumber>
      )}
    </Animated.View>
  )
}

function Grip({ hold, isHeld }: GripProps) {
  const styles = useStyles(createStyles)

  const heldLook = {
    height: hold.interpolate({
      inputRange: [0, 1],
      outputRange: [GRIP_HEIGHT, HELD_GRIP_HEIGHT],
    }),
    opacity: hold.interpolate({
      inputRange: [0, 1],
      outputRange: [GRIP_OPACITY, 1],
    }),
  }

  // Always the same element: a finger's drag ends when what it touched is gone.
  return <Animated.View style={[styles.grip, isHeld && heldLook]} />
}

function Flags({ flags, barWidth }: FlagsProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const direction = useDirection()

  function readX(fromStart: number) {
    if (direction == 'rtl') {
      return barWidth - fromStart
    }

    return fromStart
  }

  return (
    <View aria-hidden={true} style={styles.flags}>
      <Svg height={FLAG_LINE_HEIGHT} style={styles.flagLines} width={barWidth}>
        {flags.map(function drawLine(flag) {
          return (
            <Line
              key={flag.personId}
              stroke={design.ring}
              strokeLinecap="round"
              x1={readX(flag.start + flag.width / 2)}
              x2={readX(flag.segmentMiddle)}
              y1={1}
              y2={FLAG_LINE_HEIGHT - 3}
            />
          )
        })}
      </Svg>

      {flags.map(function showFlag(flag) {
        return (
          <Text
            key={flag.personId}
            numberOfLines={1}
            style={[styles.flag, { start: flag.start, width: flag.width }]}
          >
            {flag.words}
          </Text>
        )
      })}
    </View>
  )
}

interface DrawnShares {
  shares: readonly number[]
  isHolding: boolean
  timeScale: number
}

// While a border is held the finger draws the bar. After that it glides to the
// real shares, also when the app or the "Even" button changed them.
function useDrawnShares({ shares, isHolding, timeScale }: DrawnShares) {
  const [drawnShares, setDrawnShares] = useState(shares)
  const lastDrawnShares = useRef(shares)

  const drawShares = useCallback(function drawShares(
    nextShares: readonly number[],
  ) {
    lastDrawnShares.current = nextShares
    setDrawnShares(nextShares)
  }, [])

  useEffect(
    function glideToShares() {
      const startShares = lastDrawnShares.current
      const isAlreadyThere = shares.every(function isDrawn(share, personIndex) {
        return share == startShares[personIndex]
      })

      if (isHolding || isAlreadyThere) {
        return
      }

      const glide = new Animated.Value(0)

      glide.addListener(function drawBetween({ value: progress }) {
        const nextShares = shares.map(function mixShare(share, personIndex) {
          const startShare = startShares[personIndex] ?? share

          return startShare + (share - startShare) * progress
        })

        drawShares(nextShares)
      })

      const gliding = Animated.timing(glide, {
        toValue: 1,
        duration: GLIDE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.exp),
        useNativeDriver: false,
      })

      gliding.start()

      return function stopGliding() {
        gliding.stop()
        glide.removeAllListeners()
      }
    },
    [shares, isHolding, drawShares, timeScale],
  )

  if (drawnShares.length != shares.length) {
    return { drawnShares: shares, drawShares }
  }

  return { drawnShares, drawShares }
}

const USUAL_BAR_WIDTH = 300
const SHORTEST_DRAG = 3
const HOLD_MILLISECONDS = 180
const GLIDE_MILLISECONDS = 520

const BAR_HEIGHT = 76
const GRIP_WIDTH = 4
const GRIP_HEIGHT = 24
const HELD_GRIP_HEIGHT = 52
const GRIP_OPACITY = 0.3
const RESTING_OPACITY = 0.4
const LONGEST_REACH = 16
const FLAG_LINE_HEIGHT = 14

const STRONGEST_TINT = 0.24
const FAINTEST_TINT = 0.08

const NO_WORDS: ShownWords = { name: null, amount: null, flag: null }

function createStyles(design: Design) {
  const innerRadius = Math.min(design.radiusMedium, 6)

  const styles = StyleSheet.create({
    frame: {
      width: '100%',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: design.actionGap,
    },
    total: {
      flexShrink: 1,
    },
    label: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    totalAmount: {
      color: design.foreground,
      fontSize: 32,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -1,
      lineHeight: 38,
    },
    flags: {
      height: 40,
    },
    flagLines: {
      position: 'absolute',
      bottom: 0,
      left: 0,
    },
    flag: {
      position: 'absolute',
      bottom: FLAG_LINE_HEIGHT,
      overflow: 'visible',
      color: design.foreground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: 16,
      textAlign: 'center',
    },
    bar: {
      height: BAR_HEIGHT,
      flexDirection: 'row',
      userSelect: 'none',
    },
    segment: {
      flexBasis: THINNEST_SEGMENT,
      flexShrink: 1,
      minWidth: 0,
      justifyContent: 'space-between',
      overflow: 'hidden',
      paddingVertical: 10,
      borderRadius: innerRadius,
      borderCurve: 'continuous',
    },
    firstSegment: {
      borderTopStartRadius: design.radiusExtraLarge,
      borderBottomStartRadius: design.radiusExtraLarge,
    },
    lastSegment: {
      borderTopEndRadius: design.radiusExtraLarge,
      borderBottomEndRadius: design.radiusExtraLarge,
    },
    tint: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: design.primary,
    },
    name: {
      paddingHorizontal: 6,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    amountPlace: {
      marginTop: 'auto',
    },
    amount: {
      marginTop: 'auto',
      paddingHorizontal: 6,
      color: design.foreground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 20,
    },
    firstInk: {
      color: design.primaryForeground,
    },
    border: {
      zIndex: 1,
      height: '100%',
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      ...scrollsUpAndDown,
    },
    borderDisabled: {
      cursor: 'auto',
    },
    grip: {
      width: GRIP_WIDTH,
      height: GRIP_HEIGHT,
      borderRadius: GRIP_WIDTH / 2,
      backgroundColor: design.foreground,
      opacity: GRIP_OPACITY,
    },
  })

  return styles
}

// The first person has the full brand color, everybody else a fainter tint.
function pickTint(personIndex: number, peopleCount: number): number {
  if (personIndex == 0) {
    return 1
  }

  const tintSteps = Math.max(1, peopleCount - 2)
  const fainterBy = (STRONGEST_TINT - FAINTEST_TINT) / tintSteps

  return STRONGEST_TINT - fainterBy * (personIndex - 1)
}

function readWidth(places: readonly SegmentPlace[], personIndex: number) {
  return places[personIndex]?.width ?? THINNEST_SEGMENT
}

// The area to touch goes over both neighbours, but at most to their middle, so
// that two borders close together can each be taken.
function readReach(places: readonly SegmentPlace[], borderIndex: number) {
  const widthBefore = readWidth(places, borderIndex)
  const widthAfter = readWidth(places, borderIndex + 1)

  return Math.min(LONGEST_REACH, widthBefore / 2, widthAfter / 2)
}

// On the web the focus ring goes inward by the same reach, so it lies round the
// grip and not round the whole area to touch.
function describeReach(reach: number): ViewStyle {
  return {
    width: BORDER_WIDTH + reach * 2,
    marginHorizontal: -reach,
    borderRadius: reach + BORDER_WIDTH / 2,
    outlineOffset: -reach,
  }
}

function pickTabIndex(isDisabled: boolean): 0 | -1 {
  if (isDisabled) {
    return -1
  }

  return 0
}

prepareStyles(createStyles)
