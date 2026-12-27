import { StyleSheet, View } from 'react-native'
import { SIDE_COLUMN_WIDTH } from './chart-axis'
import type { FormatValue } from './chart-reading'
import type { ChartSeries } from './chart-scale'
import { ChartSwatch } from './chart-swatch'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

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
  const looks = useLooks(describeLooks)
  const [firstSeries] = series

  return (
    <View style={looks.legend}>
      <Text numberOfLines={1} style={looks.place}>
        {firstSeries?.readings[slot]?.label}
      </Text>

      <View style={looks.names}>
        {series.map(function showSeries(
          { name, color, readings },
          seriesIndex,
        ) {
          const reading = readings[slot]

          return (
            <View key={name} style={looks.oneName}>
              <ChartSwatch color={color} seriesIndex={seriesIndex} />
              <Text numberOfLines={1} style={looks.name}>
                {name}
              </Text>

              {reading != null && (
                <Text numberOfLines={1} style={looks.amount}>
                  {formatValue(reading.amount)}
                </Text>
              )}
            </View>
          )
        })}
      </View>
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    legend: {
      gap: 2,
      marginStart: SIDE_COLUMN_WIDTH,
    },
    place: {
      alignSelf: 'flex-start',
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    names: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: theme.dialogGap,
      rowGap: 2,
    },
    oneName: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.captionGap,
      maxWidth: '100%',
    },
    name: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    amount: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

prepareLooks(describeLooks)
