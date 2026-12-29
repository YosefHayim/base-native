import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

import {
  type AnimalLook,
  type AnimalShape,
  pickAnimalLook,
  type ShapeColor,
} from './avatar-animals-parts'
import { BlinkingEyes } from './avatar-blinking-eyes'
import type { AvatarColors } from './avatar-drawing-colors'

interface AnimalDrawingProps {
  personName: string
  colors: AvatarColors
  blinks: boolean
}

export function AnimalDrawing({
  personName,
  colors,
  blinks,
}: AnimalDrawingProps) {
  const look = pickAnimalLook(personName)
  const shapeColors = pickShapeColors(look, colors)
  const { eyeLine } = look.animal
  const tiltHead = `translate(48 0) rotate(${look.headTilt} 0 ${eyeLine})`

  return (
    <>
      <Svg height="100%" viewBox="0 0 96 96" width="100%">
        <Rect fill={colors.ground} height={96} width={96} />
        <Shoulders look={look} shapeColors={shapeColors} />
        <G transform={tiltHead}>
          <Head look={look} shapeColors={shapeColors} />
          {look.hasGlasses && <Glasses look={look} shapeColors={shapeColors} />}
        </G>
      </Svg>
      <BlinkingEyes blinks={blinks && look.eye.isOpen} eyeLine={eyeLine}>
        <Svg height="100%" viewBox="0 0 96 96" width="100%">
          <G transform={tiltHead}>
            <Eyes look={look} shapeColors={shapeColors} />
          </G>
        </Svg>
      </BlinkingEyes>
    </>
  )
}

type ShapeColors = Record<ShapeColor, string>

function pickShapeColors(look: AnimalLook, colors: AvatarColors): ShapeColors {
  const { ground, main, second, ink, light } = colors

  if (look.coat == 'light') {
    return { coat: light, marking: main, pale: ground, ink, light }
  }

  if (look.coat == 'second') {
    return { coat: second, marking: main, pale: light, ink, light }
  }

  return { coat: colors[look.coat], marking: second, pale: light, ink, light }
}

interface AnimalPartProps {
  look: AnimalLook
  shapeColors: ShapeColors
}

function Shoulders({ look, shapeColors }: AnimalPartProps) {
  const { chestPath } = look.animal

  return (
    <G transform="translate(48 0)">
      <Path d={SHOULDERS_PATH} fill={shapeColors.coat} />
      <Path d={SHOULDERS_PATH} fill={shapeColors.ink} fillOpacity={0.14} />
      {chestPath != null && <Path d={chestPath} fill={shapeColors.pale} />}
      {look.neckwear == 'collar' && (
        <Path
          d="M-24 84Q0 97 24 84"
          fill="none"
          stroke={shapeColors.ink}
          strokeWidth={5}
        />
      )}
      {look.neckwear == 'scarf' && (
        <Path
          d="M-28 78Q0 92 28 78L31 89Q0 103-31 89Z"
          fill={shapeColors.marking}
        />
      )}
    </G>
  )
}

const SHOULDERS_PATH = 'M-34 100C-34 84-22 76 0 76S34 84 34 100Z'

function Head({ look, shapeColors }: AnimalPartProps) {
  const { animal } = look
  const { ear } = animal
  const hasEarsBehind = ear != null && ear.isInFront == false
  const hasEarsInFront = ear?.isInFront

  return (
    <>
      <Shapes shapeColors={shapeColors} shapes={animal.behindHead} />
      {hasEarsBehind && <Ears look={look} shapeColors={shapeColors} />}
      <Path d={animal.headPath} fill={shapeColors.coat} />
      {/* Lifts the darker colors so the ink lines stay clear on them. */}
      <Path d={animal.headPath} fill={shapeColors.light} fillOpacity={0.22} />
      <CoatMarking look={look} shapeColors={shapeColors} />
      <Path d={animal.shadePath} fill={shapeColors.ink} fillOpacity={0.1} />
      <Shapes shapeColors={shapeColors} shapes={animal.face} />
      {hasEarsInFront && <Ears look={look} shapeColors={shapeColors} />}
    </>
  )
}

interface ShapesProps {
  shapes: AnimalShape[]
  shapeColors: ShapeColors
}

