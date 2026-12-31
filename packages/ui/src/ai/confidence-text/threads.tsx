import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native'
import Svg, { Rect } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import type { Direction } from '../../design/direction'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import type { Confidence, ConfidencePart } from './confidence-text'

export interface TextLine {
  text: string
  y: number
}

interface ThreadLayerProps {
  lines: readonly TextLine[]
  parts: readonly ConfidencePart[]
  openPartIndex: number | null
  textLook: StyleProp<TextStyle>
}

interface PieceProps {
  text: string
  confidence: Confidence
  isOpen: boolean
  textLook: StyleProp<TextStyle>
}

interface HighlightProps {
  isOpen: boolean
}

interface ThreadProps {
  confidence: Confidence
  direction: ThreadDirection
}

interface StrandsProps {
  weave: Weave
  direction: ThreadDirection
}

interface TextPiece {
  text: string
  partIndex: number
}

interface Weave {
  strand: number
  gap: number
  thickness: number
}

interface Strand {
  start: number
  length: number
}

type ThreadDirection = 'horizontal' | 'vertical'

// The same words lie unseen behind the text, line by line. That puts every
// thread exactly under its words, also where a phrase goes on in the next line.
export function ThreadLayer({
  lines,
  parts,
  openPartIndex,
  textLook,
}: ThreadLayerProps) {
  const styles = useStyles(createStyles)
  const isMeasured = lines.length > 0
  const opacity = useMovingNumber(Number(isMeasured), SHOW_MILLISECONDS)

  const lineTexts = lines.map(function readText(line) {
    return line.text
  })
  const piecesByLine = splitLinesIntoPieces(lineTexts, parts)

  function renderPiece(piece: TextPiece) {
    const part = parts[piece.partIndex]

    if (part == null) {
      return null
    }

    return (
      <Piece
        confidence={readConfidence(part)}
        isOpen={piece.partIndex == openPartIndex}
        key={piece.partIndex}
        text={piece.text}
        textLook={textLook}
      />
    )
  }

  function renderLine(line: TextLine, lineIndex: number) {
    const pieces = piecesByLine[lineIndex] ?? []
    const isMarked = pieces.some(function isLessSure(piece) {
      return readConfidence(parts[piece.partIndex]) != 'sure'
    })

    if (isMarked == false) {
      return null
    }

    return (
      <View key={line.y} style={[styles.line, { top: line.y }]}>
        {pieces.map(renderPiece)}
      </View>
    )
  }

  return (
    <Animated.View
      aria-hidden={true}
      pointerEvents="none"
      style={[styles.layer, { opacity }]}
    >
      {lines.map(renderLine)}
    </Animated.View>
  )
}

function Piece({ text, confidence, isOpen, textLook }: PieceProps) {
  const styles = useStyles(createStyles)
  // A phone leaves a space at the end of a text out of its width.
  const measuredText = text.replaceAll(' ', HARD_SPACE)

  return (
    <View>
      {confidence != 'sure' && <Highlight isOpen={isOpen} />}

      <Text numberOfLines={1} style={[textLook, styles.unseen]}>
        {measuredText}
      </Text>

      {confidence != 'sure' && (
        <View style={styles.underline}>
          <Thread confidence={confidence} direction="horizontal" />
        </View>
      )}
    </View>
  )
}

function Highlight({ isOpen }: HighlightProps) {
  const styles = useStyles(createStyles)
  const opacity = useMovingNumber(
    Number(isOpen) * HIGHLIGHT_OPACITY,
    HIGHLIGHT_MILLISECONDS,
  )

  return <Animated.View style={[styles.highlight, { opacity }]} />
}

// The less sure the words are, the further the thread has come apart.
export function Thread({ confidence, direction }: ThreadProps) {
  switch (confidence) {
    case 'sure':
      return null

    case 'likely':
      return <WholeThread direction={direction} />

    case 'unsure':
      return <Strands direction={direction} weave={DASHES} />

    case 'guess':
      return <Strands direction={direction} weave={DOTS} />
  }
}

interface WholeThreadProps {
  direction: ThreadDirection
}

function WholeThread({ direction }: WholeThreadProps) {
  const styles = useStyles(createStyles)
  const drawing = useMovingNumber(1, DRAW_MILLISECONDS, 0)
  const drawnShare = drawing.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  })

  if (direction == 'vertical') {
    return (
      <Animated.View style={[styles.wholeVertical, { height: drawnShare }]} />
    )
  }

  return (
    <Animated.View style={[styles.wholeHorizontal, { width: drawnShare }]} />
  )
}

