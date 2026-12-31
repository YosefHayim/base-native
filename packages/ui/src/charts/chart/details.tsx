import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { CrossFade } from '../../motion/cross-fade'
import { readTextDirection } from '../../motion/moving-number/text'
import { Text } from '../../words-and-labels/text/text'

export interface ChartFigure {
  figure: string
  label: string
}

interface ChartDetailsProps {
  name: string
  // What a reader has to know about these numbers.
  note?: string | undefined
  figures: readonly ChartFigure[]
}

interface ChartAmountProps {
  children: string
  style: StyleProp<TextStyle>
  // How wide it may be. Zero until the chart is measured.
  room: number
  // Of the longest amount beside it, so all of them are equally large.
  mostLetters?: number
}

// The numbers of the part of a chart that somebody pressed.
export function ChartDetails({ name, note, figures }: ChartDetailsProps) {
  const styles = useStyles(createStyles)
  const [width, setWidth] = useState(0)

  const writtenFigures = figures.map(function writeFigure({ figure, label }) {
    return `${figure} ${label}`
  })

  const contentName = [name, note, ...writtenFigures].join(', ')
  const roomForGaps = FIGURE_GAP * (figures.length - 1)

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View
      accessibilityLiveRegion="polite"
      onLayout={measureWidth}
      style={styles.frame}
    >
      <CrossFade name={contentName}>
        <View style={styles.details}>
          <Text style={styles.name}>{name}</Text>

          {note != null && <Text style={styles.quiet}>{note}</Text>}

          <View style={styles.figures}>
            {figures.map(function showFigure({ figure, label }) {
              return (
                <View key={label} style={styles.figureColumn}>
                  <ChartAmount
                    room={(width - roomForGaps) / figures.length}
                    style={styles.figure}
                  >
                    {figure}
                  </ChartAmount>
                  <Text style={styles.quiet}>{label}</Text>
                </View>
              )
            })}
          </View>
        </View>
      </CrossFade>
    </View>
  )
}

// A number that is cut off is wrong, so a long one gets smaller instead. Right
// to left, "-120" would otherwise be shown as "120-".
export function ChartAmount({
  children,
  style,
  room,
  mostLetters = children.length,
}: ChartAmountProps) {
  let fontSize = StyleSheet.flatten(style)?.fontSize
  const largestSize = room / (mostLetters * DIGIT_SHARE)

  // On the web, Expo also allows a size such as "1rem".
  if (typeof fontSize == 'number' && room > 0) {
    fontSize = Math.min(fontSize, largestSize)
  }

  return (
    <Text
      // The phone measures the letters itself, also when they are enlarged.
      adjustsFontSizeToFit={true}
      numberOfLines={1}
      style={[
        style,
        { writingDirection: readTextDirection(children) },
        fontSize != null && { fontSize },
      ]}
    >
      {children}
    </Text>
  )
}

export function countMostLetters(amounts: readonly string[]): number {
  let mostLetters = 0

  for (const amount of amounts) {
    mostLetters = Math.max(mostLetters, amount.length)
  }

  return mostLetters
}

interface ChartEmptyProps {
  children: ReactNode
}

// Takes the place of the drawing, so nothing jumps when the numbers arrive.
export function ChartEmpty({ children }: ChartEmptyProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.empty}>
      <Text style={styles.emptyLine}>{children}</Text>
    </View>
  )
}

// The width of a digit, as a share of the size of its letters.
const DIGIT_SHARE = 0.61
const FIGURE_GAP = 12
const EMPTY_HEIGHT = 160

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      paddingTop: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: design.border,
    },
    details: {
      gap: 4,
    },
    name: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    figures: {
      flexDirection: 'row',
      gap: FIGURE_GAP,
      paddingTop: 6,
    },
    figureColumn: {
      flex: 1,
      minWidth: 0,
      alignItems: 'flex-start',
    },
    figure: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 16,
    },
    empty: {
      width: '100%',
      minHeight: EMPTY_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    emptyLine: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
