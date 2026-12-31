interface Rim {
  middle: number
  radius: number
  // A trial is drawn half: only the lower side.
  isHalf: boolean
}

// A round line. It starts at the right and goes down, so the lower half is its
// first half.
export function drawRim({ middle, radius, isHalf }: Rim) {
  const right = `${middle + radius} ${middle}`
  const left = `${middle - radius} ${middle}`
  const lowerHalf = `M${right}A${radius} ${radius} 0 0 1 ${left}`

  if (isHalf) {
    return lowerHalf
  }

  return `${lowerHalf}A${radius} ${radius} 0 0 1 ${right}`
}

interface TurnedPlace {
  middleX: number
  middleY: number
  angle: number
  radius: number
}

export function placeOnTurn({ middleX, middleY, angle, radius }: TurnedPlace) {
  const across = middleX + Math.cos(angle) * radius
  const down = middleY + Math.sin(angle) * radius

  return `${across.toFixed(2)} ${down.toFixed(2)}`
}
