import { SECONDS_IN_MINUTE } from '../../dates-and-times/time-units'
import type { DrawnPerson } from '../../people/people-description'
import type { PollWords } from './words'

export interface PollOption {
  id: string
  label: string
  // Everybody's votes except the one of the person who holds the phone.
  votes: number
  // A few people the person knows, shown as small faces. A name is enough.
  voters?: readonly (string | PollVoter)[]
}

export interface PollVoter {
  name: string
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

export interface PollCount {
  id: string
  votes: number
  percent: number
}

interface PollVotes {
  options: readonly PollOption[]
  answer: readonly string[]
}

interface PollPress {
  chosenIds: readonly string[]
  pressedId: string
  multiple: boolean
}

interface UnroundedShare {
  id: string
  wholePercent: number
  leftover: number
}

const HOUR = 60 * SECONDS_IN_MINUTE
const DAY = 24 * HOUR

export function chooseOption({
  chosenIds,
  pressedId,
  multiple,
}: PollPress): string[] {
  if (chosenIds.includes(pressedId)) {
    return chosenIds.filter(function isKept(chosenId) {
      return chosenId != pressedId
    })
  }

  if (multiple) {
    return [...chosenIds, pressedId]
  }

  return [pressedId]
}

export function countVotes({ options, answer }: PollVotes): PollCount[] {
  const votesById = new Map<string, number>()

  for (const option of options) {
    let votes = option.votes

    if (answer.includes(option.id)) {
      votes += 1
    }

    votesById.set(option.id, votes)
  }

  const percents = sharePercents(votesById)

  return options.map(function countOption(option) {
    return {
      id: option.id,
      votes: votesById.get(option.id) ?? 0,
      percent: percents.get(option.id) ?? 0,
    }
  })
}

export function sumVotes(counts: readonly PollCount[]): number {
  let totalVotes = 0

  for (const count of counts) {
    totalVotes += count.votes
  }

  return totalVotes
}

// Rounded one by one, three equal answers would add up to 99. So the answers
// that lost the most by rounding down get the missing points.
function sharePercents(
  votesById: ReadonlyMap<string, number>,
): Map<string, number> {
  const percents = new Map<string, number>()
  const shares: UnroundedShare[] = []
  let totalVotes = 0

  for (const votes of votesById.values()) {
    totalVotes += votes
  }

  if (totalVotes == 0) {
    return percents
  }

  let missingPercent = 100

  for (const [id, votes] of votesById) {
    const exactPercent = (votes / totalVotes) * 100
    const wholePercent = Math.floor(exactPercent)

    missingPercent -= wholePercent
    shares.push({ id, wholePercent, leftover: exactPercent - wholePercent })
  }

  shares.sort(function byLargestLeftover(first, second) {
    return second.leftover - first.leftover
  })

  for (const [place, share] of shares.entries()) {
    if (place < missingPercent) {
      percents.set(share.id, share.wholePercent + 1)
      continue
    }

    percents.set(share.id, share.wholePercent)
  }

  return percents
}

type TimeLeftWords = Pick<
  PollWords,
  'daysLeft' | 'hoursLeft' | 'minutesLeft' | 'secondsLeft'
>

export function formatTimeLeft(
  secondsLeft: number,
  words: TimeLeftWords,
): string {
  if (secondsLeft >= 2 * DAY) {
    const daysLeft = Math.floor(secondsLeft / DAY)

    return words.daysLeft(daysLeft)
  }

  if (secondsLeft >= HOUR) {
    const hoursLeft = Math.floor(secondsLeft / HOUR)

    return words.hoursLeft(hoursLeft)
  }

  if (secondsLeft >= SECONDS_IN_MINUTE) {
    const minutesLeft = Math.floor(secondsLeft / SECONDS_IN_MINUTE)

    return words.minutesLeft(minutesLeft)
  }

  return words.secondsLeft(Math.ceil(secondsLeft))
}
