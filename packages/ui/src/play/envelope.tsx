import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import {
  ClosedFlapDrawing,
  EnvelopeInside,
  FlapShadeDrawing,
  FlapShadowDrawing,
  OpenFlapDrawing,
  PocketDrawing,
  SEAL_LETTER_FONT,
  SealDrawing,
} from './envelope-drawing'
import {
  ENVELOPE_HEIGHT_SHARE,
  easeOverMoment,
  LEAST_LETTER_SHARE,
  LETTER_WIDTH_SHARE,
  measureLetterPath,
  openingMoments,
  VISIBLE_POCKET_SHARE,
} from './envelope-timeline'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

interface EnvelopeProps {
  children: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  sealLetter?: string
  label?: string
  closeLabel?: string
  style?: StyleProp<ViewStyle>
}

interface EnvelopePartProps {
  openingTime: Animated.Value
  sealLetter: string
}

interface PlacedLetterProps extends EnvelopePartProps {
  children: ReactNode
  isOpen: boolean
  stage: StageSize
}

interface StageSize {
  width: number
  height: number
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    envelope: EnvelopeWords
  }
}

interface EnvelopeWords {
  open: string
  putBack: string
}

const englishWords = {
  putBack: 'Put it back',
  // Only heard, with a screen reader.
  open: 'Open the letter',
}

export function Envelope({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  sealLetter = '',
  label: ownLabel,
  closeLabel: ownCloseLabel,
  style,
}: EnvelopeProps) {
  const words = useWords('envelope', englishWords, {
    open: ownLabel,
    putBack: ownCloseLabel,
  })
  const label = words.open
  const closeLabel = words.putBack
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const [isOpenByPress, setIsOpenByPress] = useState(defaultOpen)
  const [stage, setStage] = useState<StageSize>({ width: 0, height: 0 })
  const isOpen = open ?? isOpenByPress

  const [openingTime] = useState(function createOpeningTime() {
    return new Animated.Value(Number(isOpen))
  })

  const [pressDepth] = useState(function createPressDepth() {
    return new Animated.Value(0)
  })

  useEffect(
    function openOrClose() {
      const moving = Animated.timing(openingTime, {
        toValue: Number(isOpen),
        duration: pickMilliseconds(isOpen) * timeScale,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      })

      moving.start()
    },
    [isOpen, openingTime, timeScale],
  )

  function measureStage(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setStage({ width, height })
  }

  function handlePress() {
    const isNowOpen = isOpen == false

    setIsOpenByPress(isNowOpen)

    if (onOpenChange != null) {
      onOpenChange(isNowOpen)
    }
  }

  function movePressDepth(depth: number) {
    const pressing = Animated.spring(pressDepth, {
      toValue: depth,
      speed: 40,
      bounciness: 0,
      useNativeDriver: canUseNativeDriver(),
    })

    pressing.start()
  }

  function pressIn() {
    movePressDepth(1)
  }

  function letGo() {
    movePressDepth(0)
  }

  const envelopePlace = [
    looks.envelope,
    pickPlaceBeforeMeasuring(stage, isOpen) == 'middle' && looks.inTheMiddle,
  ]

  const envelopeMovement = {
    transform: [
      { translateY: describeEnvelopeShift(openingTime, stage) },
      { scale: describePressScale(pressDepth) },
    ],
  }

  return (
    <View onLayout={measureStage} style={[looks.stage, style]}>
      <View pointerEvents="box-none" style={envelopePlace}>
        <Animated.View style={[looks.envelopeBody, envelopeMovement]}>
          <EnvelopeUnderLetter
            openingTime={openingTime}
            sealLetter={sealLetter}
          />

          <Pressable
            accessibilityLabel={pickPressLabel({ isOpen, label, closeLabel })}
            accessibilityRole="button"
            aria-expanded={isOpen}
            onPress={handlePress}
            onPressIn={pressIn}
            onPressOut={letGo}
            style={[looks.pressArea, isOpen && looks.pressAreaUnderLetter]}
          />

          <Animated.View
            aria-hidden
            pointerEvents="none"
            style={[
              looks.closeWords,
              { opacity: followMoment(openingTime, 'wordsAppear') },
            ]}
          >
            <Text numberOfLines={1} style={looks.closeLabel}>
              {closeLabel}
            </Text>
          </Animated.View>
        </Animated.View>
      </View>

      <View pointerEvents="box-none" style={looks.letterRow}>
        <View pointerEvents="none" style={looks.leastLetterHeight} />
        <PlacedLetter
          isOpen={isOpen}
          openingTime={openingTime}
          sealLetter={sealLetter}
          stage={stage}
        >
          {children}
        </PlacedLetter>
      </View>

      <View pointerEvents="none" style={looks.visiblePocket} />

      <View aria-hidden pointerEvents="none" style={envelopePlace}>
        <Animated.View style={[looks.envelopeBody, envelopeMovement]}>
          <EnvelopeOverLetter
            openingTime={openingTime}
            sealLetter={sealLetter}
          />
        </Animated.View>
      </View>
    </View>
  )
}

