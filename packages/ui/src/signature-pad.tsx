import { useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Button } from './button'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import type { SharedWords } from './language'
import { Text } from './text'
import { useWords } from './use-words'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, where it stops the page from scrolling under the finger.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

export interface SignaturePoint {
  x: number
  y: number
}

export type SignatureStroke = readonly SignaturePoint[]

interface SignaturePadWords extends Pick<SharedWords, 'undo'> {
  signHere: string
  clear: string
  signed: string
  notSigned: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    signaturePad: SignaturePadWords
  }
}

const englishWords = {
  signHere: 'Sign here',
  clear: 'Clear',
  // Only heard, with a screen reader.
  signed: 'signed',
  notSigned: 'not signed',
}

interface SignaturePadProps {
  label: string
  value?: readonly SignatureStroke[]
  defaultValue?: readonly SignatureStroke[]
  onValueChange?: (strokes: readonly SignatureStroke[]) => void
  onStrokeStart?: () => void
  onStrokeEnd?: (strokes: readonly SignatureStroke[]) => void
  disabled?: boolean
  invalid?: boolean
  placeholder?: string
  undoLabel?: string
  clearLabel?: string
  signedLabel?: string
  unsignedLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PadSize {
  width: number
  height: number
}

interface SignatureInkProps {
  strokes: readonly SignatureStroke[]
}

export function SignaturePad({
  label,
  value,
  defaultValue = NO_STROKES,
  onValueChange,
  onStrokeStart,
  onStrokeEnd,
  disabled = false,
  invalid = false,
  placeholder,
  undoLabel,
  clearLabel,
  signedLabel,
  unsignedLabel,
  style,
  entrance,
}: SignaturePadProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('signaturePad', englishWords, {
    signHere: placeholder,
    undo: undoLabel,
    clear: clearLabel,
    signed: signedLabel,
    notSigned: unsignedLabel,
  })
  const [heldStrokes, setHeldStrokes] = useState(defaultValue)
  const [strokeInHand, setStrokeInHand] = useState<SignatureStroke>([])
  // The finger moves faster than the screen is drawn again, so every point goes
  // here first.
  const pointsInHand = useRef<SignaturePoint[]>([])
  const padSize = useRef<PadSize>({ width: 0, height: 0 })

  const strokes = value ?? heldStrokes
  const isSigning = strokeInHand.length > 0
  const isEmpty = strokes.length == 0 && isSigning == false
  const isErasingBlocked = disabled || strokes.length == 0

  function changeStrokes(nextStrokes: readonly SignatureStroke[]) {
    setHeldStrokes(nextStrokes)
    onValueChange?.(nextStrokes)
  }

  function rememberPadSize(event: LayoutChangeEvent) {
    padSize.current = event.nativeEvent.layout
  }

  function canSign() {
    return disabled == false
  }

  function keepSigning() {
    return false
  }

  function startStroke(event: GestureResponderEvent) {
    const firstPoint = readPoint(event, padSize.current)

    pointsInHand.current = [firstPoint]
    setStrokeInHand([firstPoint])
    onStrokeStart?.()

    // On Android this stops the page from scrolling under the finger.
    return true
  }

  function growStroke(event: GestureResponderEvent) {
    // A second finger, or the side of the hand, would pull the line away.
    if (event.nativeEvent.touches.length > 1) {
      return
    }

    const nextPoint = readPoint(event, padSize.current)
    const lastPoint = pointsInHand.current.at(-1)

    if (lastPoint == null || isTooClose(lastPoint, nextPoint)) {
      return
    }

    pointsInHand.current.push(nextPoint)
    setStrokeInHand([...pointsInHand.current])
  }

  function finishStroke() {
    if (pointsInHand.current.length == 0) {
      return
    }

    const nextStrokes = [...strokes, pointsInHand.current]

    pointsInHand.current = []
    setStrokeInHand([])
    changeStrokes(nextStrokes)
    onStrokeEnd?.(nextStrokes)
  }

  function undoStroke() {
    changeStrokes(strokes.slice(0, -1))
  }

  function clearStrokes() {
    changeStrokes([])
  }

  function pickStateWord() {
    if (isEmpty) {
      return words.notSigned
    }

    return words.signed
  }

  // Everything on the pad ignores touches, so a point is always measured from
  // the corner of the pad itself.
  return (
    <Entrance preset={entrance} style={[looks.root, style]}>
      <View
        accessibilityLabel={`${label}, ${pickStateWord()}`}
        accessibilityRole="image"
        accessibilityState={{ disabled }}
        accessible
        onLayout={rememberPadSize}
        onResponderGrant={startStroke}
        onResponderMove={growStroke}
        onResponderRelease={finishStroke}
        onResponderTerminate={finishStroke}
        onResponderTerminationRequest={keepSigning}
        onStartShouldSetResponder={canSign}
        style={[
          looks.pad,
          invalid && looks.padInvalid,
          disabled && looks.padDisabled,
        ]}
      >
        <View style={looks.guide}>
          <SigningMark />

          <View style={looks.line}>
            {isEmpty && <Text style={looks.placeholder}>{words.signHere}</Text>}
          </View>
        </View>

        <View style={looks.ink}>
          <SignatureInk strokes={strokes} />
          {isSigning && <SignatureInk strokes={[strokeInHand]} />}
        </View>
      </View>

      <View style={looks.actions}>
        <Button
          entrance="none"
          disabled={isErasingBlocked}
          label={words.undo}
          onPress={undoStroke}
          size="sm"
          variant="ghost"
        />
        <Button
          entrance="none"
          disabled={isErasingBlocked}
          label={words.clear}
          onPress={clearStrokes}
          size="sm"
          variant="ghost"
        />
      </View>
    </Entrance>
  )
}

function SignatureInk({ strokes }: SignatureInkProps) {
  const design = useDesign()

  return (
    <Svg
      height="100%"
      style={StyleSheet.absoluteFill}
      viewBox={`0 0 ${SIGNATURE_WIDTH} ${SIGNATURE_HEIGHT}`}
      width="100%"
    >
      <Path
        d={strokes.map(writeStrokePath).join(' ')}
        fill="none"
        stroke={design.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={PEN_WIDTH}
      />
    </Svg>
  )
}

function SigningMark() {
  const design = useDesign()

  return (
    <Svg height={22} viewBox="0 0 14 22" width={14}>
      <Path
        d="M2 2 L12 12 M12 2 L2 12"
        fill="none"
        stroke={design.mutedForeground}
        strokeLinecap="round"
        strokeWidth={1.75}
      />
    </Svg>
  )
}

// Every signature is kept in this same box. One that was made on a small phone
// fits a wide screen, and the other way round.
const SIGNATURE_WIDTH = 600
const SIGNATURE_HEIGHT = 240
const PEN_WIDTH = 5
const SHORTEST_STEP = 2

const NO_STROKES: readonly SignatureStroke[] = []

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      width: '100%',
      gap: design.captionGap,
    },
    pad: {
      width: '100%',
      aspectRatio: SIGNATURE_WIDTH / SIGNATURE_HEIGHT,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      touchAction: 'none',
      userSelect: 'none',
    },
    padInvalid: {
      borderColor: design.destructive,
    },
    padDisabled: {
      opacity: design.disabledOpacity,
    },
    guide: {
      position: 'absolute',
      start: '6%',
      end: '6%',
      bottom: '22%',
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: design.actionGap,
      pointerEvents: 'none',
    },
    line: {
      flex: 1,
      minHeight: 28,
      justifyContent: 'flex-end',
      paddingBottom: design.captionGap,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    placeholder: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      userSelect: 'none',
    },
    ink: {
      ...StyleSheet.absoluteFill,
      pointerEvents: 'none',
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      // The word Clear, not the room around it, lines up with the pad.
      marginEnd: -design.buttonPaddingSmall,
    },
  })

  return looks
}

