import {
  type ComponentRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  Platform,
  type StyleProp,
  StyleSheet,
  type TextProps,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { useDesign } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { readPoints } from '../device/read-points'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Text } from '../words-and-labels/text'
import {
  type Letters,
  MovingPiece,
  type NumberEffect,
  type PieceEffect,
  SETTLE_MILLISECONDS,
} from './moving-number-piece'
import {
  readTextDirection,
  splitIntoParts,
  splitIntoPieces,
  startTextMovement,
  type TextMovement,
  type TextPiece,
  writeTextBetween,
} from './moving-number-text'

export type { NumberEffect } from './moving-number-piece'

// React Native's View types omit dir. React Native Web gives it to the element.
declare module 'react-native' {
  interface ViewProps {
    dir?: 'ltr' | 'rtl'
  }
}

interface MovingNumberProps extends TextProps {
  children: string
  effect?: NumberEffect | undefined
  // How it moves when neither the control nor the app chose.
  usualEffect?: NumberEffect
  // Around the text, for a place in a row or a margin. Only a moving number has
  // this frame.
  frameStyle?: StyleProp<ViewStyle>
}

interface MovingTextProps
  extends Omit<MovingNumberProps, 'effect' | 'usualEffect'> {
  effect: PieceEffect
}

interface LettersInPlace extends Letters {
  box: ViewStyle
  textAlign: string
}

interface Place {
  piece: TextPiece
  left: number
  width: number
}

interface LeavingPiece extends Place {
  shift: number
}

interface Glide {
  leaving: LeavingPiece[]
  shifts: Map<string, number>
  progress: Animated.Value
}

interface PlaceChange {
  placesBefore: Place[]
  placesNow: Place[]
  overlayLeft: number
}

type Count = 'resting' | 'counting' | 'following'

// A text with a number in it that moves to its next value. It takes everything
// a Text takes, and with the effect none it is a plain Text.
export function MovingNumber({
  children: text,
  effect: passedEffect,
  usualEffect,
  frameStyle,
  ...textProps
}: MovingNumberProps) {
  const isMotionReduced = useReducedMotion()
  const effect = useNumberEffect(passedEffect, usualEffect)

  if (effect == 'none') {
    return <Text {...textProps}>{text}</Text>
  }

  if (isMotionReduced) {
    return (
      <View style={[styles.frame, frameStyle]}>
        <Text {...textProps}>{text}</Text>
      </View>
    )
  }

  if (effect == 'count') {
    return (
      <CountingText frameStyle={frameStyle} {...textProps}>
        {text}
      </CountingText>
    )
  }

  return (
    <MovingText effect={effect} frameStyle={frameStyle} {...textProps}>
      {text}
    </MovingText>
  )
}

// Without an effect of its own a number moves as the design says, and without a
// word in the design the way it usually does.
export function useNumberEffect(
  passedEffect: NumberEffect | undefined,
  usualEffect: NumberEffect = 'none',
): NumberEffect {
  const { motion } = useDesign()

  return passedEffect ?? motion.numbers ?? usualEffect
}

