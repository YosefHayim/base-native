import {
  describePlace,
  type PicturePlace,
  type RoomSize,
  readPlaceOnWay,
} from '../../media/flying-picture/way'

export interface ProgressJob {
  id: string
  // What is being made, such as the name of the file. Said to a screen reader.
  name: string
  status: 'running' | 'done' | 'failed'
  // From 0 to 1, or null while nobody knows.
  progress: number | null
  // The FlyingProgressStart it leaves from. Without it, it starts at the target.
  startId?: string
}

export interface JobCounts {
  running: number
  done: number
  failed: number
}

// The jobs that ran at the same time and are shown as one ring.
export type JobBatch = readonly string[]

export interface FlightEnds {
  from: PicturePlace
  to: PicturePlace
  room: RoomSize
}

const WHOLE_PERCENT = 100
const BOW_OF_THE_WAY = 0.34
const SMALLEST_BOW = 36
const LARGEST_BOW = 130

// A target this little to the side is right above or below the button.
const STRAIGHT_UP_OR_DOWN = 24

// The share of the way at each moment that is told below.
export const FLIGHT_MOMENTS = [
  0, 0.08, 0.17, 0.25, 0.33, 0.42, 0.5, 0.58, 0.67, 0.75, 0.83, 0.92, 1,
]

export function countJobs(jobs: readonly ProgressJob[]): JobCounts {
  function countWith(status: ProgressJob['status']) {
    const jobsWithStatus = jobs.filter(function hasStatus(job) {
      return job.status == status
    })

    return jobsWithStatus.length
  }

  return {
    running: countWith('running'),
    done: countWith('done'),
    failed: countWith('failed'),
  }
}

// A press on the target then tries again. While something else runs or is ready,
// there is more to see there, so the press opens the target.
export function isOnlyFailedLeft(jobs: readonly ProgressJob[]): boolean {
  const { running, done, failed } = countJobs(jobs)

  return failed > 0 && running == 0 && done == 0
}

// Only a job that somebody just started flies. One that was known before, or
// that is finished already, has nothing to show on the way.
export function listJobsToFly(
  knownJobs: readonly ProgressJob[],
  jobs: readonly ProgressJob[],
): ProgressJob[] {
  return jobs.filter(function wasJustStarted(job) {
    const isKnown = knownJobs.some(function isSame(knownJob) {
      return knownJob.id == job.id
    })

    return isKnown == false && job.status == 'running' && job.startId != null
  })
}

// A finished job stays in the ring until the others are finished too, so the
// ring doesn't run back. When nothing runs any more, the next ring is a new one.
export function followBatch(
  batch: JobBatch,
  jobs: readonly ProgressJob[],
): JobBatch {
  const runningJobs = jobs.filter(function isRunning(job) {
    return job.status == 'running'
  })

  if (runningJobs.length == 0) {
    return []
  }

  const jobsOfBatch = jobs.filter(function belongsToBatch(job) {
    return job.status == 'running' || batch.includes(job.id)
  })

  return jobsOfBatch.map(function readId(job) {
    return job.id
  })
}

// From 0 to 100 for all of them together, or null when one of them doesn't know.
export function readPercent(
  batch: JobBatch,
  jobs: readonly ProgressJob[],
): number | null {
  const countedJobs = jobs.filter(function isCounted(job) {
    return batch.includes(job.id) && job.status != 'failed'
  })

  if (countedJobs.length == 0) {
    return null
  }

  let percentTogether = 0

  for (const job of countedJobs) {
    const percent = readPercentOfJob(job)

    if (percent == null) {
      return null
    }

    percentTogether += percent
  }

  return percentTogether / countedJobs.length
}

export function readPercentOfJob(job: ProgressJob): number | null {
  if (job.status == 'done') {
    return WHOLE_PERCENT
  }

  if (job.progress == null || Number.isNaN(job.progress)) {
    return null
  }

  return Math.min(1, Math.max(0, job.progress)) * WHOLE_PERCENT
}

// Where a failed ring broke off: as far as the first failed job had come.
export function readBreakPercent(jobs: readonly ProgressJob[]): number {
  const failedJob = jobs.find(function isFailed(job) {
    return job.status == 'failed'
  })

  if (failedJob == null) {
    return 0
  }

  return readPercentOfJob(failedJob) ?? 0
}

// The jobs that ended while somebody was on the screen, to say so.
export function listJustEnded(
  knownJobs: readonly ProgressJob[],
  jobs: readonly ProgressJob[],
): ProgressJob[] {
  return jobs.filter(function endedNow(job) {
    const wasRunning = knownJobs.some(function isSame(knownJob) {
      return knownJob.id == job.id && knownJob.status == 'running'
    })

    return wasRunning && job.status != 'running'
  })
}

// A curve like that of something tossed over: it bows up when it goes to the
// side, and to the middle of the screen when it goes straight up or down. The
// ring never leaves the room on the way.
export function planFlight({ from, to, room }: FlightEnds, side: number) {
  const halfway = readPlaceOnWay(from, to, 0.5)
  const across = to.left - from.left
  const down = to.top - from.top
  const distance = Math.max(1, Math.hypot(across, down))
  const bow = keepBetween(distance * BOW_OF_THE_WAY, SMALLEST_BOW, LARGEST_BOW)

  // The bow stands square on the straight way, on its upper side.
  let bowAcross = (Math.sign(across) * down * bow) / distance
  const bowUp = (Math.abs(across) * bow) / distance

  if (Math.abs(across) < STRAIGHT_UP_OR_DOWN) {
    bowAcross = bow

    if (halfway.left + halfway.width / 2 > room.width / 2) {
      bowAcross = -bow
    }
  }

  // The curve only comes half as far as the point that pulls it.
  const pullingPlace: PicturePlace = {
    ...halfway,
    left: keepBetween(
      halfway.left + bowAcross * 2,
      0,
      room.width - halfway.width,
    ),
    top: keepBetween(halfway.top - bowUp * 2, 0, room.height - halfway.height),
  }

  const stops = FLIGHT_MOMENTS.map(function drawStop(share) {
    const fromStart = readPlaceOnWay(from, pullingPlace, share)
    const toEnd = readPlaceOnWay(pullingPlace, to, share)
    const place = readPlaceOnWay(fromStart, toEnd, share)

    return describePlace(place, side)
  })

  return {
    across: stops.map(function readAcross(stop) {
      return stop.translateX
    }),
    down: stops.map(function readDown(stop) {
      return stop.translateY
    }),
    scale: stops.map(function readScale(stop) {
      return stop.scale
    }),
  }
}

function keepBetween(wanted: number, least: number, most: number) {
  return Math.max(least, Math.min(most, wanted))
}
