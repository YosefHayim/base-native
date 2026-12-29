import { Animated } from 'react-native'

export const WORDS_GAP = 7
export const HEADER_DROP = 10
export const CARD_SHIFT = 8

interface SpringMove {
  toValue: number
  isGrowing: boolean
  isMotionReduced: boolean
}

interface PillMoves {
  // 0 is the closed pill, 1 the open card.
  openness: Animated.Value
  // 0 is a pill with only its title, 1 one that also shows how far it is.
  status: Animated.Value
  titleWidth: number
  hasDescription: boolean
  // How far the first thing in the pill moves in, to stand above the details.
  startShift: number
  isRightToLeft: boolean
}

export function springTo(value: Animated.Value, move: SpringMove) {
  if (move.isMotionReduced) {
    value.setValue(move.toValue)
    return
  }

  const spring = Animated.spring(value, {
    toValue: move.toValue,
    ...pickSpring(move.isGrowing),
    // Width and height cannot move outside JavaScript, and the rest has to stay
    // in step with them.
    useNativeDriver: false,
  })

  spring.start()
}

// The mark, the title and the ring stay the same ones in every size and travel
// with the edges. Only the description crosses over: it leaves its place beside
// the title and comes back below it.
export function describeMoves({
  openness,
  status,
  titleWidth,
  hasDescription,
  startShift,
  isRightToLeft,
}: PillMoves) {
  const towardEnd = pickDirectionSign(isRightToLeft)
  const besideTitle = titleWidth + WORDS_GAP
  const titleRise = Number(hasDescription) * -TITLE_RISE

  function moveWithOpenness(distance: number) {
    return openness.interpolate({
      inputRange: [0, 1],
      outputRange: [0, distance],
    })
  }

  function jumpWhileUnseen(distance: number) {
    return openness.interpolate({
      inputRange: [0, 0.4, 0.401, 1],
      outputRange: [0, 0, distance, distance],
      extrapolate: 'clamp',
    })
  }

  const crossing = openness.interpolate({
    inputRange: [0, 0.25, 0.55, 1],
    outputRange: [QUIET_OPACITY, 0, 0, QUIET_OPACITY],
    extrapolate: 'clamp',
  })

  const statusOpacity = status.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0, 0, 1],
    extrapolate: 'clamp',
  })

  const detailsOpacity = openness.interpolate({
    inputRange: [0, 0.35, 0.95],
    outputRange: [0, 0, 1],
    extrapolate: 'clamp',
  })

  const detailsRise = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [-DETAILS_RISE, 0],
  })

  const detailsScale = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1],
  })

  return {
    header: { transform: [{ translateY: moveWithOpenness(HEADER_DROP) }] },
    start: {
      transform: [{ translateX: moveWithOpenness(startShift * towardEnd) }],
    },
    title: { transform: [{ translateY: moveWithOpenness(titleRise) }] },
    description: {
      opacity: Animated.multiply(statusOpacity, crossing),
      transform: [
        { translateX: jumpWhileUnseen(-besideTitle * towardEnd) },
        { translateY: jumpWhileUnseen(DESCRIPTION_DROP) },
      ],
    },
    trailing: {
      opacity: statusOpacity,
      transform: [{ translateX: moveWithOpenness(-CARD_SHIFT * towardEnd) }],
    },
    details: {
      opacity: detailsOpacity,
      transform: [{ translateY: detailsRise }, { scale: detailsScale }],
    },
  }
}

function pickSpring(isGrowing: boolean) {
  if (isGrowing) {
    return GROWING_SPRING
  }

  return SHRINKING_SPRING
}

function pickDirectionSign(isRightToLeft: boolean): number {
  if (isRightToLeft) {
    return -1
  }

  return 1
}

const TITLE_RISE = 10
const DESCRIPTION_DROP = 10
const DETAILS_RISE = 14
const QUIET_OPACITY = 0.62

// Growing swings a little past its size and settles. Shrinking does not, or the
// closed pill would cut into its own words.
const GROWING_SPRING = { stiffness: 230, damping: 23, mass: 1 }
const SHRINKING_SPRING = { stiffness: 300, damping: 33, mass: 1 }