function EnvelopeUnderLetter({ openingTime, sealLetter }: EnvelopePartProps) {
  const looks = useLooks(describeLooks)
  const flapTurn = followMoment(openingTime, 'flapOpens')

  const flapInSight = flapTurn.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [0, 0, 1, 1],
  })

  const flapShade = flapTurn.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.45, 0.45, 0],
  })

  return (
    <View aria-hidden pointerEvents="none" style={looks.layer}>
      <View style={looks.envelopeShadow} />

      <View collapsable={false} style={looks.layer}>
        <Animated.View
          style={[
            looks.turningFlap,
            { opacity: flapInSight, transform: describeFlapTurn(flapTurn) },
          ]}
        >
          <OpenFlapDrawing />
          <Animated.View style={[looks.layer, { opacity: flapShade }]}>
            <FlapShadeDrawing />
          </Animated.View>
        </Animated.View>
      </View>

      <EnvelopeInside />
      <Pocket openingTime={openingTime} sealLetter={sealLetter} />
    </View>
  )
}

// The pocket is drawn a second time over the letter and goes away the moment
// the letter has left it. That puts the letter in front without a jump.
function EnvelopeOverLetter({ openingTime, sealLetter }: EnvelopePartProps) {
  const looks = useLooks(describeLooks)
  const flapTurn = followMoment(openingTime, 'flapOpens')
  const sealBreak = followMoment(openingTime, 'sealBreaks')

  const flapInSight = flapTurn.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [1, 1, 0, 0],
  })

  const flapShade = flapTurn.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.28, 0.28],
  })

  const flapShadow = flapTurn.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [1, 0, 0],
  })

  const wholeSeal = openingTime.interpolate({
    inputRange: [0, 0.001, 1],
    outputRange: [1, 0, 0],
  })

  return (
    <>
      <Animated.View
        style={[looks.layer, { opacity: describePocketInFront(openingTime) }]}
      >
        <Pocket openingTime={openingTime} sealLetter={sealLetter} />
      </Animated.View>

      <Animated.View style={[looks.layer, { opacity: flapShadow }]}>
        <FlapShadowDrawing />
      </Animated.View>

      <View collapsable={false} style={looks.layer}>
        <Animated.View
          style={[
            looks.turningFlap,
            { opacity: flapInSight, transform: describeFlapTurn(flapTurn) },
          ]}
        >
          <ClosedFlapDrawing />
          <Animated.View style={[looks.layer, { opacity: flapShade }]}>
            <FlapShadeDrawing />
          </Animated.View>
          <Animated.View
            style={[
              looks.layer,
              { transform: describeSealHalf(sealBreak, 'upperHalf') },
            ]}
          >
            <SealDrawing letter={sealLetter} part="upperHalf" />
          </Animated.View>
        </Animated.View>
      </View>

      <Animated.View style={[looks.layer, { opacity: wholeSeal }]}>
        <SealDrawing letter={sealLetter} part="whole" />
      </Animated.View>
    </>
  )
}

function Pocket({ openingTime, sealLetter }: EnvelopePartProps) {
  const looks = useLooks(describeLooks)
  const sealBreak = followMoment(openingTime, 'sealBreaks')

  return (
    <View style={looks.layer}>
      <PocketDrawing />
      <Animated.View
        style={[
          looks.layer,
          { transform: describeSealHalf(sealBreak, 'lowerHalf') },
        ]}
      >
        <SealDrawing letter={sealLetter} part="lowerHalf" />
      </Animated.View>
    </View>
  )
}

