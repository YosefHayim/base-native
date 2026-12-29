import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, type TextStyle, View } from 'react-native'

import { CrossFade } from './cross-fade'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { readTextDirection } from './moving-number-text'
import { Text } from './text'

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
  // Where the room is limited: a longer amount is written smaller.
  mostFullSizeLetters?: number
}

// The numbers of the part of a chart that somebody pressed.
export function ChartDetails({ name, note, figures }: ChartDetailsProps) {
  const looks = useLooks(describeLooks)

  const writtenFigures = figures.map(function writeFigure({ figure, label }) {
    return `${figure} ${label}`
  })

  const contentName = [name, note, ...writtenFigures].join(', ')

  return (
    <View accessibilityLiveRegion="polite" style={looks.frame}>
      <CrossFade name={contentName}>
        <View style={looks.details}>
          <Text style={looks.name}>{name}</Text>

          {note != null && <Text style={looks.quiet}>{note}</Text>}

          <View style={looks.figures}>
            {figures.map(function showFigure({ figure, label }) {
              return (
                <View key={label} style={looks.figureColumn}>
                  <ChartAmount
                    mostFullSizeLetters={MOST_LARGE_LETTERS}
                    style={looks.figure}
                  >
                    {figure}
                  </ChartAmount>
                  <Text style={looks.quiet}>{label}</Text>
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
  mostFullSizeLetters = children.length,
}: ChartAmountProps) {
  const usualSize = StyleSheet.flatten(style)?.fontSize
  let fontSize = usualSize

  const isTooLong = children.length > mostFullSizeLetters

  // On the web, Expo also allows a size such as "1rem".
  if (typeof usualSize == 'number' && isTooLong) {
    fontSize = (usualSize * mostFullSizeLetters) / children.length
  }

  return (
    <Text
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

interface ChartEmptyProps {
  children: ReactNode
}

// Takes the place of the drawing, so nothing jumps when the numbers arrive.
export function ChartEmpty({ children }: ChartEmptyProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.empty}>
      <Text style={looks.emptyLine}>{children}</Text>
    </View>
  )
}

// So many large letters fit in half of a chart on a phone.
export const MOST_LARGE_LETTERS = 11
const EMPTY_HEIGHT = 160

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      gap: 12,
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

  return looks
}

prepareLooks(describeLooks)
