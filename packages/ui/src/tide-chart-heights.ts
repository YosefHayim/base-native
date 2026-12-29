export type TideTurnKind = 'high' | 'low'

// How high the water stood at one minute of the day. A minute before 0 or after
// 1439 belongs to the day before or after, and carries the curve over midnight.
export interface TideReading {
  minute: number
  height: number
  // Only for the times of high and low tide that a tide table says itself.
  turn?: TideTurnKind
}

export interface TideTurn {
  minute: number
  height: number
  kind: TideTurnKind
}

export type TideMovement = 'rising' | 'falling' | 'still'

// Readings close enough together to draw one curve through them.
export type TideStretch = readonly TideReading[]

export interface TideScale {
  lowest: number
  highest: number
  marks: number[]
}

const MOST_MARKS = 5
const LAST_MINUTE = 1439
const MINUTES_THE_CLOCK_GOES_BACK = 60

// The water between two readings is only told when they are close together. A
// longer gap could hide a whole tide, so it stays open.
export function listStretches(
  readings: readonly TideReading[],
  longestGap: number,
): TideStretch[] {
  const writtenReadings = readings.filter(function isWritten({
    minute,
    height,
  }) {
    return Number.isFinite(minute) && Number.isFinite(height)
  })
  const readingsByTime = sortByMinute(leaveOutRepeatedHour(writtenReadings))

  const stretches: TideReading[][] = []

  for (const reading of readingsByTime) {
    const lastStretch = stretches.at(-1)
    const readingBefore = lastStretch?.at(-1)

    if (lastStretch == null || readingBefore == null) {
      stretches.push([reading])
      continue
    }

    if (reading.minute - readingBefore.minute > longestGap) {
      stretches.push([reading])
      continue
    }

    lastStretch.push(reading)
  }

  return stretches
}

// In the night the clock goes back, a gauge writes the same minutes twice. Mixed
// together they would look like many small tides, so only the first time counts.
// Readings that step back more often are simply not in order.
function leaveOutRepeatedHour(
  readings: readonly TideReading[],
): readonly TideReading[] {
  const stepsBack = readings.filter(function comesNoLater(reading, position) {
    const readingBefore = readings[position - 1]

    return readingBefore != null && reading.minute <= readingBefore.minute
  })
  const firstRepeated = stepsBack[0]

  if (firstRepeated == null || stepsBack.length > 1) {
    return readings
  }

  const repeatedFrom = readings.indexOf(firstRepeated)
  const clockWentBackAt = readings[repeatedFrom - 1]?.minute ?? 0

  if (clockWentBackAt - firstRepeated.minute > MINUTES_THE_CLOCK_GOES_BACK) {
    return readings
  }

  return readings.filter(function isNew({ minute }, position) {
    return position < repeatedFrom || minute > clockWentBackAt
  })
}

// When a gauge and a tide table tell the same minute, the table knows the turn.
function sortByMinute(readings: readonly TideReading[]): TideReading[] {
  const sortedReadings = [...readings].sort(
    function byMinute(reading, otherReading) {
      if (reading.minute == otherReading.minute) {
        return Number(otherReading.turn != null) - Number(reading.turn != null)
      }

      return reading.minute - otherReading.minute
    },
  )

  return sortedReadings.filter(function isFirstOfMinute({ minute }, position) {
    return minute != sortedReadings[position - 1]?.minute
  })
}

// Null where the app said nothing about the water.
export function readTideHeight(
  minute: number,
  stretches: readonly TideStretch[],
): number | null {
  const stretch = findStretch(minute, stretches)

  if (stretch == null) {
    return null
  }

  const position = findReadingBefore(minute, stretch)
  const start = stretch[position]
  const end = stretch[position + 1]

  if (start == null) {
    return null
  }

  if (end == null || minute == start.minute) {
    return start.height
  }

  const minutesBetween = end.minute - start.minute

  return readBetween({
    start: start.height,
    end: end.height,
    startPull: readSlope(stretch, position) * minutesBetween,
    endPull: readSlope(stretch, position + 1) * minutesBetween,
    share: (minute - start.minute) / minutesBetween,
  })
}

export function readTideMovement(
  minute: number,
  stretches: readonly TideStretch[],
): TideMovement | null {
  const height = readTideHeight(minute, stretches)

  if (height == null) {
    return null
  }

  const nextHeight = readTideHeight(minute + 1, stretches)
  let change = 0

  if (nextHeight == null) {
    // At the last reading only the way it came is known.
    change = height - (readTideHeight(minute - 1, stretches) ?? height)
  } else {
    change = nextHeight - height
  }

  if (change > 0) {
    return 'rising'
  }

  if (change < 0) {
    return 'falling'
  }

  return 'still'
}

