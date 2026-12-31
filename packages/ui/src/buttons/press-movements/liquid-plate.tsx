import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import {
  drawLiquidBody,
  type LiquidBox,
  type LiquidDent,
} from '../../motion/liquid-body'
import { readSize } from './liquid-places'

interface LiquidPlateProps {
  // Where the plate is now, and the width of the button it belongs to.
  body: LiquidBox
  buttonWidth: number
  color: string
  // Null when the plate has no line around it.
  borderColor: string | null
  // Where a finger rests on it.
  dent: LiquidDent | null
  // Another color that lies over the plate, such as the red of a failure.
  cover?: PlateCover
  // The color runs out of the plate, or back into it.
  drain?: PlateDrain
  // Drawn as one with the plate, such as the rest of a torn neck.
  tipPath?: string
}

export interface PlateCover {
  color: string
  opacity: number
}

export interface PlateDrain {
  // What is left when the color is gone.
  emptyColor: string
  // 1 is full, 0 is empty.
  fill: number
  // How fast it runs, which swings its surface.
  speed: number
}

interface SurfaceProps {
  width: number
  height: number
  color: string
  drain: PlateDrain
}

interface PictureProps {
  start: number
  end: number
  height: number
  buttonWidth: number
  children: ReactNode
}

// A plain round box, which a phone moves without drawing it anew. Only a dent and
// a tip need a drawn line.
export function LiquidPlate({
  body,
  buttonWidth,
  color,
  borderColor,
  dent,
  cover,
  drain,
  tipPath = '',
}: LiquidPlateProps) {
  const isDraining = drain != null && drain.fill < 0.995
  const isCoverSeen = cover != null && cover.opacity > 0
  // A covered plate would still show as a thin edge around the other color.
  const isPlateSeen = cover == null || cover.opacity <= 0.995
  const width = body.right - body.left
  const height = body.bottom - body.top
  let plateColor = color

  if (isDraining) {
    plateColor = drain.emptyColor
  }

  if (dent == null && tipPath == '') {
    const place = {
      top: body.top,
      start: body.left,
      // From the end, so it fits before the button is measured.
      end: buttonWidth - body.right,
      height,
      borderTopStartRadius: body.leftCorner,
      borderBottomStartRadius: body.leftCorner,
      borderTopEndRadius: body.rightCorner,
      borderBottomEndRadius: body.rightCorner,
    }

    return (
      <>
        {isPlateSeen && (
          <View
            style={[
              styles.part,
              place,
              { backgroundColor: plateColor },
              borderColor != null && [styles.lined, { borderColor }],
            ]}
          >
            {isDraining && width > 0 && drain.fill > 0.005 && (
              <DrainingSurface
                color={color}
                drain={drain}
                height={height}
                width={width}
              />
            )}
          </View>
        )}
        {isCoverSeen && (
          <View
            style={[
              styles.part,
              place,
              { backgroundColor: cover.color, opacity: cover.opacity },
            ]}
          />
        )}
      </>
    )
  }

  let line = {}
  let halfLine = 0

  // A drawn line is half inside and half outside, so it moves in by half.
  if (borderColor != null) {
    line = { stroke: borderColor, strokeWidth: 1 }
    halfLine = 0.5
  }

  const drawing = drawLiquidBody(
    {
      ...body,
      left: body.left + halfLine,
      right: body.right - halfLine,
      top: body.top + halfLine,
      bottom: body.bottom - halfLine,
    },
    dent,
  )

  return (
    <LiquidPicture
      buttonWidth={buttonWidth}
      end={body.right}
      height={height}
      start={body.left}
    >
      {isPlateSeen && (
        <Path d={drawing + tipPath} fill={plateColor} {...line} />
      )}
      {isCoverSeen && (
        <Path
          d={drawing + tipPath}
          fill={cover.color}
          opacity={cover.opacity}
        />
      )}
    </LiquidPicture>
  )
}

// The color runs out of the button like water, and its surface swings.
function DrainingSurface({ width, height, color, drain }: SurfaceProps) {
  const surface = height + 4 - (height + 8) * drain.fill
  const swing = drain.speed * 0.7 * readSize(height)
  const drawing = [
    `M-4 ${surface + swing}`,
    `Q${width / 2} ${surface - swing} ${width + 4} ${surface + swing}`,
    `V${height + 8}H-4Z`,
  ].join('')

  return (
    <Svg height={height} viewBox={`0 0 ${width} ${height}`} width={width}>
      <Path d={drawing} fill={color} />
    </Svg>
  )
}

// Reading from right to left mirrors the drawing. It is larger than the body,
// because a phone cuts off what leaves the picture.
export function LiquidPicture({
  start,
  end,
  height,
  buttonWidth,
  children,
}: PictureProps) {
  const isRightToLeft = useRightToLeft()
  const pictureWidth = end - start + ROOM_AROUND * 2
  const pictureHeight = height + ROOM_AROUND * 2
  let firstX = start - ROOM_AROUND
  let mirroring = 'translate(0 0)'

  if (isRightToLeft) {
    firstX = buttonWidth - end - ROOM_AROUND
    mirroring = `translate(${buttonWidth} 0) scale(-1 1)`
  }

  return (
    // The box holds the place, because a drawing on the web always takes `start`
    // for the left side.
    <View
      style={[styles.part, { top: -ROOM_AROUND, start: start - ROOM_AROUND }]}
    >
      <Svg
        height={pictureHeight}
        viewBox={`${firstX} ${-ROOM_AROUND} ${pictureWidth} ${pictureHeight}`}
        width={pictureWidth}
      >
        <G transform={mirroring}>{children}</G>
      </Svg>
    </View>
  )
}

const ROOM_AROUND = 24

const styles = StyleSheet.create({
  part: {
    position: 'absolute',
    overflow: 'hidden',
  },
  lined: {
    borderWidth: 1,
  },
})
