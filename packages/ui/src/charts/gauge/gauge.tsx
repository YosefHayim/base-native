import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { readAreaColor, readAreaStep } from './drawing'
import {
  GaugeFace,
  GaugeMeter,
  type GaugeProps,
  type GaugeSize,
  type GaugeState,
  GaugeValue,
  placeReading,
  useGauge,
} from './parts'

export type { GaugeArea, GaugeLayout, GaugeVariant } from './dial'
export type { GaugeMark, GaugeSize } from './parts'

// The numbers at the ends of a whole dial reach lower than its ring.
const SIZES = {
  sm: { width: 92, thickness: 20, hasNumbers: false, dialFoot: 3 },
  md: { width: 236, thickness: 15, hasNumbers: true, dialFoot: 17 },
  lg: { width: 312, thickness: 14, hasNumbers: true, dialFoot: 14 },
}

const NUMBER_ROOM = 20
const NUMBER_DISTANCE = 11
const NUMBER_BOX = { width: 56, height: 16 }
// Below a half dial, for the hub and the numbers at both ends.
const HALF_FOOT = 20
// How high the top of the value stands in a filled half dial.
const VALUE_TOP = 0.66
// The value of a dial stands in its middle, with air on both sides.
const VALUE_SHARE = 0.86

export function Gauge(settings: GaugeProps) {
  const { size = 'md', numberEffect, style, entrance } = settings
  const styles = useStyles(createStyles)
  const design = useDesign()
  const fullSize = pickValueSize(size, design)
  const gauge = useGauge(settings, {
    ...SIZES[size],
    valueSize: fullSize,
    isSmall: size == 'sm',
    numberRoom: NUMBER_ROOM,
    numberDistance: NUMBER_DISTANCE,
    halfFoot: HALF_FOOT,
    valueTop: VALUE_TOP,
    valueShare: VALUE_SHARE,
  })
  const { isBelow } = gauge

  const reading = (
    <View
      style={[
        styles.reading,
        isBelow == false && styles.readingInside,
        isBelow == false && placeReading(gauge),
        isBelow && styles.readingBelow,
      ]}
    >
      <GaugeValue
        effect={numberEffect}
        gauge={gauge}
        style={[
          styles.value,
          {
            fontSize: gauge.valueSize,
            letterSpacing: gauge.valueSize * -0.028,
            // A smaller long value keeps the line of a short one.
            lineHeight: fullSize + 4,
          },
        ]}
      />

      {size != 'sm' && gauge.caption != null && (
        <Text style={styles.caption}>{gauge.caption}</Text>
      )}
    </View>
  )

  return (
    <Entrance
      preset={entrance}
      style={[styles.outside, { maxWidth: SIZES[size].width }, style]}
    >
      <GaugeMeter gauge={gauge} style={styles.frame}>
        <GaugeFace gauge={gauge} style={styles.dial}>
          {SIZES[size].hasNumbers &&
            gauge.dialNumbers.map(function showNumber(number) {
              const { words, spot } = gauge.placeNumber(number)

              return (
                <Text
                  key={number}
                  numberOfLines={1}
                  style={[styles.number, spot]}
                >
                  {words}
                </Text>
              )
            })}

          {isBelow == false && reading}
        </GaugeFace>

        {isBelow && reading}

        {size != 'sm' && <AreaNames gauge={gauge} />}
      </GaugeMeter>
    </Entrance>
  )
}

// The names in the order of the dial. The one with the value is written darker.
function AreaNames({ gauge }: { gauge: GaugeState }) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { placedAreas, activeArea, mark, formatValue } = gauge

  if (placedAreas.length == 0 && mark == null) {
    return null
  }

  return (
    <View style={styles.names}>
      {placedAreas.map(function showName(area, areaIndex) {
        const swatchColor = {
          backgroundColor: readAreaColor(area, design),
          opacity: readAreaStep(area, areaIndex),
        }

        return (
          <View key={area.name} style={styles.nameGroup}>
            <View style={[styles.swatch, swatchColor]} />
            <Text
              style={[styles.name, area == activeArea && styles.activeName]}
            >
              {area.name}
            </Text>
          </View>
        )
      })}

      {mark != null && (
        <View style={styles.nameGroup}>
          <View style={styles.markSwatch} />
          <Text style={styles.name}>
            {`${mark.name} ${formatValue(mark.value)}`}
          </Text>
        </View>
      )}
    </View>
  )
}

function pickValueSize(size: GaugeSize, design: Design): number {
  switch (size) {
    case 'sm':
      return design.labelSize + 2

    case 'md':
      return design.pageTitleSize

    case 'lg':
      return design.pageTitleSize + 12
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    frame: {
      width: '100%',
      gap: design.actionGap,
    },
    dial: {
      width: '100%',
    },
    number: {
      position: 'absolute',
      width: NUMBER_BOX.width,
      minHeight: NUMBER_BOX.height,
      marginLeft: -NUMBER_BOX.width / 2,
      marginTop: -NUMBER_BOX.height / 2,
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
      fontVariant: ['tabular-nums'],
      lineHeight: NUMBER_BOX.height,
      textAlign: 'center',
    },
    reading: {
      alignItems: 'center',
      gap: 1,
    },
    readingInside: {
      position: 'absolute',
      left: 0,
      right: 0,
    },
    readingBelow: {
      marginTop: -design.captionGap,
    },
    value: {
      color: design.foreground,
      fontWeight: '600',
      textAlign: 'center',
    },
    caption: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    names: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      columnGap: design.actionGap * 2,
      rowGap: design.captionGap,
    },
    nameGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    swatch: {
      width: 12,
      height: 5,
      borderRadius: 2.5,
    },
    markSwatch: {
      width: 2,
      height: 12,
      borderRadius: 1,
      backgroundColor: design.foreground,
    },
    name: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
    },
    activeName: {
      color: design.foreground,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
