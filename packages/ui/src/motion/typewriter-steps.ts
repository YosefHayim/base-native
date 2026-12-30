// The sums of a typewriter: which letter comes next, and how long it waits.
export interface TypingStep {
  lineIndex: number
  letterCount: number
  isErasing: boolean
}

export interface TypingPlan {
  letterCounts: readonly number[]
  isLooping: boolean
}

interface PauseChoice {
  step: TypingStep
  plan: TypingPlan
  lettersPerSecond: number
}

interface TypingTime extends PauseChoice {
  passedMilliseconds: number
}

interface LineOnScreen {
  step: TypingStep
  plan: TypingPlan
  lineIndex: number
  isMotionReduced: boolean
}

const READING_MILLISECONDS = 1800
const NEXT_LINE_MILLISECONDS = 320
const ERASING_SPEED = 2

export function isLastStep(step: TypingStep, plan: TypingPlan): boolean {
  if (plan.letterCounts.length == 0) {
    return true
  }

  if (plan.isLooping) {
    return false
  }

  const isLastLine = step.lineIndex == plan.letterCounts.length - 1

  return isLastLine && step.letterCount == plan.letterCounts[step.lineIndex]
}

export function moveOn(step: TypingStep, plan: TypingPlan): TypingStep {
  const nextLine = {
    lineIndex: (step.lineIndex + 1) % plan.letterCounts.length,
    letterCount: 0,
    isErasing: false,
  }

  if (step.isErasing && step.letterCount == 0) {
    return nextLine
  }

  if (step.isErasing) {
    return { ...step, letterCount: step.letterCount - 1 }
  }

  if (step.letterCount != plan.letterCounts[step.lineIndex]) {
    return { ...step, letterCount: step.letterCount + 1 }
  }

  if (plan.isLooping) {
    return { ...step, isErasing: true }
  }

  return nextLine
}

export function pickPause({
  step,
  plan,
  lettersPerSecond,
}: PauseChoice): number {
  const letterMilliseconds = 1000 / Math.max(lettersPerSecond, 1)

  if (step.isErasing) {
    return letterMilliseconds / ERASING_SPEED
  }

  const isLineTyped = step.letterCount == plan.letterCounts[step.lineIndex]

  if (isLineTyped && plan.isLooping) {
    return READING_MILLISECONDS
  }

  if (isLineTyped || step.letterCount == 0) {
    return NEXT_LINE_MILLISECONDS
  }

  return letterMilliseconds
}

// A busy phone comes back late. Then every letter that is due by now appears at
// once, so a text doesn't take longer on a slow phone.
export function typeFor({
  step,
  plan,
  lettersPerSecond,
  passedMilliseconds,
}: TypingTime): TypingStep {
  let shownStep = moveOn(step, plan)
  let millisecondsLeft =
    passedMilliseconds - pickPause({ step, plan, lettersPerSecond })

  while (isLastStep(shownStep, plan) == false) {
    const pause = pickPause({ step: shownStep, plan, lettersPerSecond })

    if (pause > millisecondsLeft) {
      return shownStep
    }

    millisecondsLeft -= pause
    shownStep = moveOn(shownStep, plan)
  }

  return shownStep
}

export function countShownLetters({
  step,
  plan,
  lineIndex,
  isMotionReduced,
}: LineOnScreen): number {
  const wholeLine = plan.letterCounts[lineIndex] ?? 0

  // Lines that share one place can't all stand still there, so the first does.
  if (isMotionReduced && plan.isLooping && lineIndex > 0) {
    return 0
  }

  if (isMotionReduced) {
    return wholeLine
  }

  if (lineIndex == step.lineIndex) {
    return step.letterCount
  }

  if (lineIndex < step.lineIndex && plan.isLooping == false) {
    return wholeLine
  }

  return 0
}