// High and low tides of this day. The first and the last reading are none by
// themselves, because nobody knows what the water did before and after.
export function listTurns(stretches: readonly TideStretch[]): TideTurn[] {
  const turns = stretches.flatMap(function listTurnsOfStretch(stretch) {
    const steps = stretch.filter(function hasNewHeight(reading, position) {
      return (
        reading.turn != null || reading.height != stretch[position - 1]?.height
      )
    })

    return steps.flatMap(function readTurn(reading, position) {
      const kind = readTurnKind(
        reading,
        steps[position - 1],
        steps[position + 1],
      )

      if (kind == null) {
        return []
      }

      return [{ minute: reading.minute, height: reading.height, kind }]
    })
  })

  return turns.filter(function isToday({ minute }) {
    return minute >= 0 && minute <= LAST_MINUTE
  })
}

// Behind a gap the water may have turned many times, so nothing is said of it.
export function findNextTurn(
  minute: number,
  stretches: readonly TideStretch[],
): TideTurn | undefined {
  const stretch = findStretch(minute, stretches)

  if (stretch == null) {
    return undefined
  }

  return listTurns([stretch]).find(function isAhead(turn) {
    return turn.minute > minute
  })
}

function readTurnKind(
  reading: TideReading,
  before: TideReading | undefined,
  after: TideReading | undefined,
): TideTurnKind | null {
  if (reading.turn != null) {
    return reading.turn
  }

  if (before == null || after == null) {
    return null
  }

  if (reading.height > before.height && reading.height > after.height) {
    return 'high'
  }

  if (reading.height < before.height && reading.height < after.height) {
    return 'low'
  }

  return null
}

// The scale starts and ends at a whole mark, with at most five steps, for
// meters as well as for feet.
export function readTideScale(stretches: readonly TideStretch[]): TideScale {
  const heights = stretches.flat().map(function readHeight({ height }) {
    return height
  })

  if (heights.length == 0) {
    return { lowest: 0, highest: 1, marks: [] }
  }

  const lowestReading = Math.min(...heights)
  const highestReading = Math.max(...heights)
  const markStep = pickMarkStep(highestReading - lowestReading)
  const firstMark = Math.floor(lowestReading / markStep)
  const lastMark = Math.max(Math.ceil(highestReading / markStep), firstMark + 1)

  const marks: number[] = []

  for (let mark = firstMark; mark <= lastMark; mark += 1) {
    marks.push(roundMark(mark * markStep))
  }

  return {
    lowest: firstMark * markStep,
    highest: lastMark * markStep,
    marks,
  }
}

function pickMarkStep(range: number): number {
  if (range == 0) {
    return 1
  }

  const smallestStep = range / MOST_MARKS
  const magnitude = 10 ** Math.floor(Math.log10(smallestStep))
  const roundSteps = [magnitude, magnitude * 2, magnitude * 5, magnitude * 10]

  return (
    roundSteps.find(function isLargeEnough(step) {
      return step >= smallestStep
    }) ?? magnitude * 10
  )
}

// 3 * 0.2 is 0.6000000000000001 to a computer.
function roundMark(mark: number): number {
  return Number(mark.toPrecision(6))
}

function findStretch(minute: number, stretches: readonly TideStretch[]) {
  return stretches.find(function covers(stretch) {
    const first = stretch[0]
    const last = stretch.at(-1)

    return (
      first != null &&
      last != null &&
      minute >= first.minute &&
      minute <= last.minute
    )
  })
}

function findReadingBefore(minute: number, stretch: TideStretch): number {
  return stretch.findLastIndex(function isBefore(reading) {
    return reading.minute <= minute
  })
}

// How fast the water moves at a reading. It never swings past a reading, and at
// high and low tide it stands still.
function readSlope(stretch: TideStretch, position: number): number {
  const slopeBefore = readStraightSlope(stretch, position - 1)
  const slopeAfter = readStraightSlope(stretch, position)

  if (slopeBefore == null || slopeAfter == null) {
    return slopeBefore ?? slopeAfter ?? 0
  }

  if (slopeBefore * slopeAfter <= 0) {
    return 0
  }

  const middle = (slopeBefore + slopeAfter) / 2
  const steepest = 2 * Math.min(Math.abs(slopeBefore), Math.abs(slopeAfter))

  return Math.sign(middle) * Math.min(Math.abs(middle), steepest)
}

function readStraightSlope(
  stretch: TideStretch,
  position: number,
): number | null {
  const start = stretch[position]
  const end = stretch[position + 1]

  if (start == null || end == null || start.minute == end.minute) {
    return null
  }

  return (end.height - start.height) / (end.minute - start.minute)
}

interface CurvePiece {
  start: number
  end: number
  startPull: number
  endPull: number
  share: number
}

// The usual cubic curve between two points with a known slope at each.
function readBetween({ start, end, startPull, endPull, share }: CurvePiece) {
  const left = 1 - share

  return (
    left * left * left * start +
    3 * left * left * share * (start + startPull / 3) +
    3 * left * share * share * (end - endPull / 3) +
    share * share * share * end
  )
}