function readPoint(
  event: GestureResponderEvent,
  padSize: PadSize,
): SignaturePoint {
  const { locationX, locationY } = event.nativeEvent

  return placeOnSignature({ x: locationX, y: locationY }, padSize)
}

export function placeOnSignature(
  pointOnPad: SignaturePoint,
  padSize: PadSize,
): SignaturePoint {
  if (padSize.width == 0 || padSize.height == 0) {
    return { x: 0, y: 0 }
  }

  const across = pointOnPad.x / padSize.width
  const down = pointOnPad.y / padSize.height

  return {
    x: Math.round(across * SIGNATURE_WIDTH),
    y: Math.round(down * SIGNATURE_HEIGHT),
  }
}

// Leaves out points on top of each other: they add weight, not shape.
export function isTooClose(
  lastPoint: SignaturePoint,
  nextPoint: SignaturePoint,
): boolean {
  const distance = Math.hypot(
    nextPoint.x - lastPoint.x,
    nextPoint.y - lastPoint.y,
  )

  return distance < SHORTEST_STEP
}

// Bends the line at every point and passes through the middle between two
// points, so a fast signature has no corners.
export function writeStrokePath(stroke: SignatureStroke): string {
  const [firstPoint, ...laterPoints] = stroke
  const lastPoint = laterPoints.at(-1)

  if (firstPoint == null) {
    return ''
  }

  const start = `M${firstPoint.x} ${firstPoint.y}`

  // A tap, like the dot on an i. A line without length is not drawn everywhere.
  if (lastPoint == null) {
    return `${start} l0.1 0`
  }

  const bends = laterPoints.slice(0, -1).map(function writeBend(point, place) {
    const nextPoint = laterPoints[place + 1] ?? lastPoint
    const middleX = (point.x + nextPoint.x) / 2
    const middleY = (point.y + nextPoint.y) / 2

    return `Q${point.x} ${point.y} ${middleX} ${middleY}`
  })

  const end = `L${lastPoint.x} ${lastPoint.y}`

  return [start, ...bends, end].join(' ')
}

// The signature as the text of an SVG picture, to save or send to a server.
export function writeSignatureSvg(
  strokes: readonly SignatureStroke[],
  inkColor = 'black',
): string {
  const path = strokes.map(writeStrokePath).join(' ')

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIGNATURE_WIDTH} ${SIGNATURE_HEIGHT}">`,
    `<path d="${path}" fill="none" stroke="${inkColor}" stroke-width="${PEN_WIDTH}" stroke-linecap="round" stroke-linejoin="round"/>`,
    '</svg>',
  ].join('')
}

prepareLooks(describeLooks)
