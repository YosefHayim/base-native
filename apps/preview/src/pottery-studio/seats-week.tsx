import { Card, CardTitle } from 'base-native/card'
import { ChartBars } from 'base-native/chart'
import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { Text } from 'base-native/text'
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    total: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: design.actionGap,
    },
    amount: {
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
      fontVariant: ['tabular-nums'],
    },
    change: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return looks
}

prepareLooks(describeLooks)
