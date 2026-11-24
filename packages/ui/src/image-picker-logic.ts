export const uprightDegrees: 0 = 0
export const rightAngleDegrees: 90 = 90
export const halfTurnDegrees: 180 = 180
export const threeQuarterDegrees: 270 = 270

export type QuarterTurn =
  | typeof uprightDegrees
  | typeof rightAngleDegrees
  | typeof halfTurnDegrees
  | typeof threeQuarterDegrees

export function nextQuarterTurn(degrees: QuarterTurn): QuarterTurn {
  switch (degrees) {
    case uprightDegrees:
      return rightAngleDegrees

    case rightAngleDegrees:
      return halfTurnDegrees

    case halfTurnDegrees:
      return threeQuarterDegrees

    case threeQuarterDegrees:
      return uprightDegrees
  }
}
