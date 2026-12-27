import type { ChartType } from './chart-scale'
import type { Theme } from './theme'

// How the bars, dots and squares of one series are filled.
export type SeriesForm = 'solid' | 'hollow' | 'soft' | 'striped'

const SERIES_FORMS: readonly SeriesForm[] = [
  'solid',
  'hollow',
  'soft',
  'striped',
]

export const SOFT_STRENGTH = 0.32

// Round ends make every dash 2 points longer, so 0.1 is a dot. "0" is a line
// without a break.
const LINE_DASHES = ['0', '6 6', '0.1 5', '12 6 0.1 6']

// Four series never look alike, also without seeing any color.
export function readSeriesForm(seriesIndex: number): SeriesForm {
  return SERIES_FORMS[seriesIndex % SERIES_FORMS.length] ?? 'solid'
}

export function readLineDash(seriesIndex: number): string {
  return LINE_DASHES[seriesIndex % LINE_DASHES.length] ?? '0'
}

// The color that the app gave this series, or one of the theme.
export function readSeriesColor(
  seriesIndex: number,
  theme: Theme,
  ownColor?: string,
): string {
  const colors = [
    theme.primaryInk,
    theme.mutedForeground,
    theme.foreground,
    theme.mutedForeground,
  ]

  return ownColor ?? colors[seriesIndex % colors.length] ?? theme.primaryInk
}

export function isDrawnAsLine(type: ChartType): boolean {
  return type == 'line' || type == 'area' || type == 'steps'
}
