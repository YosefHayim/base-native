import { useId } from 'react'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'

import type { AvatarColors } from './avatar-drawing-colors'
import { readFormsChoices } from './avatar-forms-choices'

interface FormsDrawingProps {
  personName: string
  colors: AvatarColors
}

interface Spot {
  across: number
  down: number
}

interface PaperProps {
  outline: string
  spot: Spot
  turn: number
  size: number
  color: string
  shadowColor: string
}

// Every outline is cut around its own middle, about 60 wide.
const OUTLINES = {
  disc: 'M-30 0a30 30 0 1 0 60 0a30 30 0 1 0-60 0Z',
  halfDisc: 'M-32 14a32 32 0 0 1 64 0Z',
  quarterDisc: 'M-26 -26A52 52 0 0 1 26 26H-26Z',
  arch: 'M-22 32V-8a22 22 0 0 1 44 0V32Z',
  leaf: 'M-28 28C-28 -6 -6 -28 28 -28C28 6 6 28-28 28Z',
  sheet: 'M-44 -6H44V44H-44Z',
  block:
    'M-18 -26H18Q26 -26 26 -18V18Q26 26 18 26H-18Q-26 26-26 18V-18Q-26 -26-18 -26Z',
  // The inner circle runs the other way around, which leaves the hole open.
  ring: 'M-30 0a30 30 0 1 0 60 0a30 30 0 1 0-60 0ZM-12 0a12 12 0 1 1 24 0a12 12 0 1 1-24 0Z',
}

export function FormsDrawing({ personName, colors }: FormsDrawingProps) {
  const lightId = useId()
  const choices = readFormsChoices(personName)

  // Three ways to share out the same colors: pale, full and warm paper behind.
  let paper = {
    ground: colors.ground,
    back: colors.main,
    front: colors.second,
  }

  if (choices.paperNumber == 1) {
    paper = { ground: colors.main, back: colors.ground, front: colors.second }
  }

  if (choices.paperNumber == 2) {
    paper = { ground: colors.second, back: colors.main, front: colors.ground }
  }

  // The two large forms sit on opposite sides of the middle.
  const angle = choices.direction * 2 * Math.PI
  const backSpot = {
    across: 48 - Math.cos(angle) * 20,
    down: 48 - Math.sin(angle) * 20,
  }
  const frontSpot = {
    across: 48 + Math.cos(angle) * 10,
    down: 48 + Math.sin(angle) * 10,
  }

  return (
    <Svg height="100%" viewBox="0 0 96 96" width="100%">
      <Defs>
        <LinearGradient id={lightId} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor={colors.light} stopOpacity={0.34} />
          <Stop offset="0.55" stopColor={colors.light} stopOpacity={0} />
          <Stop offset="1" stopColor={colors.ink} stopOpacity={0.05} />
        </LinearGradient>
      </Defs>
      <Rect fill={paper.ground} height={96} width={96} />
      <CutPaper
        color={paper.back}
        outline={OUTLINES[choices.backForm]}
        shadowColor={colors.ink}
        size={1.32}
        spot={backSpot}
        turn={choices.backTurn}
      />
      <CutPaper
        color={paper.front}
        outline={OUTLINES[choices.frontForm]}
        shadowColor={colors.ink}
        size={choices.frontSize}
        spot={frontSpot}
        turn={choices.frontTurn}
      />
      <Rect fill={`url(#${lightId})`} height={96} width={96} />
    </Svg>
  )
}

// The shadow is moved before the turn, so it always falls down and right.
function CutPaper({
  outline,
  spot,
  turn,
  size,
  color,
  shadowColor,
}: PaperProps) {
  const shape = `rotate(${turn}) scale(${size})`
  const lying = `translate(${spot.across} ${spot.down}) ${shape}`
  const nearShadow = `translate(${spot.across + 1.5} ${spot.down + 2.5}) ${shape}`
  const farShadow = `translate(${spot.across + 3} ${spot.down + 5}) ${shape}`

  return (
    <>
      <Path
        d={outline}
        fill={shadowColor}
        fillOpacity={0.07}
        transform={farShadow}
      />
      <Path
        d={outline}
        fill={shadowColor}
        fillOpacity={0.11}
        transform={nearShadow}
      />
      <Path d={outline} fill={color} transform={lying} />
    </>
  )
}
