import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Entrance } from '../../motion/entrance/entrance'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import {
  StackedMeterBar,
  StackedMeterGroup,
  StackedMeterLegend,
  type StackedMeterProps,
  useStackedMeter,
} from './parts'

export type { StackedMeterPart } from './rules'

export function StackedMeter(settings: StackedMeterProps) {
  const styles = useStyles(createStyles)
  const meter = useStackedMeter(settings)

  return (
    <Entrance preset={settings.entrance} style={[styles.meter, settings.style]}>
      <StackedMeterGroup meter={meter} style={styles.meter}>
        <View>
          <Text numberOfLines={1} style={styles.top}>
            {meter.topWords}
          </Text>

          <MovingNumber
            style={[styles.big, meter.showsTooMuch && styles.tooFull]}
            usualEffect="roll"
          >
            {meter.bigWords}
          </MovingNumber>
          <Text numberOfLines={1} style={styles.side}>
            {meter.sideWords}
          </Text>
        </View>

        <StackedMeterBar meter={meter} />
        <StackedMeterLegend meter={meter} />
      </StackedMeterGroup>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    meter: {
      width: '100%',
      gap: design.captionGap,
    },
    top: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    big: {
      color: design.foreground,
      fontSize: 26,
      fontWeight: '600',
      letterSpacing: -0.4,
      lineHeight: 34,
      fontVariant: ['tabular-nums'],
    },
    tooFull: {
      color: design.destructiveInk,
    },
    side: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
