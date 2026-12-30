// Where everything in the marble film is at a moment, in seconds.

const GROUND = 0.5
const ON_SWITCH = 0.72
const ON_BUTTON = 1.24
const ON_SLIDER = 0.82
const ON_RING = 0.66

type Place = [x: number, y: number, z: number]

// What films.glsl is told about one moment, by the names it has there.
export type FilmPlaces = Record<string, number | Place>

interface Move {
  from: number
  to: number
  start: [x: number, height: number]
  end: [x: number, height: number]
  high: number
  falls?: boolean
}

// The marble goes from one place to the next: it rolls along the ground, or it
// jumps, and then `high` is how far above a straight line it gets.
const moves: [Move, ...Move[]] = [
  {
    from: 0,
    to: 0.55,
    start: [0, 4.2],
    end: [0, GROUND],
    high: 0,
    falls: true,
  },
  { from: 0.55, to: 1.05, start: [0, GROUND], end: [0.7, GROUND], high: 0.7 },
  { from: 1.05, to: 1.9, start: [0.7, GROUND], end: [1.6, GROUND], high: 0 },
  {
    from: 1.9,
    to: 2.4,
    start: [1.6, GROUND],
    end: [2.95, ON_SWITCH],
    high: 0.9,
  },
  {
    from: 2.62,
    to: 3.12,
    start: [2.95, ON_SWITCH],
    end: [5.05, ON_SWITCH],
    high: 0,
  },
  {
    from: 3.75,
    to: 4.3,
    start: [5.05, ON_SWITCH],
    end: [6.6, GROUND],
    high: 0.9,
  },
  { from: 4.3, to: 5.2, start: [6.6, GROUND], end: [7.0, GROUND], high: 0 },
  {
    from: 5.25,
    to: 6,
    start: [7.0, GROUND],
    end: [9.0, ON_BUTTON],
    high: 1.75,
  },
  {
    from: 6.22,
    to: 7.1,
    start: [9.0, ON_BUTTON],
    end: [12.0, ON_SLIDER],
    high: 1.7,
  },
  {
    from: 7.35,
    to: 9,
    start: [12.0, ON_SLIDER],
    end: [17.0, ON_SLIDER],
    high: 0,
  },
  {
    from: 9.45,
    to: 10.05,
    start: [17.0, ON_SLIDER],
    end: [18.7, GROUND],
    high: 0.8,
  },
  { from: 10.05, to: 11, start: [18.7, GROUND], end: [19.4, GROUND], high: 0 },
  {
    from: 11.15,
    to: 12,
    start: [19.4, GROUND],
    end: [22.0, ON_RING],
    high: 2.2,
  },
  {
    from: 12,
    to: 12.5,
    start: [22.0, ON_RING],
    end: [22.0, ON_RING],
    high: 0.45,
  },
]

const RADIUS = 0.5

function keepShare(share: number) {
  return Math.min(Math.max(share, 0), 1)
}

function easeBothEnds(share: number) {
  return share * share * (3 - 2 * share)
}

function placeMarble(time: number) {
  const begunMoves = moves.filter(function hasBegun(move) {
    return move.from <= time
  })
  const move = begunMoves.at(-1) ?? moves[0]
  const share = keepShare((time - move.from) / (move.to - move.from))
  let along = share

  if (move.high == 0) {
    along = easeBothEnds(share)
  }

  const [startX, startY] = move.start
  const [endX, endY] = move.end
  let height =
    startY + (endY - startY) * along + move.high * 4 * share * (1 - share)

  if (move.falls) {
    height = startY + (endY - startY) * share * share
  }

  return { x: startX + (endX - startX) * along, height }
}

// After a landing the marble gives way and swings back.
function squashAfter(time: number) {
  const landings = moves.filter(function hasLanded(move) {
    return (move.high > 0 || move.falls) && move.to <= time
  })
  const last = landings.at(-1)

  if (last == null) {
    return 0
  }

  const passed = time - last.to

  return 0.24 * Math.exp(-passed * 9) * Math.cos(passed * 24)
}

function springAfter(time: number, moment: number, speed: number) {
  const passed = time - moment

  if (passed < 0) {
    return 0
  }

  return Math.exp(-passed * speed) * Math.cos(passed * speed * 2.2)
}

// The camera is on a heavy cart: it follows the average of the next moments.
function placeCamera(time: number): { place: Place; goal: Place } {
  let sum = 0
  const looks = 40

  for (const look of Array(looks).keys()) {
    sum += placeMarble(Math.max(time - 0.75 + (look / looks) * 1.5, 0)).x
  }

  const follow = sum / looks
  const settle = easeBothEnds(keepShare((time - 11.6) / 2.4))

  return {
    place: [
      follow + 1.1 - settle * 0.7,
      3.35 + settle * 0.5,
      10.4 + settle * 1.2,
    ],
    goal: [follow + 0.35 - settle * 0.35, 0.72 + settle * 0.4, 0],
  }
}

export function directMarbleFilm(time: number): FilmPlaces {
  const { x, height } = placeMarble(time)
  const squash = squashAfter(time)
  const camera = placeCamera(time)
  const isOnButton = time >= 6 && time < 6.3
  let buttonPress = springAfter(time, 6.3, 7) * 0.8

  if (isOnButton) {
    buttonPress = easeBothEnds(keepShare((time - 6) / 0.09))
  }

  return {
    marble: [x, height - squash * RADIUS, 0],
    marbleSquash: squash,
    marbleTurn: -x / RADIUS,
    switchOn: easeBothEnds(keepShare((time - 2.8) / 0.35)),
    buttonPress,
    sliderFill: Math.min(Math.max(x, 11.6), 17),
    ringPulse: springAfter(time, 12, 4.5),
    confettiAge: Math.max(time - 12, 0),
    cameraPlace: camera.place,
    cameraGoal: camera.goal,
  }
}

const upright: FilmPlaces = {
  marble: [0, 0, 0],
  marbleSquash: 0,
  marbleTurn: 0,
  switchOn: 0,
  buttonPress: 0,
  sliderFill: 0,
  ringPulse: 0,
  confettiAge: 0,
}

export function directSeaFilm(time: number): FilmPlaces {
  const sway = Math.sin((time / 8) * 2 * Math.PI) * 0.18

  return {
    ...upright,
    cameraPlace: [sway, 2.2, 9.6],
    cameraGoal: [0, 1.75, -1.6],
  }
}

export function directTrainFilm(): FilmPlaces {
  return {
    ...upright,
    cameraPlace: [0.25, 2.35, 8.2],
    cameraGoal: [0, 2.05, 0],
  }
}

export function directSnowFilm(time: number): FilmPlaces {
  const sway = Math.sin((time / 8) * 2 * Math.PI) * 0.22

  return {
    ...upright,
    cameraPlace: [sway - 0.5, 1.95, 9.8],
    cameraGoal: [0, 1.95, -0.6],
  }
}
