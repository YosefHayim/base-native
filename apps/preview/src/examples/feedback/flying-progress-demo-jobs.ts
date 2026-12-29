import { useEffect, useState } from 'react'
import type { ProgressJob } from 'touchmade/flying-progress'

export interface DemoJob extends ProgressJob {
  // How much of it is done in one step.
  step: number
  // Breaks off here the first time.
  failsAt?: number
  // Nobody is told how far it is.
  isUnknown?: boolean
}

const STEP_MILLISECONDS = 140

// Stands in for the server that makes the files.
export function useDemoJobs(firstJobs: readonly DemoJob[] = []) {
  const [jobs, setJobs] = useState(firstJobs)
  const isAnyRunning = jobs.some(function isRunning(job) {
    return job.status == 'running'
  })

  useEffect(
    function workOnJobs() {
      if (isAnyRunning == false) {
        return
      }

      const work = setInterval(function doOneStep() {
        setJobs(function moveAll(current) {
          return current.map(moveJob)
        })
      }, STEP_MILLISECONDS)

      return function stopWork() {
        clearInterval(work)
      }
    },
    [isAnyRunning],
  )

  return {
    // The control is told null for a job that doesn't know.
    jobs: jobs.map(hideUnknownProgress),

    start(job: DemoJob) {
      setJobs(function addJob(current) {
        const otherJobs = current.filter(function isOther(shownJob) {
          return shownJob.id != job.id
        })

        return [...otherJobs, job]
      })
    },

    retry(jobId: string) {
      setJobs(function startAgain(current) {
        return current.map(function restart(job) {
          if (job.id != jobId) {
            return job
          }

          return { ...job, status: 'running', progress: 0, failsAt: 2 }
        })
      })
    },

    forgetFinished() {
      setJobs(function dropFinished(current) {
        return current.filter(function isNotFinished(job) {
          return job.status != 'done'
        })
      })
    },
  }
}

function moveJob(job: DemoJob): DemoJob {
  if (job.status != 'running') {
    return job
  }

  const progress = (job.progress ?? 0) + job.step

  if (job.failsAt != null && progress >= job.failsAt) {
    return { ...job, status: 'failed' }
  }

  if (progress >= 1) {
    return { ...job, status: 'done', progress: 1 }
  }

  return { ...job, progress }
}

function hideUnknownProgress(job: DemoJob): ProgressJob {
  if (job.isUnknown) {
    return { ...job, progress: null }
  }

  return job
}
