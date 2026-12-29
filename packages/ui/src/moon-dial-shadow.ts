// Which half of the earth looks at the moon. People in the south see it upside
// down.
export type Hemisphere = 'north' | 'south'

interface MoonView {
  moonAngle: number
  hemisphere: Hemisphere
}

interface ShadowShape {
  moonAngle: number
  radius: number
}

export function findDarkSide({
  moonAngle,
  hemisphere,
}: MoonView): 'left' | 'right' {
  const isGrowing = moonAngle < 180

  if (isGrowing == (hemisphere == 'north')) {
    return 'left'
  }

  return 'right'
}

// The part without light, drawn around 0 0 with the dark side on the left: the
// left rim down, then back up along the edge of the light. That edge is a circle
// seen from the side, so it is half an oval.
export function writeShadow({ moonAngle, radius }: ShadowShape): string {
  const radians = (moonAngle * Math.PI) / 180
  const edge = roundForPath(Math.cos(radians) * radius)
  const edgeWidth = Math.abs(edge)
  let bendsLeft = 0

  if (edge < 0) {
    bendsLeft = 1
  }

  return [
    `M0 ${-radius}`,
    `A${radius} ${radius} 0 0 0 0 ${radius}`,
    `A${edgeWidth} ${radius} 0 0 ${bendsLeft} 0 ${-radius}Z`,
  ].join('')
}

// The server and the browser differ in the last decimals, and pages must match.
export function roundForPath(amount: number): number {
  return Math.round(amount * 100) / 100
}
