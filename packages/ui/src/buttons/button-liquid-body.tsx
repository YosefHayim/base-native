import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'
import {
  drawLiquidBody,
  drawNeck,
  drawRoundTip,
  keepShare,
  type LiquidBox,
  type LiquidDent,
  putAcross,
  readDent,
} from '../motion/liquid-body'
import {
  type ButtonBox,
  type ButtonPose,
  findSplitNeck,
  readCorner,
  readSize,
} from './button-liquid-pose'

export interface ButtonPaint {
  plate: string
  // Null when the plate has no line around it.
  border: string | null
  drained: string
  failed: string
  firstChoice: string
  secondChoice: string
}

// Where a finger touched the button, as shares of its height and in points.
export interface ButtonTouch {
  across: number
  down: number
}

interface ButtonLiquidBodyProps {
  pose: ButtonPose
  box: ButtonBox
  paint: ButtonPaint
  touch: ButtonTouch | null
  isRightToLeft: boolean
}

interface BodyLayer {
  name: 'plate' | 'over'
  color: string
  opacity: number
}

interface BodyPartProps {
  part: LiquidBox
  dent: LiquidDent | null
  // What is left of the neck after the two choices came apart.
  tipPath?: string
  border: string | null
  layers: readonly BodyLayer[]
  picture: PictureSide
  children?: ReactNode
}

interface PictureSide {
  width: number
  isRightToLeft: boolean
}

interface PictureProps extends PictureSide {
  start: number
  end: number
  height: number
  children: ReactNode
}

interface SurfaceProps {
  width: number
  height: number
  fill: number
  swell: number
  color: string
}

// Plain round boxes, which a phone moves without drawing them anew. Only a dent,
// a neck and a surface that runs dry need a drawn line.
export function ButtonLiquidBody({
  pose,
  box,
  paint,
  touch,
  isRightToLeft,
}: ButtonLiquidBodyProps) {
  const { springs } = pose
  const whole = readWholeBody(pose, box)
  const dent = findDent({ pose, box, touch })
  const picture = { width: box.width, isRightToLeft }
  const fill = springs.fill.at
  const isDraining = fill < 0.995
  let plate = paint.plate

  if (isDraining) {
    plate = paint.drained
  }

  if (pose.isSplit == false) {
    return (
      <BodyPart
        border={paint.border}
        dent={dent}
        layers={[
          { name: 'plate', color: plate, opacity: 1 },
          {
            name: 'over',
            color: paint.failed,
            opacity: keepShare(springs.danger.at),
          },
        ]}
        part={whole}
        picture={picture}
      >
        {isDraining && fill > 0.005 && (
          <Surface
            color={paint.plate}
            fill={fill}
            height={whole.bottom - whole.top}
            swell={springs.fill.speed * 0.7 * readSize(box)}
            width={whole.right - whole.left}
          />
        )}
      </BodyPart>
    )
  }

  const firstEnd = springs.firstEnd.at
  const secondStart = springs.secondStart.at
  const innerCorner = readCorner(box, springs.innerRoundness.at)
  const middle = (whole.top + whole.bottom) / 2
  const putPoint = putAcross(middle)
  const neck = findSplitNeck(pose, box)
  const choicesShare = keepShare(springs.choices.at)
  let firstDent = null
  let secondDent = null

  if (dent != null && dent.across < firstEnd) {
    firstDent = dent
  }

  if (dent != null && dent.across > secondStart) {
    secondDent = dent
  }

  const firstTip = drawRoundTip(
    {
      center: firstEnd - innerCorner,
      radius: innerCorner,
      length: springs.tip.at,
      toward: 1,
    },
    putPoint,
  )
  const secondTip = drawRoundTip(
    {
      center: secondStart + innerCorner,
      radius: innerCorner,
      length: springs.tip.at,
      toward: -1,
    },
    putPoint,
  )

  return (
    <>
      <BodyPart
        border={paint.border}
        dent={firstDent}
        layers={[
          { name: 'plate', color: plate, opacity: 1 },
          { name: 'over', color: paint.firstChoice, opacity: choicesShare },
        ]}
        part={{ ...whole, right: firstEnd, rightCorner: innerCorner }}
        picture={picture}
        tipPath={firstTip}
      />
      <BodyPart
        border={paint.border}
        dent={secondDent}
        layers={[
          { name: 'plate', color: plate, opacity: 1 },
          { name: 'over', color: paint.secondChoice, opacity: choicesShare },
        ]}
        part={{ ...whole, left: secondStart, leftCorner: innerCorner }}
        picture={picture}
        tipPath={secondTip}
      />

      {neck != null && (
        <Picture
          {...picture}
          end={secondStart + box.height}
          height={box.height}
          start={firstEnd - box.height}
        >
          <Path d={drawNeck(neck, putPoint)} fill={plate} />
        </Picture>
      )}
    </>
  )
}

