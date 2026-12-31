import { Platform, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { type PlotSize, readAmountY } from './chart-scale'
import {
  type LivePoint,
  type LiveRuler,
  listTilePoints,
  writeTilePaths,
} from './live-chart-line'
import { AREA_STRENGTH, pickLineWidth } from './live-chart-strip'

interface LiveFirstPlotProps {
  points: readonly LivePoint[]
  endTime: number
  ruler: LiveRuler
  size: PlotSize
  color: string
  dotSize: number
  isMirrored: boolean
}

// About as wide as on a phone, which decides how many values a line can show.
const DRAWN_WIDTH = 240

// The whole line in one drawing, stretched to its place. It stands there until
// the width is known and the strip that slides can take over.
export function LiveFirstPlot({
  points,
  endTime,
  ruler,
  size,
  color,
  dotSize,
  isMirrored,
}: LiveFirstPlotProps) {
  const drawnRuler = { ...ruler, plotWidth: DRAWN_WIDTH }
  const wholeWindow = {
    tileIndex: 0,
    startTime: endTime - ruler.span,
    endTime,
  }
  const shownPoints = listTilePoints(points, wholeWindow)
  const { line, area } = writeTilePaths({
    points: shownPoints,
    tile: wholeWindow,
    ruler: drawnRuler,
    size,
  })
  const lastValue = points.at(-1)?.value

  return (
    <View
      aria-hidden={true}
      dir="ltr"
      style={[
        StyleSheet.absoluteFill,
        Platform.OS != 'web' && FROM_THE_LEFT,
        isMirrored && styles.mirrored,
      ]}
    >
      <Svg
        height={size.height}
        preserveAspectRatio="none"
        viewBox={`0 0 ${DRAWN_WIDTH} ${size.height}`}
        width="100%"
      >
        <Path d={area} fill={color} fillOpacity={AREA_STRENGTH} />
        <Path
          d={line}
          fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={pickLineWidth(shownPoints.length / DRAWN_WIDTH)}
          vectorEffect="non-scaling-stroke"
        />
      </Svg>

      {lastValue != null && (
        <View
          style={[
            styles.dot,
            {
              top: readAmountY(lastValue, size) - dotSize / 2,
              right: -dotSize / 2,
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: color,
            },
          ]}
        />
      )}
    </View>
  )
}

// Only for phones. The web reads the direction from dir, and refuses this style.
const FROM_THE_LEFT: ViewStyle = { direction: 'ltr' }

const styles = StyleSheet.create({
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
  dot: {
    position: 'absolute',
  },
})
