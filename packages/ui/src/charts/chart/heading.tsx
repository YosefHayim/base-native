import { type ReactNode, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import { ChartAmount, countMostLetters } from './details'

export interface HeadingFigure {
  name: string
  written: string
  // How the drawing shows this number, such as a small square.
  mark?: ReactNode
}

interface ChartHeadingProps {
  // The place that is being read.
  place: string
  mainFigure: string
  figures: readonly HeadingFigure[]
  // Two rows of two, when the figures do not fit beside each other.
  isInPairs?: boolean
}

// The numbers of the place under the finger. They stand above the drawing,
// where no finger covers them.
export function ChartHeading({
  place,
  mainFigure,
  figures,
  isInPairs = false,
}: ChartHeadingProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const [width, setWidth] = useState(0)
  let roomForFigure = width

  if (isInPairs) {
    roomForFigure = (width - design.dialogGap) / 2
  }

  const mostLetters = countMostLetters(
    figures.map(function readWritten({ written }) {
      return written
    }),
  )

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View onLayout={measureWidth} style={styles.heading}>
      <Text numberOfLines={1} style={styles.place}>
        {place}
      </Text>
      <ChartAmount room={width} style={styles.mainFigure}>
        {mainFigure}
      </ChartAmount>

      <View style={styles.figures}>
        {figures.map(function showFigure({ name, written, mark }) {
          return (
            <View key={name} style={[styles.figure, isInPairs && styles.half]}>
              <View style={styles.nameRow}>
                {mark}
                <Text numberOfLines={1} style={styles.name}>
                  {name}
                </Text>
              </View>
              <ChartAmount
                mostLetters={mostLetters}
                room={roomForFigure}
                style={styles.written}
              >
                {written}
              </ChartAmount>
            </View>
          )
        })}
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    heading: {
      gap: 2,
      alignItems: 'flex-start',
    },
    place: {
      maxWidth: '100%',
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    mainFigure: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.6,
    },
    figures: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.dialogGap,
      rowGap: design.captionGap,
      marginTop: design.captionGap,
    },
    figure: {
      maxWidth: '100%',
      gap: 1,
      alignItems: 'flex-start',
    },
    // Two of them and their gap fill a row.
    half: {
      flexBasis: '40%',
      flexGrow: 1,
    },
    nameRow: {
      maxWidth: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    name: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
    },
    written: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
