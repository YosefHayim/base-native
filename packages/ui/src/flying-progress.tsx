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
  type LayoutChangeEvent,
  type StyleProp,
  useAnimatedValue,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { Announcement } from './announcement'
import { FlyingRing } from './flying-progress-flight'
import {
  createProgressViews,
  type FlyingProgressWords,
  type ProgressRoom,
  SharedProgressRoom,
  useProgressRoom,
} from './flying-progress-room'
import {
  followBatch,
  type JobBatch,
  listJobsToFly,
  listJustEnded,
  type ProgressJob,
} from './flying-progress-rules'
import type { IconName } from './icon-registry'
import { canUseNativeDriver } from './native-driver'
import { useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

export type { FlyingProgressWords } from './flying-progress-room'
export type { ProgressJob } from './flying-progress-rules'
export { FlyingProgressTarget } from './flying-progress-target'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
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
  // Runs for each failed job when somebody presses the target.
  onRetry?: (jobId: string) => void
  // What is in the ring on its way.
  icon?: IconName
  // The screen, with the buttons and the target in it.
  children: ReactNode
  labels?: Partial<FlyingProgressWords>
  style?: StyleProp<ViewStyle>
}

interface SeenJobs {
  jobs: readonly ProgressJob[]
  batch: JobBatch
  flyingJobIds: readonly string[]
  // The start of every ring that left, in order.
  departures: readonly string[]
  landingCount: number
  // Said to a screen reader.
  news: string
}

export function FlyingProgress({
  jobs,
  onRetry,
  icon = 'file',
  children,
  labels,
  style,
}: FlyingProgressProps) {
  const timeScale = useTimeScale()
  const words = useWords('flyingProgress', englishWords, labels)
  const roomView = useRef<ViewInstance>(null)
  const [seen, setSeen] = useState<SeenJobs>(function seeFirstJobs() {
    return {
      jobs,
      batch: followBatch([], jobs),
      flyingJobIds: [],
      departures: [],
      landingCount: 0,
      news: '',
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

    return sentences.join(', ')
  }

  const land = useCallback(function land(jobId: string) {
    setSeen(function catchRing(current) {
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
  const roomSize = useRef('')

  // After a turn of the phone the target stands somewhere else.
  function handleRoomLayout({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout
    const nextSize = `${Math.round(width)} ${Math.round(height)}`

    if (roomSize.current == nextSize) {
      return
    }

    roomSize.current = nextSize
    landAll()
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

  if (onRetry != null) {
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
            onLand={land}
            readViews={readViews}
          />
        )
      })}

      <Announcement words={seen.news} />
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
      if (departureCount == 0) {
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
    [departureCount, push],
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
