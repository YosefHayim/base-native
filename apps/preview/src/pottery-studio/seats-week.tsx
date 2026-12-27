import { StyleSheet, View } from 'react-native'
import { Card, CardTitle } from 'touchmade/card'
import { ChartBars } from 'touchmade/chart'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'
import { Text } from 'touchmade/text'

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
