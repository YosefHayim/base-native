import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg'

import { useDesign } from '../../design/design-provider'

interface StarGlyphProps {
  color: string
  edgeColor?: string
  side: number
}

export interface RatingStarProps {
  color: string
  // 'none' for a star without an edge.
  edgeColor: string
  // From 0, empty, to 1, full.
  fill: number
  side: number
  isRightToLeft: boolean
}

function StarGlyph({ color, edgeColor = 'none', side }: StarGlyphProps) {
  return (
    <Svg height={side} viewBox={STAR_VIEW_BOX} width={side}>
      <Path
        d={STAR_PATH}
        fill={color}
        stroke={edgeColor}
        strokeLinejoin="round"
        strokeWidth={EDGE_WIDTH}
      />
    </Svg>
  )
}

export function RatingStar({
  color,
  edgeColor,
  fill,
  side,
  isRightToLeft,
}: RatingStarProps) {
  const design = useDesign()
  const rawClipId = useId()

  if (fill == 0) {
    return <StarGlyph color={design.switchTrack} side={side} />
  }

  if (fill == 1) {
    return <StarGlyph color={color} edgeColor={edgeColor} side={side} />
  }

  const clipId = `star-${rawClipId}`.replaceAll(':', '')
  const filledWidth = STAR_VIEW_BOX_SIDE * fill
  let filledFrom = 0

  if (isRightToLeft) {
    filledFrom = STAR_VIEW_BOX_SIDE - filledWidth
  }

  return (
    <View style={{ width: side, height: side }}>
      <StarGlyph color={design.switchTrack} side={side} />
      <View style={styles.partial}>
        <Svg height={side} viewBox={STAR_VIEW_BOX} width={side}>
          <Defs>
            <ClipPath id={clipId}>
              <Rect
                height={STAR_VIEW_BOX_SIDE}
                width={filledWidth}
                x={filledFrom}
              />
            </ClipPath>
          </Defs>
          <G clipPath={`url(#${clipId})`}>
            <Path
              d={STAR_PATH}
              fill={color}
              stroke={edgeColor}
              strokeLinejoin="round"
              strokeWidth={EDGE_WIDTH}
            />
          </G>
        </Svg>
      </View>
    </View>
  )
}

const STAR_VIEW_BOX_SIDE = 20
const EDGE_WIDTH = 1
const STAR_VIEW_BOX = `0 0 ${STAR_VIEW_BOX_SIDE} ${STAR_VIEW_BOX_SIDE}`

const STAR_PATH =
  'M10 1.2 12.2 7.1 18.6 7.5 13.6 11.5 15.2 17.8 10 14.4 4.8 17.8 6.4 11.5 1.4 7.5 7.8 7.1Z'

const styles = StyleSheet.create({
  partial: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
})
