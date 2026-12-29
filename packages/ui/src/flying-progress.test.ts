import { describe, expect, it } from 'vitest'

import {
  countJobs,
  followBatch,
  isOnlyFailedLeft,
  listJobsToFly,
  listJustEnded,
  type ProgressJob,
  planFlight,
  readBreakPercent,
  readPercent,
} from './flying-progress-rules'

const film: ProgressJob = {
  id: 'film',
  name: 'Summer film',
  status: 'running',
  progress: 0.8,
  startId: 'export',
}
const poster: ProgressJob = {
  id: 'poster',
  name: 'Poster',
  status: 'running',
  progress: 0.2,
  startId: 'export',
}
const finishedFilm: ProgressJob = { ...film, status: 'done' }
const failedFilm: ProgressJob = { ...film, status: 'failed' }

describe('which job flies', () => {
  it('flies when somebody just started it', () => {
    expect(listJobsToFly([film], [film, poster])).toEqual([poster])
  })

  it('stays at the target when it was running before', () => {
    expect(listJobsToFly([film], [film])).toEqual([])
  })

  it('does not fly again when it is tried again', () => {
    expect(listJobsToFly([failedFilm], [film])).toEqual([])
  })

  it('does not fly when nobody pressed a button for it', () => {
    const nightlyBackup: ProgressJob = {
      id: 'backup',
      name: 'Nightly backup',
      status: 'running',
      progress: 0.1,
    }

    expect(listJobsToFly([], [nightlyBackup])).toEqual([])
  })

  it('does not fly when it is finished already', () => {
    expect(listJobsToFly([], [finishedFilm])).toEqual([])
  })
})

describe('several jobs in one ring', () => {
  it('shows how far they are together', () => {
    const jobs = [film, poster]
    const batch = followBatch([], jobs)

    expect(readPercent(batch, jobs)).toBe(50)
  })

  it('never runs back when one of them is finished', () => {
    const batch = followBatch([], [film, poster])
    const laterJobs = [finishedFilm, poster]
    const laterBatch = followBatch(batch, laterJobs)

    expect(readPercent(laterBatch, laterJobs)).toBe(60)
  })

  it('leaves out what was finished before the first one started', () => {
    const jobs = [finishedFilm, poster]
    const batch = followBatch([], jobs)

    expect(readPercent(batch, jobs)).toBe(20)
  })

  it('has no number as long as one of them does not know', () => {
    const jobs = [film, { ...poster, progress: null }]
    const batch = followBatch([], jobs)

    expect(readPercent(batch, jobs)).toBeNull()
  })

  it('leaves a failed one out of the number', () => {
    const batch = followBatch([], [film, poster])
    const laterJobs = [failedFilm, poster]
    const laterBatch = followBatch(batch, laterJobs)

    expect(readPercent(laterBatch, laterJobs)).toBe(20)
  })

  it('counts what runs, what is ready and what failed apart', () => {
    const cover = { ...finishedFilm, id: 'cover' }

    expect(countJobs([failedFilm, poster, cover])).toEqual({
      running: 1,
      done: 1,
      failed: 1,
    })
  })

  it('never shows more than all of it or less than nothing', () => {
    const tooFar = { ...film, progress: 1.4 }
    const tooLittle = { ...film, progress: -3 }

    expect(readPercent(['film'], [tooFar])).toBe(100)
    expect(readPercent(['film'], [tooLittle])).toBe(0)
  })
})

describe('a press on the target', () => {
  it('tries again when only failed jobs are left', () => {
    expect(isOnlyFailedLeft([failedFilm])).toBe(true)
    expect(isOnlyFailedLeft([failedFilm, { ...failedFilm, id: 'b' }])).toBe(
      true,
    )
  })

  it('opens it while another job runs or is ready', () => {
    const readyPoster: ProgressJob = { ...poster, status: 'done' }

    expect(isOnlyFailedLeft([failedFilm, poster])).toBe(false)
    expect(isOnlyFailedLeft([failedFilm, readyPoster])).toBe(false)
  })

  it('opens it when nothing failed', () => {
    expect(isOnlyFailedLeft([])).toBe(false)
    expect(isOnlyFailedLeft([film])).toBe(false)
  })
})

describe('the end of a job', () => {
  it('is told once, and not for a job that ended before', () => {
    expect(listJustEnded([film], [finishedFilm])).toEqual([finishedFilm])
    expect(listJustEnded([finishedFilm], [finishedFilm])).toEqual([])
    expect(listJustEnded([], [failedFilm])).toEqual([])
  })

  it('keeps the place where a failed one broke off', () => {
    expect(readBreakPercent([failedFilm])).toBe(80)
    expect(readBreakPercent([{ ...failedFilm, progress: null }])).toBe(0)
  })
})

describe('the way to the target', () => {
  const room = { width: 390, height: 800 }
  const button = { left: 20, top: 500, width: 40, height: 40 }
  const targetsAtTheEdge = [
    { left: 350, top: 0, width: 40, height: 40 },
    { left: 0, top: 0, width: 40, height: 40 },
    { left: 350, top: 760, width: 40, height: 40 },
    { left: 0, top: 760, width: 40, height: 40 },
  ]

  it('ends exactly at the target', () => {
    const tab = { left: 310, top: 740, width: 40, height: 40 }
    const way = planFlight({ from: button, to: tab, room }, 40)

    expect(way.across.at(-1)).toBe(310)
    expect(way.down.at(-1)).toBe(740)
  })

  it('is tossed over and never sags on the way down to a tab', () => {
    const tabs = [
      { left: 220, top: 740, width: 40, height: 40 },
      { left: 100, top: 740, width: 40, height: 40 },
    ]
    const middleButton = { left: 160, top: 500, width: 40, height: 40 }

    for (const tab of tabs) {
      const way = planFlight({ from: middleButton, to: tab, room }, 40)
      const halfwayMoment = 6
      const straightDown = (middleButton.top + tab.top) / 2
      const straightAcross = (middleButton.left + tab.left) / 2
      const sideOfTheTab = Math.sign(tab.left - middleButton.left)
      const swing = (way.across[halfwayMoment] ?? 0) - straightAcross

      expect(way.down[halfwayMoment]).toBeLessThan(straightDown)
      // It swings out to the side where the tab is.
      expect(swing * sideOfTheTab).toBeGreaterThan(0)
    }
  })

  it('never leaves the screen, wherever the target is', () => {
    for (const target of targetsAtTheEdge) {
      const way = planFlight({ from: button, to: target, room }, 40)

      expect(Math.min(...way.across)).toBeGreaterThanOrEqual(0)
      expect(Math.max(...way.across)).toBeLessThanOrEqual(350)
      expect(Math.min(...way.down)).toBeGreaterThanOrEqual(0)
      expect(Math.max(...way.down)).toBeLessThanOrEqual(760)
    }
  })
})
