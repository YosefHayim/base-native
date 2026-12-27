import { Card, CardTitle } from 'base-native/card'
import { ChartBars } from 'base-native/chart'
import { Text } from 'base-native/text'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/pottery-studio.json'

export function SeatsWeek() {
  const looks = useLooks(describeLooks)

  return (
    <Card entrance="none">
      <CardTitle>{copy.seatsTitle}</CardTitle>

      <View style={looks.total}>
        <Text style={looks.amount}>{copy.seatsAmount}</Text>
        <Text style={looks.change}>{copy.seatsChange}</Text>
      </View>

      <ChartBars entrance="none" series={copy.seatsWeeks} />
    </Card>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    total: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: theme.actionGap,
    },
    amount: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
      fontVariant: ['tabular-nums'],
    },
    change: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
  })

  return looks
}

prepareLooks(describeLooks)
