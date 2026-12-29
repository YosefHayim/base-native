import { StyleSheet, View } from 'react-native'
import Svg from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import type { FormatValue } from './chart-reading'
import { HeatMark } from './heat-map-marks'
import {
  type HeatScale,
  type HeatValue,
  listLegendValues,
  readHeat,
  readLegendPlace,
} from './heat-map-scale'

interface HeatMapLegendProps {
  scale: HeatScale
  // The value under the finger gets its place on the scale.
  value: HeatValue | undefined
  formatValue: FormatValue
  isRightToLeft: boolean
}

const MARK_SIDE = 16
const POINTER_WIDTH = 8

export function HeatMapLegend({
  scale,
  value,
  formatValue,
  isRightToLeft,
}: HeatMapLegendProps) {
  const looks = useLooks(describeLooks)
  const legendValues = listLegendValues(scale)
  const width = legendValues.length * MARK_SIDE
  const isPointing = value != null

  // The middle of the first mark is the lowest value, the middle of the last
  // one the highest.
  const pointer = { start: MARK_SIDE / 2 - POINTER_WIDTH / 2 }

  if (value != null && legendValues.length > 1) {
    pointer.start += readLegendPlace(value, scale) * (width - MARK_SIDE)
  }

  return (
    <View aria-hidden={true} style={looks.legend}>
      <Text style={looks.end}>{formatValue(scale.lowest)}</Text>

      <View>
        <View style={isRightToLeft && looks.mirrored}>
          <Svg height={MARK_SIDE} width={width}>
            {legendValues.map(function showMark(legendValue, place) {
              return (
                <HeatMark
                  cellHeight={MARK_SIDE}
                  cellWidth={MARK_SIDE}
                  center={{
                    x: MARK_SIDE * (place + 0.5),
                    y: MARK_SIDE / 2,
                  }}
                  heat={readHeat(legendValue, scale)}
                  key={legendValue}
                  strength={1}
                />
              )
            })}
          </Svg>
        </View>

        {isPointing && <View style={[looks.pointer, pointer]} />}
      </View>

      {legendValues.length > 1 && (
        <Text style={looks.end}>{formatValue(scale.highest)}</Text>
      )}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    legend: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: design.actionGap,
    },
    end: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    pointer: {
      position: 'absolute',
      top: MARK_SIDE + 2,
      width: POINTER_WIDTH,
      height: 2,
      borderRadius: 1,
      backgroundColor: design.foreground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