function Strands({ weave, direction }: StrandsProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const [length, setLength] = useState(0)
  const strands = placeStrands(length, weave)

  function rememberLength(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setLength(Math.max(width, height))
  }

  function renderStrand(strand: Strand) {
    if (direction == 'vertical') {
      return (
        <Rect
          fill={design.primaryInk}
          height={strand.length}
          key={strand.start}
          rx={weave.thickness / 2}
          width={weave.thickness}
          x={0}
          y={strand.start}
        />
      )
    }

    return (
      <Rect
        fill={design.primaryInk}
        height={weave.thickness}
        key={strand.start}
        rx={weave.thickness / 2}
        width={strand.length}
        x={strand.start}
        y={0}
      />
    )
  }

  return (
    <View onLayout={rememberLength} style={styles.strands}>
      <Svg height="100%" style={StyleSheet.absoluteFill} width="100%">
        {strands.map(renderStrand)}
      </Svg>
    </View>
  )
}

export function useMovingNumber(
  goal: number,
  milliseconds: number,
  start = goal,
) {
  const timeScale = useTimeScale()
  const movingNumber = useAnimatedValue(start)

  useEffect(
    function moveToGoal() {
      const move = Animated.timing(movingNumber, {
        toValue: goal,
        duration: milliseconds * timeScale,
        easing: Easing.out(Easing.cubic),
        // A width, a height and words inside a text cannot move on it.
        useNativeDriver: false,
      })

      move.start()

      return function stopMove() {
        move.stop()
      }
    },
    [goal, milliseconds, movingNumber, timeScale],
  )

  return movingNumber
}

export function readConfidence(
  part: ConfidencePart | null | undefined,
): Confidence {
  return part?.confidence ?? 'sure'
}

// The space at the end of a line hangs over the edge and gets no thread.
export function splitLinesIntoPieces(
  lineTexts: readonly string[],
  parts: readonly ConfidencePart[],
): TextPiece[][] {
  const piecesByLine: TextPiece[][] = []
  let lineStart = 0

  for (const lineText of lineTexts) {
    const pieces: TextPiece[] = []
    const lineEnd = lineStart + lineText.trimEnd().length
    let partStart = 0

    for (const [partIndex, part] of parts.entries()) {
      const partEnd = partStart + part.text.length
      const pieceStart = Math.max(partStart, lineStart)
      const pieceEnd = Math.min(partEnd, lineEnd)

      if (pieceStart < pieceEnd) {
        const text = lineText.slice(
          pieceStart - lineStart,
          pieceEnd - lineStart,
        )

        pieces.push({ text, partIndex })
      }

      partStart = partEnd
    }

    piecesByLine.push(pieces)
    lineStart = lineStart + lineText.length
  }

  return piecesByLine
}

// The gaps give way a little, so a thread begins and ends with a whole strand.
export function placeStrands(threadLength: number, weave: Weave): Strand[] {
  if (threadLength <= 0) {
    return []
  }

  const wantedCount = (threadLength + weave.gap) / (weave.strand + weave.gap)
  const strandCount = Math.round(wantedCount)

  if (strandCount < 2) {
    return [{ start: 0, length: threadLength }]
  }

  const strandDistance = (threadLength - weave.strand) / (strandCount - 1)

  return Array.from({ length: strandCount }, function place(_, strandIndex) {
    return { start: strandIndex * strandDistance, length: weave.strand }
  })
}

// Words begin where their language begins, also inside an app that reads the
// other way. The first letter decides, as in a browser.
export function readTextDirection(text: string): Direction {
  for (const character of text) {
    if (character >= FIRST_HEBREW && character <= LAST_ARABIC) {
      return 'rtl'
    }

    if (character.toLowerCase() != character.toUpperCase()) {
      return 'ltr'
    }
  }

  return 'ltr'
}

const DASHES = { strand: 6, gap: 3.5, thickness: 1.5 }
const DOTS = { strand: 2, gap: 5, thickness: 2 }
const WHOLE_THICKNESS = 1
const THREAD_SPACE = 2

// A thin veil of the text's own color shows on any background, a chat bubble too.
const HIGHLIGHT_OPACITY = 0.09

const SHOW_MILLISECONDS = 200
const HIGHLIGHT_MILLISECONDS = 160
const DRAW_MILLISECONDS = 420

const HARD_SPACE = '\u00A0'
const FIRST_HEBREW = '\u0590'
const LAST_ARABIC = '\u08FF'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    line: {
      position: 'absolute',
      start: 0,
      end: 0,
      flexDirection: 'row',
    },
    unseen: {
      color: design.transparent,
      userSelect: 'none',
    },
    underline: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      height: THREAD_SPACE,
    },
    highlight: {
      position: 'absolute',
      top: 0,
      bottom: -3,
      start: -3,
      end: -3,
      borderRadius: 5,
      borderCurve: 'continuous',
      backgroundColor: design.foreground,
    },
    strands: {
      flex: 1,
    },
    wholeHorizontal: {
      height: WHOLE_THICKNESS,
      backgroundColor: design.primaryInk,
    },
    wholeVertical: {
      width: WHOLE_THICKNESS,
      backgroundColor: design.primaryInk,
    },
  })

  return styles
}

prepareStyles(createStyles)
