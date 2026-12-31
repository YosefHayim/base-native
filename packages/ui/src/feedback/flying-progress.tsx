import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import type { IconName } from '../icons/icon-registry'
import { FlyingRing } from './flying-progress-flight'
import {
  createProgressViews,
  type FlyingProgressWords,
  type ProgressRoom,
  SharedProgressRoom,
  useProgressRoom,
} from './flying-progress-parts'
import {
  followBatch,
  isOnlyFailedLeft,
  type JobBatch,
  listJobsToFly,
  listJustEnded,
  type ProgressJob,
} from './flying-progress-rules'

export type { FlyingProgressWords } from './flying-progress-parts'
export type { ProgressJob } from './flying-progress-rules'
export { FlyingProgressTarget } from './flying-progress-target'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    flyingProgress: FlyingProgressWords
  }
}

// All of them are only heard, with a screen reader.
const englishWords = {
  running(count: number) {
    return `${count} in progress`
  },
  percent(percent: number) {
    return `${percent}%`
  },
  ready(count: number) {
    return `${count} ready`
  },
  failed(count: number) {
    return `${count} failed`
  },
  tryAgainHint: 'Tries what failed again',
  jobReady(name: string) {
    return `${name} is ready`
  },
  jobFailed(name: string) {
    return `${name} failed`
  },
}

interface FlyingProgressProps {
  // Everything that runs, is ready or failed. Take out what somebody has seen.
  jobs: readonly ProgressJob[]
  // Runs for each failed job when somebody presses the target and nothing else
  // runs or is ready.
  onRetry?: (jobId: string) => void
  // What is in the ring on its way.
  icon?: IconName
  // The screen, with the buttons and the target in it.
  children: ReactNode
  words?: Partial<FlyingProgressWords>
  style?: StyleProp<ViewStyle>
}

interface SeenJobs {
  jobs: readonly ProgressJob[]
  batch: JobBatch
  flyingJobIds: readonly string[]
  // The start of every ring that left, in order.
  departures: readonly string[]
  landingCount: number
  // Goes up when the room changes its size while something flies.
  layoutCount: number
  // Said to a screen reader. Every news takes the other of the two places, so
  // the same words are said again when a job fails twice.
  news: SpokenNews
}

interface SpokenNews {
  first: string
  second: string
}

