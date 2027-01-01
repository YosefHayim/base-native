import { useEffect, useRef, useState } from 'react'
import type { ViewInstance } from 'react-native'
import type { LivePoint } from 'touchmade/live-chart'
import { useIsOnScreen } from 'touchmade/parts/illustration-on-screen'

interface Feed {
  readValue: (step: number) => number
  milliseconds: number
  // How many values are there from the start.
  startCount: number
  isConnected?: boolean
}

interface FeedState {
  step: number
  points: readonly LivePoint[]
}

// 1 May 2027, 18:00. A fixed start, so built and live pages match.
const START_TIME = 1_809_194_400_000

// Stands in for a sensor. It rests while its chart is scrolled away.
export function useLiveFeed({
  readValue,
  milliseconds,
  startCount,
  isConnected = true,
}: Feed) {
  const picture = useRef<ViewInstance>(null)
  const isOnScreen = useIsOnScreen(picture)
  const [feed, setFeed] = useState<FeedState>(function createFeed() {
    return {
      step: startCount,
      points: createPoints(startCount, { readValue, milliseconds }),
    }
  })

  useEffect(
    function measureNowAndThen() {
      if (isOnScreen == false) {
        return
      }

      const measuring = setInterval(function measure() {
        setFeed(function goOn({ step, points }) {
          if (isConnected == false) {
            return { step: step + 1, points }
          }

          const point = {
            time: START_TIME + step * milliseconds,
            value: readValue(step),
          }

          return { step: step + 1, points: [...points.slice(1), point] }
        })
      }, milliseconds)

      return function stopMeasuring() {
        clearInterval(measuring)
      }
    },
    [isConnected, isOnScreen, milliseconds, readValue],
  )

  return { picture, points: feed.points }
}

export function createPoints(
  count: number,
  { readValue, milliseconds }: Pick<Feed, 'readValue' | 'milliseconds'>,
): LivePoint[] {
  const steps = Array.from({ length: count }).keys()

  return Array.from(steps, function createPoint(step) {
    return { time: START_TIME + step * milliseconds, value: readValue(step) }
  })
}

// Four values a second: hills, the legs that turn, and a sprint now and then.
export function readWatts(step: number) {
  const seconds = step / 4
  const hill = Math.sin(seconds / 11) * 38
  const legs = Math.sin(seconds * 1.7) * 9 + Math.sin(seconds * 4.1) * 6
  const sprint = Math.max(0, Math.sin(seconds / 7.3) - 0.82) * 420

  return Math.round(214 + hill + legs + sprint)
}

// Ten values a second.
export function readVibration(step: number) {
  const seconds = step / 10
  const load = Math.sin(seconds / 40) * 0.9 + Math.sin(seconds / 13) * 0.4
  const calm = 0.6 + Math.sin(seconds / 5.3) * 0.4
  const shaking = Math.sin(seconds * 9.7) * 0.2 + Math.sin(seconds * 23.1) * 0.1
  const knock = Math.max(0, Math.sin(seconds / 21) - 0.96) * 60

  return 4.2 + load + shaking * calm + knock
}

export function readPulse(step: number) {
  return Math.round(74 + Math.sin(step / 9) * 6 + Math.sin(step / 2.3) * 2)
}

export function readWaterLevel(step: number) {
  return Math.round(182 + step * 0.35 + Math.sin(step / 3) * 2)
}