function PlacedLetter({
  children,
  isOpen,
  openingTime,
  sealLetter,
  stage,
}: PlacedLetterProps) {
  const looks = useLooks(describeLooks)
  const isMeasured = stage.height > 0
  const isHidden = isOpen == false
  const letterPath = measureLetterPath(stage)

  const letterRise = followMoment(openingTime, 'letterRises').interpolate({
    inputRange: [0, 1],
    outputRange: [letterPath.letterTopInPocket, letterPath.letterTopWhenRisen],
  })

  const forward = followMoment(openingTime, 'letterComesForward')
  const unfold = followMoment(openingTime, 'letterUnfolds')

  const letterLanding = forward.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -letterPath.letterTopWhenRisen],
  })

  const letterScale = forward.interpolate({
    inputRange: [0, 1],
    outputRange: [letterPath.foldedScale, 1],
  })

  const letterMovement = {
    transform: [
      { translateY: describeEnvelopeShift(openingTime, stage) },
      { translateY: letterRise },
      { translateY: letterLanding },
      { scale: letterScale },
    ],
  }

  // Moves a window up and its content down by the same distance, which cuts the
  // lower half off. A phone can move a window smoothly, but not resize it. The
  // cut is just under the fold, so nothing shines through between the halves.
  const { ends: flatTime } = openingMoments.letterUnfolds
  const cutHeight = letterPath.foldLine - 1
  const hiddenHalf = openingTime.interpolate({
    inputRange: [0, flatTime, flatTime + 0.0001, 1],
    outputRange: [cutHeight, cutHeight, 0, 0],
  })
  const windowShift = Animated.multiply(hiddenHalf, -1)

  const shadowLength = unfold.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.5, 0.5, 1],
  })

  const lowerHalfTurn = unfold.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '0deg'],
  })

  const lowerHalfShade = unfold.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [0.03, 0.12, 0.22, 0],
  })

  // The monogram is on the back of the paper, so it goes when the front shows.
  const monogramInSight = unfold.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [1, 1, 0, 0],
  })

  const wordsCover = followMoment(openingTime, 'wordsAppear').interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  })

  return (
    <Animated.View
      aria-hidden={isHidden}
      inert={isHidden}
      pointerEvents={pickPointerEvents(isHidden)}
      style={[
        looks.letter,
        isMeasured && letterMovement,
        isMeasured == false && isHidden && looks.notDrawnYet,
      ]}
    >
      <Animated.View
        style={[
          looks.letterShadow,
          { opacity: forward, transform: [{ scaleY: shadowLength }] },
        ]}
      />

      <Animated.View
        style={[
          looks.letterWindow,
          { transform: [{ translateY: windowShift }] },
        ]}
      >
        <Animated.View
          style={[looks.paper, { transform: [{ translateY: hiddenHalf }] }]}
        >
          <View style={looks.paperLight} />
          <View style={looks.crease} />
          {children}
        </Animated.View>
      </Animated.View>

      <View
        aria-hidden
        collapsable={false}
        pointerEvents="none"
        style={looks.layer}
      >
        <Animated.View
          style={[
            looks.lowerHalf,
            {
              opacity: wordsCover,
              transform: [
                { perspective: EYE_DISTANCE },
                { rotateX: lowerHalfTurn },
              ],
            },
          ]}
        >
          <View style={looks.paperLight} />
          <Animated.View
            style={[looks.monogramPlace, { opacity: monogramInSight }]}
          >
            <Text style={looks.monogram}>{sealLetter}</Text>
          </Animated.View>
          <Animated.View
            style={[looks.paperShade, { opacity: lowerHalfShade }]}
          />
        </Animated.View>
      </View>
    </Animated.View>
  )
}

const OPEN_MILLISECONDS = 2000
const CLOSE_MILLISECONDS = 1500
const EYE_DISTANCE = 800
const WIDEST_ENVELOPE = 380

// The light that falls on the paper. White stays white, and in the dark the
// letter comes nearer than the page.
const PAPER_LIGHT = 'rgba(255, 255, 255, 0.18)'
const PAPER_SHADE = '#000000'

