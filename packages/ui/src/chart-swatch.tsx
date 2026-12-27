import { View, type ViewStyle } from 'react-native'

import type { Theme } from './theme'
import { useTheme } from './theme-provider'

interface ChartSwatchProps {
  seriesIndex: number
}

const SWATCH_SIDE = 8

export const BAR_OUTLINE = 2

// The small square that says which series a name belongs to.
export function ChartSwatch({ seriesIndex }: ChartSwatchProps) {
  const theme = useTheme()

  return <View style={describeSwatch(seriesIndex, theme)} />
}

function describeSwatch(seriesIndex: number, theme: Theme): ViewStyle {
  const color = readSeriesColor(seriesIndex, theme)
  const square = { width: SWATCH_SIDE, height: SWATCH_SIDE }

  if (isHollowSeries(seriesIndex)) {
    return {
      ...square,
      backgroundColor: theme.background,
      borderColor: color,
      borderWidth: BAR_OUTLINE,
    }
  }

  return { ...square, backgroundColor: color }
}

export function readSeriesColor(seriesIndex: number, theme: Theme): string {
  const colors = [
    theme.primaryInk,
    theme.mutedForeground,
    theme.foreground,
    theme.ring,
  ]

  return colors[seriesIndex % colors.length] ?? theme.primaryInk
}

// Every second series is outlined, so two series never differ by colour alone.
export function isHollowSeries(seriesIndex: number): boolean {
  return seriesIndex % 2 == 1
}

// A dash pattern of "0" draws a solid line.
export function readLineDash(seriesIndex: number): string {
  const lineDashes = ['0', '6 4', '2 4', '10 4']

  return lineDashes[seriesIndex % lineDashes.length] ?? '0'
}