// The real text keeps its place and is what a screen reader hears. While the
// number moves it is see-through, and the moving pieces are drawn on top.
function MovingText({
  children: text,
  effect,
  frameStyle,
  style,
  ...textProps
}: MovingTextProps) {
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const timeScale = useTimeScale()
  const letters = useLetters({ style, ...textProps })
  const overlay = useRef<ComponentRef<typeof View>>(null)
  const slots = useRef(new Map<string, ComponentRef<typeof View>>())
  const lastPlaces = useRef<Place[]>([])
  const glidedShare = useRef(1)

  const [change, setChange] = useState<TextMovement>({
    text,
    isRising: true,
    hasChanged: false,
    isMoving: false,
    isFresh: false,
    isHurried: false,
  })
  const [glide, setGlide] = useState(createStillGlide)

  if (change.text != text) {
    setChange(startTextMovement(change, text))
  }

  const parts = splitIntoParts(text)

  useLayoutEffect(
    function followPlaces() {
      const shownPieces = splitIntoParts(change.text).flatMap(splitIntoPieces)
      const placesNow = measurePlaces(shownPieces, slots.current)
      const placesBefore = lastPlaces.current

      lastPlaces.current = placesNow

      setGlide(function startGlide(glideBefore) {
        // Under a finger every piece stands where it belongs at once.
        if (change.isHurried) {
          return createStillGlide()
        }

        const isSameLength = hasSamePieces(placesBefore, placesNow)

        if (placesBefore.length == 0 || isSameLength) {
          return glideBefore
        }

        const seenPlaces = placesBefore.map(function addShift(place) {
          const shift = glideBefore.shifts.get(place.piece.id) ?? 0

          return {
            ...place,
            left: place.left + shift * (1 - glidedShare.current),
          }
        })

        return planGlide({
          placesBefore: seenPlaces,
          placesNow,
          overlayLeft: overlay.current?.getBoundingClientRect().left ?? 0,
        })
      })
    },
    [change],
  )

  const { progress } = glide

  useLayoutEffect(
    function playGlide() {
      glidedShare.current = 0

      const listener = progress.addListener(function rememberShare({ value }) {
        glidedShare.current = value
      })

      const motion = Animated.timing(progress, {
        toValue: 1,
        duration: GLIDE_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      motion.start()

      return function stopGlide() {
        motion.stop()
        progress.removeListener(listener)
      }
    },
    [progress, timeScale],
  )

  useEffect(
    function restAfterTheLastChange() {
      let nextStep: ReturnType<typeof setTimeout>

      function getOld() {
        setChange({ ...change, isFresh: false })
      }

      function rest() {
        setChange({ ...change, isMoving: false })
        setGlide(createStillGlide)
      }

      if (change.isFresh) {
        nextStep = setTimeout(getOld, FRESH_MILLISECONDS)
      } else if (change.isMoving) {
        nextStep = setTimeout(rest, SETTLE_MILLISECONDS * timeScale)
      }

      return function keepMoving() {
        clearTimeout(nextStep)
      }
    },
    [change, timeScale],
  )

  function describeShift(shift: number) {
    const translateX = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [shift, 0],
    })

    return { transform: [{ translateX }] }
  }

  function showPiece(piece: TextPiece) {
    function keepSlot(slot: ComponentRef<typeof View> | null) {
      if (slot == null) {
        slots.current.delete(piece.id)
        return
      }

      slots.current.set(piece.id, slot)
    }

    let firstCharacters = piece.characters

    if (change.hasChanged) {
      firstCharacters = ''
    }

    return (
      <View key={piece.id} ref={keepSlot}>
        <Animated.View style={describeShift(glide.shifts.get(piece.id) ?? 0)}>
          <MovingPiece
            characters={writeWithFirmSpaces(piece.characters)}
            effect={effect}
            firstCharacters={writeWithFirmSpaces(firstCharacters)}
            isDigit={piece.isDigit}
            isHurried={change.isHurried}
            isRising={change.isRising}
            letters={letters}
          />
        </Animated.View>
      </View>
    )
  }

  function showLeavingPiece({ piece, left, width, shift }: LeavingPiece) {
    return (
      <Animated.View
        key={piece.id}
        style={[styles.leaving, { left, width }, describeShift(shift)]}
      >
        <MovingPiece
          characters=""
          effect={pickLeavingEffect(effect)}
          firstCharacters={writeWithFirmSpaces(piece.characters)}
          isDigit={false}
          isHurried={false}
          isRising={change.isRising}
          letters={letters}
        />
      </Animated.View>
    )
  }

  return (
    <View style={[styles.frame, frameStyle]}>
      <Text
        {...textProps}
        style={[style, change.isMoving && { color: design.transparent }]}
      >
        {text}
      </Text>

      <View
        aria-hidden
        dir="ltr"
        ref={overlay}
        style={[
          styles.overlay,
          pickPhoneDirection('ltr'),
          letters.box,
          {
            justifyContent: pickRowPlace(
              letters.textAlign,
              text,
              isRightToLeft,
            ),
          },
          change.isMoving == false && styles.unseen,
        ]}
      >
        <View
          dir={readTextDirection(text)}
          style={[styles.row, pickPhoneDirection(readTextDirection(text))]}
        >
          {parts.map(function showPart(part) {
            return (
              <View
                dir="ltr"
                key={part.id}
                style={[styles.row, pickPhoneDirection('ltr')]}
              >
                {splitIntoPieces(part).map(showPiece)}
              </View>
            )
          })}
        </View>

        {glide.leaving.map(showLeavingPiece)}
      </View>
    </View>
  )
}