function BodyPart({
  part,
  dent,
  tipPath = '',
  border,
  layers,
  picture,
  children,
}: BodyPartProps) {
  const isPlateCovered = layers.some(function isCovering(layer) {
    return layer.name == 'over' && layer.opacity > 0.995
  })

  // A covered plate would still show as a thin edge around the other color.
  const shownLayers = layers.filter(function isSeen(layer) {
    if (layer.name == 'plate') {
      return isPlateCovered == false
    }

    return layer.opacity > 0
  })
  const height = part.bottom - part.top

  if (dent == null && tipPath == '') {
    const place = {
      top: part.top,
      start: part.left,
      width: part.right - part.left,
      height,
      borderTopStartRadius: part.leftCorner,
      borderBottomStartRadius: part.leftCorner,
      borderTopEndRadius: part.rightCorner,
      borderBottomEndRadius: part.rightCorner,
    }

    return (
      <>
        {shownLayers.map(function showLayer({ name, color, opacity }) {
          return (
            <View
              key={name}
              style={[
                styles.part,
                place,
                { backgroundColor: color, opacity },
                border != null &&
                  name == 'plate' && [styles.lined, { borderColor: border }],
              ]}
            >
              {name == 'plate' && children}
            </View>
          )
        })}
      </>
    )
  }

  let line = 0

  if (border != null) {
    line = 1
  }

  // A drawn line is half inside and half outside, so it moves in by half.
  const drawnPart = {
    left: part.left + line / 2,
    right: part.right - line / 2,
    top: part.top + line / 2,
    bottom: part.bottom - line / 2,
    leftCorner: part.leftCorner,
    rightCorner: part.rightCorner,
  }
  const drawing = drawLiquidBody(drawnPart, dent) + tipPath

  return (
    <Picture {...picture} end={part.right} height={height} start={part.left}>
      {shownLayers.map(function drawLayer({ name, color, opacity }) {
        return (
          <Path
            d={drawing}
            fill={color}
            key={name}
            opacity={opacity}
            {...(border != null &&
              name == 'plate' && { stroke: border, strokeWidth: line })}
          />
        )
      })}
    </Picture>
  )
}

// Reading from right to left mirrors the drawing. It is larger than the body,
// because a phone cuts off what leaves the picture.
function Picture({
  start,
  end,
  height,
  width,
  isRightToLeft,
  children,
}: PictureProps) {
  const pictureWidth = end - start + ROOM_AROUND * 2
  const pictureHeight = height + ROOM_AROUND * 2
  let firstX = start - ROOM_AROUND
  let mirroring = 'translate(0 0)'

  if (isRightToLeft) {
    firstX = width - end - ROOM_AROUND
    mirroring = `translate(${width} 0) scale(-1 1)`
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

// The color runs out of the button like water, and its surface swings.
function Surface({ width, height, fill, swell, color }: SurfaceProps) {
  const surface = height + 4 - (height + 8) * fill
  const drawing = [
    `M-4 ${surface + swell}`,
    `Q${width / 2} ${surface - swell} ${width + 4} ${surface + swell}`,
    `V${height + 8}H-4Z`,
  ].join('')

  return (
    <Svg height={height} viewBox={`0 0 ${width} ${height}`} width={width}>
      <Path d={drawing} fill={color} />
    </Svg>
  )
}

export function readWholeBody(pose: ButtonPose, box: ButtonBox): LiquidBox {
  const { springs } = pose
  const size = readSize(box)
  const swell = springs.swell.at
  const corner = readCorner(box, springs.roundness.at)
  const bulge = Math.max(springs.press.at, 0) * 1.5 * size + swell

  return {
    left: springs.start.at + springs.startNod.at - bulge,
    right: box.width - springs.end.at + springs.endNod.at + bulge,
    // It lies on the ground, so it only gets lower from above.
    top: springs.flat.at - swell * 0.6,
    bottom: box.height + swell * 0.6,
    leftCorner: corner,
    rightCorner: corner,
  }
}

interface TouchedButton {
  pose: ButtonPose
  box: ButtonBox
  touch: ButtonTouch | null
}

function findDent({ pose, box, touch }: TouchedButton): LiquidDent | null {
  const press = pose.springs.press.at

  if (pose.moment == 'disabled' || pose.moment == 'working') {
    return null
  }

  if (Math.abs(press) < 0.01) {
    return null
  }

  return readDent({
    across: touch?.across ?? box.width / 2,
    down: touch?.down ?? 0.5,
    press: press * readSize(box),
  })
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