export function FlyingProgress({
  jobs,
  onRetry,
  icon = 'file',
  children,
  words: passedWords,
  style,
}: FlyingProgressProps) {
  const timeScale = useTimeScale()
  const words = useWords('flyingProgress', englishWords, passedWords)
  const roomView = useRef<ViewInstance>(null)
  const [seen, setSeen] = useState<SeenJobs>(function seeFirstJobs() {
    return {
      jobs,
      batch: followBatch([], jobs),
      flyingJobIds: [],
      departures: [],
      landingCount: 0,
      layoutCount: 0,
      news: { first: '', second: '' },
    }
  })

  if (seen.jobs != jobs) {
    const batch = followBatch(seen.batch, jobs)
    const stillFlying = seen.flyingJobIds.filter(function isStillThere(jobId) {
      return jobs.some(function isSame(job) {
        return job.id == jobId
      })
    })
    const jobsThatLeave: ProgressJob[] = []

    if (timeScale > 0) {
      jobsThatLeave.push(...listJobsToFly(seen.jobs, jobs))
    }

    const leavingIds = jobsThatLeave.map(function readId(job) {
      return job.id
    })
    const leftStarts = jobsThatLeave.map(function readStart(job) {
      return job.startId ?? ''
    })

    setSeen({
      ...seen,
      jobs,
      batch,
      flyingJobIds: [...stillFlying, ...leavingIds],
      departures: [...seen.departures, ...leftStarts],
      news: tellNews(seen.jobs),
    })
  }

  function tellNews(knownJobs: readonly ProgressJob[]) {
    const endedJobs = listJustEnded(knownJobs, jobs)

    if (endedJobs.length == 0) {
      return seen.news
    }

    const sentences = endedJobs.map(function describeEnd(job) {
      if (job.status == 'failed') {
        return words.jobFailed(job.name)
      }

      return words.jobReady(job.name)
    })

    const spokenWords = sentences.join(', ')

    if (seen.news.first == '') {
      return { first: spokenWords, second: '' }
    }

    return { first: '', second: spokenWords }
  }

  const land = useCallback(function land(jobId: string) {
    setSeen(function catchRing(current) {
      if (current.flyingJobIds.includes(jobId) == false) {
        return current
      }

      const flyingJobIds = current.flyingJobIds.filter(function isOther(id) {
        return id != jobId
      })

      return {
        ...current,
        flyingJobIds,
        landingCount: current.landingCount + 1,
      }
    })
  }, [])

  function landAll() {
    setSeen(function dropFlights(current) {
      if (current.flyingJobIds.length == 0) {
        return current
      }

      return { ...current, flyingJobIds: [] }
    })
  }

  // Nothing flies to a target that has left the screen.
  const [views] = useState(function openRoom() {
    return createProgressViews(landAll)
  })

  // After a new row or a turn of the phone the button and the target stand
  // somewhere else, so the rings on their way look for them again.
  function handleRoomLayout() {
    setSeen(function lookAgain(current) {
      if (current.flyingJobIds.length == 0) {
        return current
      }

      return { ...current, layoutCount: current.layoutCount + 1 }
    })
  }

  function readViews(job: ProgressJob) {
    return {
      room: roomView.current,
      start: views.readStart(job.startId),
      target: views.readTarget(),
    }
  }

  function retryFailedJobs() {
    for (const job of jobs) {
      if (job.status == 'failed') {
        onRetry?.(job.id)
      }
    }
  }

  const flyingJobs = jobs.filter(function isFlying(job) {
    return seen.flyingJobIds.includes(job.id)
  })
  const jobsAtTarget = jobs.filter(function hasArrived(job) {
    return seen.flyingJobIds.includes(job.id) == false
  })
  const room: ProgressRoom = {
    jobsAtTarget,
    batch: seen.batch,
    words,
    landingCount: seen.landingCount,
    departures: seen.departures,
    views,
    retry: null,
  }

  if (onRetry != null && isOnlyFailedLeft(jobs)) {
    room.retry = retryFailedJobs
  }

  return (
    <View
      collapsable={false}
      onLayout={handleRoomLayout}
      ref={roomView}
      style={style}
    >
      <SharedProgressRoom value={room}>{children}</SharedProgressRoom>

      {flyingJobs.map(function drawFlight(job) {
        return (
          <FlyingRing
            icon={icon}
            job={job}
            key={job.id}
            layoutCount={seen.layoutCount}
            onLand={land}
            readViews={readViews}
          />
        )
      })}

      <Announcement words={seen.news.first} />
      <Announcement words={seen.news.second} />
    </View>
  )
}

interface FlyingProgressStartProps {
  // The same as the startId of the jobs that leave from here.
  id: string
  // The button.
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function FlyingProgressStart({
  id,
  children,
  style,
}: FlyingProgressStartProps) {
  const { departures, views } = useProgressRoom()
  const view = useRef<ViewInstance>(null)
  const push = useAnimatedValue(0)

  const departuresFromHere = departures.filter(function isFromHere(startId) {
    return startId == id
  })
  const departureCount = departuresFromHere.length
  // A button that comes back doesn't give way for a ring that left long ago.
  const followed = useRef({ id, departureCount })

  useLayoutEffect(
    function joinRoom() {
      if (view.current == null) {
        return
      }

      return views.addStart(id, view.current)
    },
    [id, views],
  )

  // The ring pushes itself off, and the button gives way.
  useEffect(
    function giveWay() {
      const before = followed.current

      followed.current = { id, departureCount }

      if (before.id != id || departureCount <= before.departureCount) {
        return
      }

      push.setValue(1)

      const settling = Animated.spring(push, {
        toValue: 0,
        stiffness: 260,
        damping: 11,
        mass: 0.8,
        useNativeDriver: canUseNativeDriver(),
      })

      settling.start()

      return function stopSettling() {
        settling.stop()
      }
    },
    [departureCount, id, push],
  )

  return (
    <View collapsable={false} ref={view} style={style}>
      <Animated.View
        style={{
          transform: [
            {
              translateY: push.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 4],
              }),
            },
            {
              scale: push.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0.97],
              }),
            },
          ],
        }}
      >
        {children}
      </Animated.View>
    </View>
  )
}