// Passes through the numbers between. Only a single jump is counted: while a
// finger moves, the changes come close together and are shown at once. The real
// text stays for a screen reader, behind the text that counts.
function CountingText({
  children: text,
  frameStyle,
  style,
  ...textProps
}: Omit<MovingNumberProps, 'effect'>) {
  const design = useDesign()
  const timeScale = useTimeScale()
  const [count, setCount] = useState<Count>('resting')
  const [change, setChange] = useState({ from: text, to: text })
  const [textBetween, setTextBetween] = useState(text)

  if (change.to != text) {
    setChange({ from: change.to, to: text })
    setTextBetween(change.to)

    if (count == 'resting') {
      setCount('counting')
    } else {
      setCount('following')
    }
  }

  useEffect(
    function countToText() {
      if (count == 'resting') {
        return
      }

      const share = new Animated.Value(0)

      if (count == 'counting') {
        share.addListener(function showTextBetween({ value }) {
          setTextBetween(writeTextBetween({ ...change, share: value }))
        })
      }

      const counting = Animated.timing(share, {
        toValue: 1,
        duration: COUNT_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      })

      counting.start(function rest({ finished }) {
        if (finished) {
          setCount('resting')
        }
      })

      return function stopCounting() {
        counting.stop()
        share.removeAllListeners()
      }
    },
    [change, count, timeScale],
  )

  const isCounting = count == 'counting'

  return (
    <View style={[styles.frame, frameStyle]}>
      <Text
        {...textProps}
        style={[
          style,
          isCounting && styles.behindTheCount,
          isCounting && { color: design.transparent },
        ]}
      >
        {text}
      </Text>

      {isCounting && (
        <Text {...textProps} aria-hidden style={style}>
          {textBetween}
        </Text>
      )}
    </View>
  )
}

const FRESH_MILLISECONDS = 160
const GLIDE_MILLISECONDS = 380
const COUNT_MILLISECONDS = 600
const LINE_HEIGHT_SHARE = 1.2
const USUAL_FONT_SIZE = 14

// Moved pieces can't end a line, and a browser drops a space at such an end.
const FIRM_SPACE = '\u00a0'

const styles = StyleSheet.create({
  frame: {
    flexShrink: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    pointerEvents: 'none',
    userSelect: 'none',
  },
  unseen: {
    opacity: 0,
  },
  row: {
    flexDirection: 'row',
    flexShrink: 0,
  },
  leaving: {
    position: 'absolute',
    top: 0,
  },
  behindTheCount: {
    position: 'absolute',
    top: 0,
    start: 0,
  },
})

// The text size of the phone is counted in here and not by each letter, so a
// row is always exactly as high as its digits.
function useLetters({
  style,
  allowFontScaling = true,
  maxFontSizeMultiplier,
}: TextProps): LettersInPlace {
  const { fontScale } = useWindowDimensions()
  const flatStyle = StyleSheet.flatten(style) ?? {}
  let scale = 1

  if (allowFontScaling) {
    scale = Math.min(fontScale, maxFontSizeMultiplier || fontScale)
  }

  const fontSize = readPoints(flatStyle.fontSize, USUAL_FONT_SIZE) * scale
  let rowHeight = fontSize * LINE_HEIGHT_SHARE

  if (typeof flatStyle.lineHeight == 'number') {
    rowHeight = flatStyle.lineHeight * scale
  }

  return {
    look: {
      color: flatStyle.color,
      fontFamily: flatStyle.fontFamily,
      fontSize,
      fontStyle: flatStyle.fontStyle,
      fontVariant: flatStyle.fontVariant,
      fontWeight: flatStyle.fontWeight,
      includeFontPadding: false,
      letterSpacing: readPoints(flatStyle.letterSpacing, 0) * scale,
      lineHeight: rowHeight,
    },
    rowHeight,
    box: { paddingHorizontal: flatStyle.paddingHorizontal },
    textAlign: flatStyle.textAlign ?? 'auto',
  }
}

