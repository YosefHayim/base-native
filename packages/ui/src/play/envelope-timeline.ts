interface Moment {
  starts: number
  ends: number
}

interface MeasuredStage {
  width: number
  height: number
}

// The whole opening is one time from 0 (sealed) to 1 (read). Closing runs the
// same time backwards, so a press halfway turns the movement around.
export const openingMoments = {
  sealBreaks: { starts: 0, ends: 0.1 },
  envelopeSinks: { starts: 0.06, ends: 0.38 },
  flapOpens: { starts: 0.08, ends: 0.38 },
  letterRises: { starts: 0.32, ends: 0.58 },
  letterComesForward: { starts: 0.58, ends: 0.78 },
  letterUnfolds: { starts: 0.66, ends: 0.92 },
  wordsAppear: { starts: 0.92, ends: 1 },
}

export const ENVELOPE_HEIGHT_SHARE = 0.65
export const LETTER_WIDTH_SHARE = 0.92

// How much of the envelope stays in sight under the open letter.
export const VISIBLE_POCKET_SHARE = 0.3

// A shorter letter would leave no room above the envelope for its open flap.
export const LEAST_LETTER_SHARE = 1.28

const FOLDED_LETTER_SCALE = 0.94
const MOST_POCKET_SHARE = 0.86
const LETTER_INSET_SHARE = 0.06
const EASING_STEPS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]

// The movement runs outside JavaScript on a phone, which knows straight lines
// only. So the soft start and stop become ten short straight ones.
export function easeOverMoment({ starts, ends }: Moment) {
  const inputRange = EASING_STEPS.map(function findTime(step) {
    return starts + (ends - starts) * step
  })

  const outputRange = EASING_STEPS.map(easeInAndOut)

  return { inputRange, outputRange }
}

function easeInAndOut(step: number): number {
  if (step < 0.5) {
    return 4 * step ** 3
  }

  return 1 - 4 * (1 - step) ** 3
}

// Places are measured from the top of the stage, where the open letter lies.
export function measureLetterPath({ width, height }: MeasuredStage) {
  const envelopeHeight = width * ENVELOPE_HEIGHT_SHARE
  const letterHeight = height - envelopeHeight * VISIBLE_POCKET_SHARE
  const foldLine = letterHeight / 2
  const openEnvelopeTop = height - envelopeHeight

  const foldedHeight = Math.min(
    foldLine * FOLDED_LETTER_SCALE,
    envelopeHeight * MOST_POCKET_SHARE,
  )

  return {
    foldLine,
    foldedScale: foldedHeight / Math.max(foldLine, 1),
    sealedEnvelopeShift: -openEnvelopeTop / 2,
    letterTopInPocket: openEnvelopeTop + envelopeHeight * LETTER_INSET_SHARE,
    letterTopWhenRisen: openEnvelopeTop - foldedHeight,
  }
}
