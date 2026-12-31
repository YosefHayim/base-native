import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { keepKnownAmounts } from '../charts/chart-amounts'
import type { ChartType, PlotSize } from '../charts/chart-scale'
import { ChartShape } from '../charts/chart-shape'
import { CHANGE_MILLISECONDS } from '../hooks/use-glide'
import { CrossFade } from '../motion/cross-fade'

export type MetricChartType = Exclude<ChartType, 'stacked'>

interface MetricDrawingProps {
  amounts: readonly number[]
  type: MetricChartType
  label: string
}

interface DrawnMetric {
  drawing: number
  pointCount: number
  type: MetricChartType
}

const SIZE: PlotSize = { width: 96, height: 40, pad: 3, peak: 1 }

// The lowest bar keeps this share of the height, so it can be seen.
const LOWEST_BAR = 0.2

export function MetricDrawing({ amounts, type, label }: MetricDrawingProps) {
  const pointCount = amounts.length
  const [drawn, setDrawn] = useState<DrawnMetric>({
    drawing: 1,
    pointCount,
    type,
  })
  let { drawing } = drawn

  if (drawn.pointCount != pointCount || drawn.type != type) {
    if (canMoveInto(drawn, { pointCount, type }) == false) {
      drawing += 1
    }

    setDrawn({ drawing, pointCount, type })
  }

  return (
    <View accessibilityLabel={label} role="img" style={styles.drawing}>
      <CrossFade milliseconds={CHANGE_MILLISECONDS} name={String(drawing)}>
        <ChartShape
          amounts={[readShares(amounts, type)]}
          drawsIn={drawing == 1}
          isSmall={true}
          size={SIZE}
          type={type}
        />
      </CrossFade>
    </View>
  )
}

// A line can become any other line. Bars and dots only move one by one, so
// another number of them cross-fades.
function canMoveInto(
  drawn: Omit<DrawnMetric, 'drawing'>,
  next: Omit<DrawnMetric, 'drawing'>,
): boolean {
  if (drawn.pointCount == next.pointCount) {
    return true
  }

  return isLine(drawn.type) && isLine(next.type)
}

function isLine(type: MetricChartType): boolean {
  return type == 'line' || type == 'area'
}

// The drawing is too small for a scale, so it shows the lowest amount at the
// bottom and the highest at the top.
export function readShares(
  amounts: readonly number[],
  type: MetricChartType,
): number[] {
  const knownAmounts = keepKnownAmounts(amounts)
  const lowest = Math.min(...knownAmounts)
  const span = Math.max(...knownAmounts) - lowest

  return amounts.map(function readShare(amount) {
    if (Number.isFinite(amount) == false) {
      return Number.NaN
    }

    if (span == 0) {
      return 0.5
    }

    const share = (amount - lowest) / span

    if (type == 'bars') {
      return LOWEST_BAR + share * (1 - LOWEST_BAR)
    }

    return share
  })
}

const styles = StyleSheet.create({
  drawing: {
    width: SIZE.width,
    height: SIZE.height,
    flexShrink: 0,
  },
})