function pickRowPlace(textAlign: string, text: string, isRightToLeft: boolean) {
  switch (textAlign) {
    case 'center':
      return 'center'

    case 'left':
      return 'flex-start'

    case 'right':
      return 'flex-end'
  }

  if (isRightToLeft || readTextDirection(text) == 'rtl') {
    return 'flex-end'
  }

  return 'flex-start'
}

// Digits stand from left to right in every language. A phone reads that from the
// style, and the web from `dir`.
export function pickPhoneDirection(direction: 'ltr' | 'rtl'): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction }
}

function pickLeavingEffect(effect: PieceEffect): PieceEffect {
  if (effect == 'roll') {
    return 'fade'
  }

  return effect
}

function writeWithFirmSpaces(text: string): string {
  return text.replaceAll(' ', FIRM_SPACE)
}

function createStillGlide(): Glide {
  return { leaving: [], shifts: new Map(), progress: new Animated.Value(1) }
}

function measurePlaces(
  pieces: TextPiece[],
  slots: Map<string, ComponentRef<typeof View>>,
): Place[] {
  return pieces.map(function measurePiece(piece) {
    const box = slots.get(piece.id)?.getBoundingClientRect()

    return { piece, left: box?.left ?? 0, width: box?.width ?? 0 }
  })
}

function hasSamePieces(first: Place[], second: Place[]): boolean {
  const secondIds = second.map(readPieceId)

  return (
    first.length == second.length &&
    first.map(readPieceId).every(function isInBoth(id) {
      return secondIds.includes(id)
    })
  )
}

function readPieceId(place: Place): string {
  return place.piece.id
}

// Where each piece starts, seen from where it will rest. A new piece comes along
// with its neighbor, and so does one that leaves.
function planGlide({
  placesBefore,
  placesNow,
  overlayLeft,
}: PlaceChange): Glide {
  const shifts = new Map<string, number>()

  for (const place of placesNow) {
    const placeBefore = placesBefore.find(function isSamePiece(before) {
      return before.piece.id == place.piece.id
    })

    if (placeBefore != null) {
      shifts.set(place.piece.id, placeBefore.left - place.left)
    }
  }

  const longestShift = Math.abs(
    measureWidth(placesNow) - measureWidth(placesBefore),
  )
  const keptShifts = Array.from(shifts.values())

  // Pieces never move further than the text grew. More than that means that the
  // whole number was somewhere else, such as before a scroll.
  const isScrolled = keptShifts.some(function isTooLong(shift) {
    return Math.abs(shift) > longestShift + 1
  })

  if (isScrolled || keptShifts.length == 0) {
    return createStillGlide()
  }

  let neighborShift = keptShifts[0] ?? 0

  for (const place of placesNow) {
    neighborShift = shifts.get(place.piece.id) ?? neighborShift
    shifts.set(place.piece.id, neighborShift)
  }

  const leaving: LeavingPiece[] = []
  let leavingShift = keptShifts[0] ?? 0

  for (const place of placesBefore) {
    const keptShift = shifts.get(place.piece.id)

    if (keptShift != null) {
      leavingShift = keptShift
      continue
    }

    leaving.push({
      ...place,
      left: place.left - overlayLeft - leavingShift,
      shift: leavingShift,
    })
  }

  return { leaving, shifts, progress: new Animated.Value(0) }
}

function measureWidth(places: Place[]): number {
  let width = 0

  for (const place of places) {
    width += place.width
  }

  return width
}
