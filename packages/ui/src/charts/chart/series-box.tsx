import { G, Line, Rect } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { type DrawnBox, pickOutline } from './chart-boxes'
import { readSeriesForm, SOFT_STRENGTH } from './chart-series-look'

interface SeriesBoxProps {
  box: DrawnBox
  seriesIndex: number
  color: string
}

// One bar of a series. Drawn inside its box, so bars of every form have the
// same size.
export function SeriesBox({ box, seriesIndex, color }: SeriesBoxProps) {
  const design = useDesign()
  const form = readSeriesForm(seriesIndex)
  const { x, y, width, height } = box

  if (width <= 0 || height <= 0) {
    return null
  }

  if (form == 'solid') {
    return <Rect fill={color} height={height} width={width} x={x} y={y} />
  }

  const outline = pickOutline(box)

  return (
    <G>
      <Rect
        fill={design.background}
        height={height - outline}
        stroke={color}
        strokeWidth={outline}
        width={width - outline}
        x={x + outline / 2}
        y={y + outline / 2}
      />

      {form == 'soft' && (
        <Rect
          fill={color}
          fillOpacity={SOFT_STRENGTH}
          height={height - outline * 2}
          width={width - outline * 2}
          x={x + outline}
          y={y + outline}
        />
      )}

      {/* One wide dashed line. It starts at the lower end, so the stripes stand
      still while the bar grows. */}
      {form == 'striped' && (
        <Line
          stroke={color}
          strokeDasharray="2 3"
          strokeDashoffset={2}
          strokeWidth={width - outline * 2}
          x1={x + width / 2}
          x2={x + width / 2}
          y1={y + height - outline}
          y2={y + outline}
        />
      )}
    </G>
  )
}
