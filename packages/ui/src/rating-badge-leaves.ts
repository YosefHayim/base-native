export interface WreathLeaf {
  // From the left and the top edge of the branch.
  x: number
  y: number
  // Degrees, clockwise. At 0 the leaf points up.
  turn: number
  scale: number
}

const STARS = 5
const LEAVES_PER_STAR = 2
const LEAVES = STARS * LEAVES_PER_STAR

// The left branch is a piece of a circle that is open to the right.
const CIRCLE_RADIUS = 52
const LOWEST_ANGLE = -50
const HIGHEST_ANGLE = 40
const ANGLE_BETWEEN_LEAVES = (HIGHEST_ANGLE - LOWEST_ANGLE) / (LEAVES - 1)

// An outer leaf and an inner leaf take turns. The inner ones lie closer to the
// stem, so the words beside them keep their room.
const OUTER_TURN = -30
const INNER_TURN = 24

// The leaves get a little smaller on the way up.
const SMALLER_PER_LEAF = 0.028

export const BRANCH_WIDTH = 36
export const BRANCH_HEIGHT = 96
const STEM_LEFT = 10
const BRANCH_MIDDLE = 53

// A slim leaf, widest below its middle. It grows from 0, 0.
export const LEAF_PATH =
  'M0 0C-3.5 -2.6 -5.1 -8.4 0 -18.5C5.1 -8.4 3.5 -2.6 0 0Z'

function placeOnStem(angle: number) {
  const radians = (angle * Math.PI) / 180

  return {
    x: STEM_LEFT + CIRCLE_RADIUS * (1 - Math.cos(radians)),
    y: BRANCH_MIDDLE - CIRCLE_RADIUS * Math.sin(radians),
  }
}

function pickTurn(leafNumber: number) {
  if (leafNumber % LEAVES_PER_STAR == 0) {
    return OUTER_TURN
  }

  return INNER_TURN
}

// Two leaves for each star, from the bottom to the top.
export function listLeaves(): WreathLeaf[] {
  const leafNumbers = Array.from({ length: LEAVES }).keys()

  return Array.from(leafNumbers, function placeLeaf(leafNumber) {
    const angle = LOWEST_ANGLE + leafNumber * ANGLE_BETWEEN_LEAVES

    return {
      ...placeOnStem(angle),
      scale: 1 - leafNumber * SMALLER_PER_LEAF,
      turn: angle + pickTurn(leafNumber),
    }
  })
}

// How much of a leaf is lit, from 0 to 1. Half a star is one leaf.
export function readLeafLight(rating: number, leafNumber: number): number {
  const litLeaves = rating * LEAVES_PER_STAR
  const light = litLeaves - leafNumber

  return Math.min(Math.max(light, 0), 1)
}