function Shapes({ shapes, shapeColors }: ShapesProps) {
  return shapes.map(function drawShape(shape) {
    const color = shapeColors[shape.color]

    if (shape.thickness == 0) {
      return (
        <Path
          d={shape.path}
          fill={color}
          fillOpacity={shape.opacity}
          key={shape.path}
        />
      )
    }

    return (
      <Path
        d={shape.path}
        fill="none"
        key={shape.path}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={shape.opacity}
        strokeWidth={shape.thickness}
      />
    )
  })
}

function Ears({ look, shapeColors }: AnimalPartProps) {
  const { ear } = look.animal

  if (ear == null) {
    return null
  }

  const root = `${ear.rootX} ${ear.rootY}`
  const sides = [
    { side: 'left', place: `scale(-1 1) rotate(${look.leftEarTurn} ${root})` },
    { side: 'right', place: `rotate(${look.rightEarTurn} ${root})` },
  ]

  return sides.map(function drawEar({ side, place }) {
    return (
      <G key={side} transform={place}>
        <Path d={ear.path} fill={shapeColors[ear.color]} />
        {ear.innerPath != '' && (
          <Path d={ear.innerPath} fill={shapeColors[ear.innerColor]} />
        )}
      </G>
    )
  })
}

function CoatMarking({ look, shapeColors }: AnimalPartProps) {
  const { cheeks, eyeDistance, eyeLine, headTop } = look.animal
  const color = shapeColors.marking

  if (look.marking == 'patch') {
    return <Circle cx={-eyeDistance} cy={eyeLine} fill={color} r={11} />
  }

  if (look.marking == 'cheeks' && cheeks != null) {
    return (
      <>
        <Circle cx={-cheeks.distance} cy={cheeks.line} fill={color} r={5.5} />
        <Circle cx={cheeks.distance} cy={cheeks.line} fill={color} r={5.5} />
      </>
    )
  }

  if (look.marking == 'brows') {
    const browLine = eyeLine - 11
    const browDistance = eyeDistance - 3

    return (
      <>
        <Circle cx={-browDistance} cy={browLine} fill={color} r={3.5} />
        <Circle cx={browDistance} cy={browLine} fill={color} r={3.5} />
      </>
    )
  }

  if (look.marking == 'blaze') {
    const blazePath = `M-6 ${headTop + 0.5}Q0 ${headTop - 0.5} 6 ${headTop + 0.5}L3.500 ${eyeLine + 14}H-3.500Z`

    return <Path d={blazePath} fill={shapeColors.pale} />
  }

  if (look.marking == 'stripes') {
    const stripeTop = headTop + 5

    return (
      <Path
        d={`M0 ${stripeTop}v8M-9 ${stripeTop + 1}v5M9 ${stripeTop + 1}v5`}
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={4.5}
      />
    )
  }

  return null
}

function Glasses({ look, shapeColors }: AnimalPartProps) {
  const { eyeDistance, eyeLine } = look.animal
  const bridgeEnd = eyeDistance - LENS_RADIUS
  const lenses = [-eyeDistance, eyeDistance]

  return (
    <>
      {lenses.map(function drawLens(lensMiddle) {
        return (
          <Circle
            cx={lensMiddle}
            cy={eyeLine}
            fill={shapeColors.light}
            fillOpacity={0.35}
            key={lensMiddle}
            r={LENS_RADIUS}
            stroke={shapeColors.ink}
            strokeWidth={4}
          />
        )
      })}
      <Path
        d={`M${-bridgeEnd} ${eyeLine}H${bridgeEnd}`}
        stroke={shapeColors.ink}
        strokeWidth={4}
      />
    </>
  )
}

const LENS_RADIUS = 9.5

function Eyes({ look, shapeColors }: AnimalPartProps) {
  const { eyeDistance, eyeLine } = look.animal
  const eyeMiddles = [-eyeDistance, eyeDistance]

  return eyeMiddles.map(function drawEye(eyeMiddle) {
    return (
      <Path
        d={look.eye.path}
        fill="none"
        key={eyeMiddle}
        stroke={shapeColors.ink}
        strokeLinecap="round"
        strokeWidth={look.eye.thickness}
        transform={`translate(${eyeMiddle} ${eyeLine})`}
      />
    )
  })
}
