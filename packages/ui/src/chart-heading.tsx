import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Text } from './text'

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
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.heading}>
      <Text numberOfLines={1} style={looks.place}>
        {place}
      </Text>
      <Text numberOfLines={1} style={looks.mainFigure}>
        {mainFigure}
      </Text>

      <View style={looks.figures}>
        {figures.map(function showFigure({ name, written, mark }) {
          return (
            <View key={name} style={[looks.figure, isInPairs && looks.half]}>
              <View style={looks.nameRow}>
                {mark}
                <Text numberOfLines={1} style={looks.name}>
                  {name}
                </Text>
              </View>
              <Text numberOfLines={1} style={looks.written}>
                {written}
              </Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      // A minus stays in front of its number, also from right to left.
      writingDirection: 'ltr',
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
      writingDirection: 'ltr',
    },
  })

  return looks
}

prepareLooks(describeLooks)
