import { StyleSheet, View } from 'react-native'
import { Card, CardTitle } from 'touchmade/card'
import { ChartBars } from 'touchmade/chart'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Text } from 'touchmade/text'

import copy from '@/copy/pottery-studio.json'

export function SeatsWeek() {
  const styles = useStyles(createStyles)

  return (
    <Card entrance="none">
      <CardTitle>{copy.seatsTitle}</CardTitle>

      <View style={styles.total}>
        <Text style={styles.amount}>{copy.seatsAmount}</Text>
        <Text style={styles.change}>{copy.seatsChange}</Text>
      </View>

      <ChartBars entrance="none" series={copy.seatsWeeks} />
    </Card>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
