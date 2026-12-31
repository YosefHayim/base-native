import { MILLISECONDS_IN_SECOND } from '../time-units'

export type IntervalKind = 'prepare' | 'work' | 'rest'

export interface IntervalStep {
  kind: IntervalKind
  seconds: number
  // Such as the name of an exercise. Without one it is the word for the kind.
  name?: string
}

// Seconds that had passed when it last started, and the time of that start. A
// stopped timer has no start.
export interface IntervalRun {
  seconds: number
  startedAt: number | null
}

export interface IntervalStart {
  // Nothing for the end of the workout.
  step: IntervalStep | undefined
  at: number
}

export interface IntervalPlace {
  index: number
  step: IntervalStep | undefined
  nextStep: IntervalStep | undefined
  // Seconds after the start of the whole workout.
  startsAt: number
  secondsLeft: number
  round: number
  isFinished: boolean
}

interface RoundPlan {
  prepare: number
  work: number
  rest: number
  rounds: number
}

// Within these seconds "back" means the step before, and later the start of
// this one.
const JUST_STARTED_SECONDS = 3

export const READY_RUN: IntervalRun = { seconds: 0, startedAt: null }

// Nobody rests after the last round.
export function planRounds({
  prepare,
  work,
  rest,
  rounds,
}: RoundPlan): IntervalStep[] {
  const wholeRounds = Array.from(
    { length: rounds },
    function createRound(): IntervalStep[] {
      return [
        { kind: 'work', seconds: work },
        { kind: 'rest', seconds: rest },
      ]
    },
  )

  const stepsWithoutLastRest = wholeRounds.flat().slice(0, -1)

  return keepStepsWithTime([
    { kind: 'prepare', seconds: prepare },
    ...stepsWithoutLastRest,
  ])
}

export function keepStepsWithTime(
  steps: readonly IntervalStep[],
): IntervalStep[] {
  return steps.filter(function takesTime(step) {
    return step.seconds > 0
  })
}

export function sumSeconds(steps: readonly IntervalStep[]): number {
  let seconds = 0

  for (const step of steps) {
    seconds += step.seconds
  }

  return seconds
}

export function countRounds(steps: readonly IntervalStep[]): number {
  const workSteps = steps.filter(function isWork(step) {
    return step.kind == 'work'
  })

  return workSteps.length
}

// Reads two times instead of counting ticks, so a phone that slept for five
// minutes is five minutes further.
export function readPassedSeconds(run: IntervalRun, now: number): number {
  if (run.startedAt == null) {
    return run.seconds
  }

  // A clock that was set back must not turn the timer back.
  const secondsSinceStart =
    Math.max(0, now - run.startedAt) / MILLISECONDS_IN_SECOND

  return run.seconds + secondsSinceStart
}

export function findPlace(
  steps: readonly IntervalStep[],
  passedSeconds: number,
): IntervalPlace {
  let startsAt = 0

  for (const [index, step] of steps.entries()) {
    const endsAt = startsAt + step.seconds

    if (passedSeconds < endsAt) {
      return {
        index,
        step,
        nextStep: steps[index + 1],
        startsAt,
        secondsLeft: endsAt - passedSeconds,
        round: countRounds(steps.slice(0, index + 1)),
        isFinished: false,
      }
    }

    startsAt = endsAt
  }

  return {
    index: steps.length,
    step: undefined,
    nextStep: undefined,
    startsAt,
    secondsLeft: 0,
    round: countRounds(steps),
    isFinished: true,
  }
}

export function findNextStart(
  steps: readonly IntervalStep[],
  passedSeconds: number,
): number {
  const place = findPlace(steps, passedSeconds)

  return passedSeconds + place.secondsLeft
}

export function findEarlierStart(
  steps: readonly IntervalStep[],
  passedSeconds: number,
): number {
  const place = findPlace(steps, passedSeconds)
  const secondsIntoStep = passedSeconds - place.startsAt
  const stepBefore = steps[place.index - 1]

  if (secondsIntoStep < JUST_STARTED_SECONDS && stepBefore != null) {
    return place.startsAt - stepBefore.seconds
  }

  return place.startsAt
}

// The times of the steps still to come, for the notifications of a phone that
// is locked. The last one is the end and has no step after it.
export function listIntervalStarts(
  steps: readonly IntervalStep[],
  run: IntervalRun,
): IntervalStart[] {
  const { startedAt } = run

  if (startedAt == null) {
    return []
  }

  const starts: IntervalStart[] = []
  let startsAt = 0

  for (const step of [...steps, undefined]) {
    if (startsAt > run.seconds) {
      starts.push({
        step,
        at: startedAt + (startsAt - run.seconds) * MILLISECONDS_IN_SECOND,
      })
    }

    startsAt += step?.seconds ?? 0
  }

  return starts
}

// Wakes exactly when the shown second changes.
export function readMillisecondsToNextSecond(secondsLeft: number): number {
  const nextWholeSecond = Math.ceil(secondsLeft) - 1

  return (secondsLeft - nextWholeSecond) * MILLISECONDS_IN_SECOND
}

// Work empties the ring and rest fills it again, so one step runs into the
// other and a full ring always means go.
export function readRingShare(
  step: IntervalStep | undefined,
  secondsLeft: number,
): number {
  if (step == null) {
    return 1
  }

  const shareLeft = Math.min(Math.max(secondsLeft / step.seconds, 0), 1)

  if (step.kind == 'work') {
    return shareLeft
  }

  return 1 - shareLeft
}
