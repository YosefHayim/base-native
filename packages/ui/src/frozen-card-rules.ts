export interface FrostPose {
  // 0 is a clear card, 1 one that is frozen from edge to edge.
  growth: number
  // How open the rubbed traces are. They freeze over when the finger stops.
  rub: number
}

interface FrostStep {
  pose: FrostPose
  goal: FrostPose
  seconds: number
}

const FREEZE_SECONDS = 1.9
const THAW_SECONDS = 0.75
const OPEN_SECONDS = 0.08
const HEAL_SECONDS = 1.1
const FERN_GROWS_FOR = 0.5

export function moveFrost({ pose, goal, seconds }: FrostStep): FrostPose {
  let growthSeconds = FREEZE_SECONDS
  let rubSeconds = OPEN_SECONDS

  if (goal.growth < pose.growth) {
    growthSeconds = THAW_SECONDS
  }

  if (goal.rub < pose.rub) {
    rubSeconds = HEAL_SECONDS
  }

  return {
    growth: moveToward(pose.growth, goal.growth, seconds / growthSeconds),
    rub: moveToward(pose.rub, goal.rub, seconds / rubSeconds),
  }
}

function moveToward(from: number, goal: number, step: number): number {
  if (goal > from) {
    return Math.min(from + step, goal)
  }

  return Math.max(from - step, goal)
}

// The stems come first, and their twigs follow one after the other.
export function readGrownShare(growth: number, startsAt: number): number {
  const passed = (growth - startsAt) / FERN_GROWS_FOR
  const share = Math.min(Math.max(passed, 0), 1)

  return 1 - (1 - share) ** 2
}
