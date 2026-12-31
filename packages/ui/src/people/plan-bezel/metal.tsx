import { useId } from 'react'
import { Defs, LinearGradient, Path, Stop } from 'react-native-svg'

import type { PlanPattern } from '../avatar/plan-look'
import { drawRim } from '../avatar/plan-rim'
import { listCuts } from './cuts'

interface Metal {
  body: string
  // What is cut into it.
  cut: string
  cutStrength: number
}

export const metals: Readonly<Record<PlanPattern, Metal>> = {
  // Steel with a very fine coin edge.
  rays: { body: '#a9b2be', cut: '#2b3442', cutStrength: 0.42 },
  // Titanium with turned grooves.
  lines: { body: '#87857f', cut: '#26241f', cutStrength: 0.55 },
  // Blued steel with an engraved wave.
  waves: { body: '#3c5680', cut: '#e4edfa', cutStrength: 0.75 },
  // Dark ceramic with minute marks.
  marks: { body: '#1b1e24', cut: '#e6e9ee', cutStrength: 0.92 },
}

const NIGHT = '#05070c'
const LIGHT = '#ffffff'

interface MetalRim {
  // Half of the picture's width.
  middle: number
  bandWidth: number
  // A trial has only the lower half of its metal.
  isHalf: boolean
}

interface MetalBodyProps extends MetalRim {
  color: string
}

export function MetalBody({
  middle,
  bandWidth,
  isHalf,
  color,
}: MetalBodyProps) {
  return (
    <>
      {isHalf && (
        <Path
          d={drawRim({ middle, radius: middle - 0.75, isHalf: false })}
          stroke={color}
          strokeOpacity={0.6}
          strokeWidth={1.5}
        />
      )}
      {/* The picture lies a little lower than the metal. */}
      <Path
        d={drawRim({ middle, radius: middle - bandWidth, isHalf })}
        stroke={NIGHT}
        strokeOpacity={0.22}
        strokeWidth={bandWidth * 0.3}
      />
      <Path
        d={drawRim({ middle, radius: middle - bandWidth / 2, isHalf })}
        stroke={color}
        strokeWidth={bandWidth}
      />
    </>
  )
}

// A round piece of metal is bright towards the light and, less, on the side
// across from it. Between them it lies in shade.
export function MetalLight({ middle, bandWidth, isHalf }: MetalRim) {
  // A paint address breaks on the colons that useId puts in.
  const id = `metal-${useId().replaceAll(':', '')}`
  const rim = drawRim({ middle, radius: middle - bandWidth / 2, isHalf })
  const farSide = middle * 2

  return (
    <>
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={`${id}-light`}
          x1={0}
          x2={farSide}
          y1={0}
          y2={farSide}
        >
          <Stop offset={0.14} stopColor={LIGHT} stopOpacity={0.88} />
          <Stop offset={0.26} stopColor={LIGHT} stopOpacity={0.3} />
          <Stop offset={0.42} stopColor={LIGHT} stopOpacity={0} />
          <Stop offset={0.66} stopColor={LIGHT} stopOpacity={0.05} />
          <Stop offset={0.86} stopColor={LIGHT} stopOpacity={0.55} />
        </LinearGradient>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={`${id}-shade`}
          x1={farSide}
          x2={0}
          y1={0}
          y2={farSide}
        >
          <Stop offset={0.14} stopColor={NIGHT} stopOpacity={0.42} />
          <Stop offset={0.36} stopColor={NIGHT} stopOpacity={0} />
          <Stop offset={0.68} stopColor={NIGHT} stopOpacity={0} />
          <Stop offset={0.86} stopColor={NIGHT} stopOpacity={0.3} />
        </LinearGradient>
      </Defs>
      <Path d={rim} stroke={`url(#${id}-shade)`} strokeWidth={bandWidth} />
      <Path d={rim} stroke={`url(#${id}-light)`} strokeWidth={bandWidth} />
    </>
  )
}

// The outer edge, and the inner one that falls towards the picture.
export function MetalEdges({ middle, bandWidth, isHalf }: MetalRim) {
  return (
    <>
      <Path
        d={drawRim({ middle, radius: middle - 0.3, isHalf })}
        stroke="#7b8492"
        strokeOpacity={0.7}
        strokeWidth={0.6}
      />
      <Path
        d={drawRim({ middle, radius: middle - bandWidth + 0.3, isHalf })}
        stroke={LIGHT}
        strokeOpacity={0.7}
        strokeWidth={0.6}
      />
    </>
  )
}

interface MetalCutProps extends MetalRim {
  pattern: PlanPattern
  isLarge: boolean
}

export function MetalCut({ pattern, ...rim }: MetalCutProps) {
  const { cut, cutStrength } = metals[pattern]

  return listCuts(pattern, rim).map(function drawCut(cutLine, place) {
    return (
      <Path
        {...cutLine}
        // biome-ignore lint/suspicious/noArrayIndexKey: the lines of a plan never change their order.
        key={place}
        stroke={cut}
        strokeOpacity={cutStrength}
      />
    )
  })
}
