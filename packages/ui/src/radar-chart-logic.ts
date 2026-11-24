export interface RadarPoint {
  x: number
  y: number
}

interface RadarPointPlace {
  center: number
  radius: number
  index: number
  count: number
  portion: number
}

export function readRadarPoint(place: RadarPointPlace): RadarPoint {
  const fullTurn = Math.PI * 2
  const spokeTurn = (place.index / place.count) * fullTurn
  const reach = place.radius * place.portion

  // Angle zero is up, and the next spoke goes clockwise.
  const x = place.center + reach * Math.sin(spokeTurn)
  const y = place.center - reach * Math.cos(spokeTurn)

  return { x, y }
}