function describeLooks(design: Design) {
  const paperCorner = design.radiusMedium / 3

  const looks = StyleSheet.create({
    stage: {
      width: '100%',
      maxWidth: WIDEST_ENVELOPE,
      alignSelf: 'center',
    },
    envelope: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      justifyContent: 'flex-end',
    },
    inTheMiddle: {
      justifyContent: 'center',
    },
    envelopeBody: {
      width: '100%',
      aspectRatio: 1 / ENVELOPE_HEIGHT_SHARE,
    },
    envelopeShadow: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: 7,
      boxShadow: design.panelShadow,
    },
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    turningFlap: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      transformOrigin: 'top',
    },
    pressArea: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: 7,
    },
    // A screen reader presses the middle of a button, which the letter must not
    // cover.
    pressAreaUnderLetter: {
      top: `${100 - VISIBLE_POCKET_SHARE * 100}%`,
    },
    closeWords: {
      position: 'absolute',
      top: `${100 - VISIBLE_POCKET_SHARE * 100}%`,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeLabel: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    letterRow: {
      flexDirection: 'row',
      justifyContent: 'center',
    },
    // Lies beside the letter without taking room, and gives it its least height.
    leastLetterHeight: {
      width: '100%',
      flexShrink: 0,
      marginEnd: '-100%',
      aspectRatio: 1 / (ENVELOPE_HEIGHT_SHARE * LEAST_LETTER_SHARE),
    },
    visiblePocket: {
      width: '100%',
      aspectRatio: 1 / (ENVELOPE_HEIGHT_SHARE * VISIBLE_POCKET_SHARE),
    },
    letter: {
      width: `${LETTER_WIDTH_SHARE * 100}%`,
      transformOrigin: 'top',
    },
    notDrawnYet: {
      opacity: 0,
    },
    letterShadow: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: paperCorner,
      boxShadow: design.panelShadow,
      transformOrigin: 'top',
    },
    letterWindow: {
      flexGrow: 1,
      overflow: 'hidden',
      borderRadius: paperCorner,
    },
    paper: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: design.dialogPadding,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: paperCorner,
      backgroundColor: design.card,
    },
    paperLight: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: PAPER_LIGHT,
    },
    crease: {
      position: 'absolute',
      top: '50%',
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: PAPER_SHADE,
      opacity: 0.05,
    },
    lowerHalf: {
      position: 'absolute',
      top: '50%',
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
      borderWidth: 1,
      borderTopWidth: 0,
      borderColor: design.border,
      borderBottomStartRadius: paperCorner,
      borderBottomEndRadius: paperCorner,
      backgroundColor: design.card,
      transformOrigin: 'top',
    },
    // This half starts turned over, so what is on its back is drawn upside down.
    monogramPlace: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
      transform: [{ scaleY: -1 }],
    },
    monogram: {
      color: design.primaryInk,
      fontFamily: SEAL_LETTER_FONT,
      fontSize: 26,
    },
    paperShade: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: PAPER_SHADE,
    },
  })

  return looks
}

function followMoment(
  openingTime: Animated.Value,
  moment: keyof typeof openingMoments,
) {
  const easedTime = easeOverMoment(openingMoments[moment])

  return openingTime.interpolate({ ...easedTime, extrapolate: 'clamp' })
}

// The layout holds the envelope at the bottom, where it lies when open. Sealed,
// it is moved up into the middle.
function describeEnvelopeShift(openingTime: Animated.Value, stage: StageSize) {
  const { sealedEnvelopeShift } = measureLetterPath(stage)

  return followMoment(openingTime, 'envelopeSinks').interpolate({
    inputRange: [0, 1],
    outputRange: [sealedEnvelopeShift, 0],
  })
}

function describePressScale(pressDepth: Animated.Value) {
  return pressDepth.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.98],
  })
}

function describeFlapTurn(flapTurn: Animated.AnimatedInterpolation<number>) {
  const degrees = flapTurn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })

  return [{ perspective: EYE_DISTANCE }, { rotateX: degrees }]
}

function describeSealHalf(
  sealBreak: Animated.AnimatedInterpolation<number>,
  half: 'upperHalf' | 'lowerHalf',
) {
  switch (half) {
    case 'upperHalf':
      return describeSealSlip(sealBreak, { distance: -2, turn: '-1deg' })

    case 'lowerHalf':
      return describeSealSlip(sealBreak, { distance: 2, turn: '1.5deg' })
  }
}

interface SealSlip {
  distance: number
  turn: string
}

function describeSealSlip(
  sealBreak: Animated.AnimatedInterpolation<number>,
  { distance, turn }: SealSlip,
) {
  const translateY = sealBreak.interpolate({
    inputRange: [0, 1],
    outputRange: [0, distance],
  })

  const rotate = sealBreak.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', turn],
  })

  return [{ translateY }, { rotate }]
}

function describePocketInFront(openingTime: Animated.Value) {
  const { starts: letterIsOut } = openingMoments.letterComesForward

  return openingTime.interpolate({
    inputRange: [0, letterIsOut, letterIsOut + 0.0001, 1],
    outputRange: [1, 1, 0, 0],
  })
}

// The page from the server knows no sizes yet, so the first picture is placed
// by the layout alone.
function pickPlaceBeforeMeasuring(
  stage: StageSize,
  isOpen: boolean,
): 'middle' | 'bottom' {
  const isMeasured = stage.height > 0

  if (isMeasured || isOpen) {
    return 'bottom'
  }

  return 'middle'
}

function pickMilliseconds(isOpen: boolean): number {
  if (isOpen) {
    return OPEN_MILLISECONDS
  }

  return CLOSE_MILLISECONDS
}

function pickPointerEvents(isHidden: boolean): 'none' | 'auto' {
  if (isHidden) {
    return 'none'
  }

  return 'auto'
}

interface PressLabels {
  isOpen: boolean
  label: string
  closeLabel: string
}

function pickPressLabel({ isOpen, label, closeLabel }: PressLabels): string {
  if (isOpen) {
    return closeLabel
  }

  return label
}

prepareLooks(describeLooks)
