// How a signature pad works. How it looks is in signature-pad.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { KEEP_FINGER } from '../../device/keep-finger'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { englishSignaturePadWords, type SignaturePadWords } from './words'

export interface SignaturePoint {
  x: number
  y: number
}

export type SignatureStroke = readonly SignaturePoint[]

export interface SignaturePadProps {
  label: string
  value?: readonly SignatureStroke[]
  defaultValue?: readonly SignatureStroke[]
  onValueChange?: (strokes: readonly SignatureStroke[]) => void
  onStrokeStart?: () => void
  onStrokeEnd?: (strokes: readonly SignatureStroke[]) => void
  disabled?: boolean
  invalid?: boolean
  placeholder?: string
  words?: SomeWords<SignaturePadWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PadSize {
  width: number
  height: number
}

interface SignatureBoxProps {
  settings: SignaturePadProps
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface SignatureSheetProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface SignatureGuideProps {
  style: StyleProp<ViewStyle>
  lineStyle: StyleProp<ViewStyle>
  placeholderStyle: StyleProp<TextStyle>
  markColor: string
}

interface SignatureButtonsProps {
  style: StyleProp<ViewStyle>
  // Draws one button, so that the component's file chooses which one.
  renderButton: (button: SignatureButton) => ReactNode
}

export interface SignatureButton {
  label: string
  disabled: boolean
  onPress: () => void
}

type SignatureState = ReturnType<typeof useSignatureState>

// Every signature is kept in this same box. One that was made on a small phone
// fits a wide screen, and the other way round.
export const SIGNATURE_WIDTH = 600
export const SIGNATURE_HEIGHT = 240
const PEN_WIDTH = 5
const SHORTEST_STEP = 2

const NO_STROKES: readonly SignatureStroke[] = []

const SharedSignature = createContext<SignatureState | null>(null)

export function SignatureBox({ settings, style, children }: SignatureBoxProps) {
  const signature = useSignatureState(settings)

  return (
    <Entrance preset={settings.entrance} style={style}>
      <SharedSignature value={signature}>{children}</SharedSignature>
    </Entrance>
  )
}

// Takes the finger and shows the ink over what is on the pad.
export function SignatureSheet({ style, children }: SignatureSheetProps) {
  const signature = useSignature()
  const { settings, words, strokes, strokeInHand } = signature
  let stateWord = words.signed

  if (signature.isEmpty) {
    stateWord = words.notSigned
  }

  // Everything on the pad ignores touches, so a point is always measured from
  // the corner of the pad itself.
  return (
    <View
      accessibilityLabel={`${settings.label}, ${stateWord}`}
      accessibilityRole="image"
      aria-disabled={settings.disabled == true}
      accessible
      onLayout={signature.rememberPadSize}
      onResponderGrant={signature.startStroke}
      onResponderMove={signature.growStroke}
      onResponderRelease={signature.finishStroke}
      onResponderTerminate={signature.finishStroke}
      onResponderTerminationRequest={signature.keepSigning}
      onStartShouldSetResponder={signature.canSign}
      style={style}
    >
      {children}

      <View style={styles.ink}>
        <SignatureInk strokes={strokes} />
        {strokeInHand.length > 0 && <SignatureInk strokes={[strokeInHand]} />}
      </View>
    </View>
  )
}

// The cross and the line to sign on.
export function SignatureGuide({
  style,
  lineStyle,
  placeholderStyle,
  markColor,
}: SignatureGuideProps) {
  const { words, isEmpty } = useSignature()

  return (
    <View style={style}>
      <Svg height={22} viewBox="0 0 14 22" width={14}>
        <Path
          d="M2 2 L12 12 M12 2 L2 12"
          fill="none"
          stroke={markColor}
          strokeLinecap="round"
          strokeWidth={1.75}
        />
      </Svg>

      <View style={lineStyle}>
        {isEmpty && <Text style={placeholderStyle}>{words.signHere}</Text>}
      </View>
    </View>
  )
}

export function SignatureButtons({
  style,
  renderButton,
}: SignatureButtonsProps) {
  const signature = useSignature()
  const { words, strokes, changeStrokes } = signature
  const isBlocked = signature.settings.disabled == true || strokes.length == 0

  function undoStroke() {
    changeStrokes(strokes.slice(0, -1))
  }

  function clearStrokes() {
    changeStrokes([])
  }

  return (
    <View style={style}>
      {renderButton({
        label: words.undo,
        disabled: isBlocked,
        onPress: undoStroke,
      })}
      {renderButton({
        label: words.clear,
        disabled: isBlocked,
        onPress: clearStrokes,
      })}
    </View>
  )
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

function SignatureInk({ strokes }: { strokes: readonly SignatureStroke[] }) {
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

function useSignature(): SignatureState {
  const signature = useContext(SharedSignature)

  if (signature == null) {
    throw new Error('Signature parts must sit inside SignatureBox')
  }

  return signature
}

function useSignatureState(settings: SignaturePadProps) {
  const {
    value,
    defaultValue = NO_STROKES,
    onValueChange,
    onStrokeStart,
    onStrokeEnd,
    disabled = false,
    placeholder,
  } = settings
  const words = useWords('signaturePad', englishSignaturePadWords, {
    ...settings.words,
    signHere: placeholder ?? settings.words?.signHere,
  })
  const [strokes, changeStrokes] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [strokeInHand, setStrokeInHand] = useState<SignatureStroke>([])
  // The finger moves faster than the screen is drawn again, so every point goes
  // here first.
  const pointsInHand = useRef<SignaturePoint[]>([])
  const padSize = useRef<PadSize>({ width: 0, height: 0 })
  const isEmpty = strokes.length == 0 && strokeInHand.length == 0

  function rememberPadSize(event: LayoutChangeEvent) {
    padSize.current = event.nativeEvent.layout
  }

  function canSign() {
    return disabled == false
  }

  function keepSigning() {
    return false
  }

  function readPoint(event: GestureResponderEvent) {
    const { locationX, locationY } = event.nativeEvent

    return placeOnSignature({ x: locationX, y: locationY }, padSize.current)
  }

  function startStroke(event: GestureResponderEvent) {
    const firstPoint = readPoint(event)

    pointsInHand.current = [firstPoint]
    setStrokeInHand([firstPoint])
    onStrokeStart?.()

    return KEEP_FINGER
  }

  function growStroke(event: GestureResponderEvent) {
    // A second finger, or the side of the hand, would pull the line away.
    if (event.nativeEvent.touches.length > 1) {
      return
    }

    const nextPoint = readPoint(event)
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

  return {
    settings,
    words,
    strokes,
    changeStrokes,
    strokeInHand,
    isEmpty,
    rememberPadSize,
    canSign,
    keepSigning,
    startStroke,
    growStroke,
    finishStroke,
  }
}

// Nothing to choose here: the ink lies over the whole pad.
const styles = StyleSheet.create({
  ink: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
})
