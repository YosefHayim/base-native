import { PURPOSES_EDITION, type PurposeId, purposeIds } from './purposes'

const DAYS_AN_ANSWER_COUNTS = 183
const MILLISECONDS_IN_DAY = 24 * 60 * 60 * 1000

export interface VisitorAnswer {
  // The edition of the purposes that this visitor read.
  edition: number
  answeredAt: number
  acceptedIds: readonly PurposeId[]
}

interface AskingMoment {
  answer: VisitorAnswer | null
  now: number
  isRefusedByBrowser: boolean
}

const nothingAccepted: readonly PurposeId[] = []

export function needsQuestion({
  answer,
  now,
  isRefusedByBrowser,
}: AskingMoment): boolean {
  if (isRefusedByBrowser) {
    return false
  }

  return isAnswerGood(answer, now) == false
}

export function readAcceptedIds({
  answer,
  now,
  isRefusedByBrowser,
}: AskingMoment): readonly PurposeId[] {
  if (isRefusedByBrowser || answer == null) {
    return nothingAccepted
  }

  if (isAnswerGood(answer, now)) {
    return answer.acceptedIds
  }

  return nothingAccepted
}

function isAnswerGood(answer: VisitorAnswer | null, now: number): boolean {
  if (answer == null || answer.edition != PURPOSES_EDITION) {
    return false
  }

  return now < readAnswerEnd(answer)
}

export function readAnswerEnd(answer: VisitorAnswer): number {
  return answer.answeredAt + DAYS_AN_ANSWER_COUNTS * MILLISECONDS_IN_DAY
}

// The note on the device, such as "1|1798460000000|visits,use".
export function writeAnswerNote(answer: VisitorAnswer): string {
  const { edition, answeredAt, acceptedIds } = answer

  return `${edition}|${answeredAt}|${acceptedIds.join(',')}`
}

export function readAnswerNote(note: string | null): VisitorAnswer | null {
  if (note == null) {
    return null
  }

  const [edition, answeredAt, acceptedList] = note.split('|')

  if (acceptedList == null) {
    return null
  }

  const writtenIds = acceptedList.split(',')
  const acceptedIds = purposeIds.filter(function isWritten(purposeId) {
    return writtenIds.includes(purposeId)
  })

  return {
    edition: Number(edition),
    answeredAt: Number(answeredAt),
    acceptedIds,
  }
}
