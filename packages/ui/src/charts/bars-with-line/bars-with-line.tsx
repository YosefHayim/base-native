import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  BarsWithLineField,
  BarsWithLineLabels,
  type BarsWithLineProps,
  BarsWithLineReader,
  type BarsWithLineState,
  useBarsWithLine,
  useBarsWithLineWords,
} from './bars-with-line-parts'
import { LABEL_LINE_HEIGHT, SIDE_COLUMN_WIDTH } from './chart-axis'
import { ChartAmount } from './chart-details'
import { ChartSwatch } from './chart-swatch'

export type { BarsWithLineScale } from './bars-with-line-parts'
export type { BarsWithLineWords } from './bars-with-line-words'

const BARS_HEIGHT = 128
const LINE_HEIGHT = 72
const SHARED_HEIGHT = 176

export function BarsWithLine(settings: BarsWithLineProps) {
  const { label, bars, style, entrance } = settings
  const styles = useStyles(createStyles)
  const words = useBarsWithLineWords(settings.words)

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      {bars.readings.length == 0 && (
        <View accessibilityLabel={label} role="group" style={styles.empty}>
          <Text style={styles.place}>{words.empty}</Text>
        </View>
      )}

      {bars.readings.length > 0 && <BarsWithLineFrame {...settings} />}
    </Entrance>
  )
}

function BarsWithLineFrame(settings: BarsWithLineProps) {
  const styles = useStyles(createStyles)
  const chart = useBarsWithLine(settings)

  return (
    <BarsWithLineReader chart={chart} style={styles.frame}>
      <Text numberOfLines={1} style={styles.place}>
        {chart.shownLabel}
      </Text>

      {chart.scale == 'own' && (
        <>
          <View style={styles.field}>
            <SeriesNumber chart={chart} isLine={true} />
            <BarsWithLineField
              chart={chart}
              height={LINE_HEIGHT}
              shows="line"
              sideColumnWidth={SIDE_COLUMN_WIDTH}
            />
          </View>

          <View style={styles.field}>
            <SeriesNumber chart={chart} isLine={false} />
            <BarsWithLineField
              chart={chart}
              height={BARS_HEIGHT}
              shows="bars"
              sideColumnWidth={SIDE_COLUMN_WIDTH}
            />
          </View>
        </>
      )}

      {chart.scale == 'shared' && (
        <View style={styles.field}>
          <View style={styles.numbers}>
            <SeriesNumber chart={chart} isLine={false} />
            <SeriesNumber chart={chart} isLine={true} />
          </View>
          <BarsWithLineField
            chart={chart}
            height={SHARED_HEIGHT}
            shows="both"
            sideColumnWidth={SIDE_COLUMN_WIDTH}
          />
        </View>
      )}

      <View style={styles.labels}>
        <BarsWithLineLabels chart={chart} sideColumnWidth={SIDE_COLUMN_WIDTH} />
      </View>
    </BarsWithLineReader>
  )
}

// The name, the sign and the number of a series stand right above its drawing.
function SeriesNumber({
  chart,
  isLine,
}: {
  chart: BarsWithLineState
  isLine: boolean
}) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  let name = chart.barName
  let color = chart.barColor
  let written = chart.writtenBar
  let room = chart.width

  if (isLine) {
    name = chart.lineName
    color = chart.lineColor
    written = chart.writtenLine
  }

  // Both numbers stand beside each other.
  if (chart.scale == 'shared') {
    room = (chart.width - design.dialogGap * 2) / 2
  }

  return (
    <View style={styles.number}>
      <View style={styles.nameRow}>
        <ChartSwatch color={color} isLine={isLine} seriesIndex={0} />
        <Text numberOfLines={1} style={styles.name}>
          {name}
        </Text>
      </View>
      <ChartAmount
        mostLetters={chart.mostLetters}
        room={room}
        style={styles.written}
      >
        {written}
      </ChartAmount>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    empty: {
      minHeight: SHARED_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    frame: {
      width: '100%',
      gap: design.dialogGap,
      borderRadius: design.radiusMedium,
    },
    place: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    field: {
      gap: design.captionGap,
    },
    numbers: {
      flexDirection: 'row',
      columnGap: design.dialogGap * 2,
    },
    number: {
      flexShrink: 1,
      alignItems: 'flex-start',
    },
    nameRow: {
      maxWidth: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    name: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    written: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    labels: {
      height: LABEL_LINE_HEIGHT,
      marginStart: SIDE_COLUMN_WIDTH,
      marginTop: design.captionGap - design.dialogGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
