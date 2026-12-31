import { StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import { writeKnownAmount } from '../chart/amounts'
import { SIDE_COLUMN_WIDTH } from '../chart/axis'
import type { FormatValue } from '../chart/reading'
import type { ChartSeries } from '../chart/scale'
import { ChartSwatch } from '../chart/swatch'

interface GroupedBarsLegendProps {
  series: readonly ChartSeries[]
  // The place whose amounts are written behind the names.
  slot: number
  formatValue: FormatValue
}

// The names and the amounts in one row above the plot, so nothing has to
// cover the bars while somebody reads.
export function GroupedBarsLegend({
  series,
  slot,
  formatValue,
}: GroupedBarsLegendProps) {
  const styles = useStyles(createStyles)
  const [firstSeries] = series

  return (
    <View style={styles.legend}>
      <Text numberOfLines={1} style={styles.place}>
        {firstSeries?.readings[slot]?.label}
      </Text>

      <View style={styles.names}>
        {series.map(function showSeries(
          { name, color, readings },
          seriesIndex,
        ) {
          const reading = readings[slot]

          return (
            <View key={name} style={styles.oneName}>
              <ChartSwatch color={color} seriesIndex={seriesIndex} />
              <Text numberOfLines={1} style={styles.name}>
                {name}
              </Text>

              {reading != null && (
                <Text numberOfLines={1} style={styles.amount}>
                  {writeKnownAmount(reading.amount, formatValue)}
                </Text>
              )}
            </View>
          )
        })}
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    legend: {
      gap: 2,
      marginStart: SIDE_COLUMN_WIDTH,
    },
    place: {
      alignSelf: 'flex-start',
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    names: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.dialogGap,
      rowGap: 2,
    },
    oneName: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      maxWidth: '100%',
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    amount: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
