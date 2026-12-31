import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import type { PlotSize } from '../chart/scale'
import {
  type LivePoint,
  type LiveRuler,
  type LiveTile,
  listGaps,
  listTilePoints,
  listTiles,
  nameTilePoints,
  readStripPlace,
  TILE_WIDTH,
  writeTilePaths,
} from './line'

interface LiveStripProps {
  points: readonly LivePoint[]
  startTime: number
  endTime: number
  originTile: number
  ruler: LiveRuler
  size: PlotSize
  color: string
  gapLabel: string
  // The whole strip is turned around, so its words are turned back.
  isMirrored: boolean
}

interface TileDrawingProps {
  // The same name means the same points.
  pointsName: string
  points: readonly LivePoint[]
  tile: LiveTile
  ruler: LiveRuler
  size: PlotSize
  color: string
  left: number
  lineWidth: number
}

const LINE_WIDTH = 2
const DENSE_LINE_WIDTH = 1
const DENSE_POINTS_PER_COLUMN = 3
const AREA_OVERLAP = 1
export const AREA_STRENGTH = 0.09
const NARROWEST_GAP_WITH_LABEL = 64

// Where every column has many values, a thick line would be a block.
export function pickLineWidth(pointsPerColumn: number): number {
  if (pointsPerColumn > DENSE_POINTS_PER_COLUMN) {
    return DENSE_LINE_WIDTH
  }

  return LINE_WIDTH
}

// Everything that was measured, side by side like a strip of paper. It only has
// to be pushed along, never drawn again.
export function LiveStrip({
  points,
  startTime,
  endTime,
  originTile,
  ruler,
  size,
  color,
  gapLabel,
  isMirrored,
}: LiveStripProps) {
  const styles = useStyles(createStyles)
  const tiles = listTiles(startTime, endTime, ruler)
  const firstTile = tiles.at(0)
  const lastTile = tiles.at(-1)
  let shownPoints = points

  if (firstTile != null && lastTile != null) {
    shownPoints = listTilePoints(points, {
      ...firstTile,
      endTime: lastTile.endTime,
    })
  }

  const pointsPerColumn = shownPoints.length / (tiles.length * TILE_WIDTH)
  const lineWidth = pickLineWidth(pointsPerColumn)

  const drawings = tiles.map(function describeTile(tile) {
    const tilePoints = listTilePoints(shownPoints, tile)

    return {
      color,
      left: (tile.tileIndex - originTile) * TILE_WIDTH,
      lineWidth,
      points: tilePoints,
      pointsName: nameTilePoints(tilePoints),
      ruler,
      size,
      tile,
    }
  })

  return (
    <>
      {listGaps(shownPoints, ruler.gapAfter).map(function showGap(gap) {
        const left = readStripPlace(gap.startTime, originTile, ruler)
        const width = readStripPlace(gap.endTime, originTile, ruler) - left

        return (
          <View key={gap.startTime} style={[styles.gap, { left, width }]}>
            {width >= NARROWEST_GAP_WITH_LABEL && (
              <Text
                numberOfLines={1}
                style={[styles.gapLabel, isMirrored && styles.turnedBack]}
              >
                {gapLabel}
              </Text>
            )}
          </View>
        )
      })}

      {/* All areas together are one pale layer, so where two of them meet
          nothing is seen. */}
      <View style={styles.areas}>
        {drawings.map(function drawArea(drawing) {
          return <TileArea key={drawing.tile.tileIndex} {...drawing} />
        })}
      </View>

      {drawings.map(function drawLine(drawing) {
        return <TileLine key={drawing.tile.tileIndex} {...drawing} />
      })}
    </>
  )
}

const TileArea = memo(function TileArea({
  points,
  tile,
  ruler,
  size,
  color,
  left,
}: TileDrawingProps) {
  const styles = useStyles(createStyles)
  const { area } = writeTilePaths({ points, tile, ruler, size })

  return (
    <View style={[styles.tile, styles.areaTile, { left, height: size.height }]}>
      <Svg height={size.height} width={TILE_WIDTH + AREA_OVERLAP}>
        <Path d={area} fill={color} />
      </Svg>
    </View>
  )
}, isSameTile)

const TileLine = memo(function TileLine({
  points,
  tile,
  ruler,
  size,
  color,
  left,
  lineWidth,
}: TileDrawingProps) {
  const styles = useStyles(createStyles)
  const { line } = writeTilePaths({ points, tile, ruler, size })

  return (
    <View style={[styles.tile, { left, height: size.height }]}>
      <Svg height={size.height} width={TILE_WIDTH}>
        <Path
          d={line}
          fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={lineWidth}
        />
      </Svg>
    </View>
  )
}, isSameTile)

function isSameTile(before: TileDrawingProps, now: TileDrawingProps): boolean {
  return (
    before.pointsName == now.pointsName &&
    before.tile.tileIndex == now.tile.tileIndex &&
    before.left == now.left &&
    before.color == now.color &&
    before.lineWidth == now.lineWidth &&
    before.size.peak == now.size.peak &&
    before.size.floor == now.size.floor &&
    before.size.height == now.size.height &&
    before.ruler.plotWidth == now.ruler.plotWidth &&
    before.ruler.span == now.ruler.span &&
    before.ruler.gapAfter == now.ruler.gapAfter
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    tile: {
      position: 'absolute',
      top: 0,
      width: TILE_WIDTH,
      overflow: 'hidden',
    },
    areas: {
      position: 'absolute',
      left: 0,
      top: 0,
      width: 1,
      opacity: AREA_STRENGTH,
    },
    areaTile: {
      width: TILE_WIDTH + AREA_OVERLAP,
    },
    gap: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.accent,
    },
    gapLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
    },
    turnedBack: {
      transform: [{ scaleX: -1 }],
    },
  })

  return styles
}

prepareStyles(createStyles)
