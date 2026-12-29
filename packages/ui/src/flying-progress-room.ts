import { createContext, useContext } from 'react'
import type { ViewInstance } from 'react-native'
import type { JobBatch, ProgressJob } from './flying-progress-rules'

export interface FlyingProgressWords {
  running: (count: number) => string
  percent: (percent: number) => string
  ready: (count: number) => string
  failed: (count: number) => string
  tryAgainHint: string
  jobReady: (name: string) => string
  jobFailed: (name: string) => string
}

export interface ProgressRoom {
  // Without the ones that are still on their way.
  jobsAtTarget: readonly ProgressJob[]
  batch: JobBatch
  words: FlyingProgressWords
  // How many rings were caught so far.
  landingCount: number
  // How often a ring left each start.
  departures: readonly string[]
  views: ProgressViews
  retry: (() => void) | null
}

export type ProgressViews = ReturnType<typeof createProgressViews>

export const SharedProgressRoom = createContext<ProgressRoom | null>(null)

export function useProgressRoom(): ProgressRoom {
  const room = useContext(SharedProgressRoom)

  if (room == null) {
    throw new Error('Put FlyingProgress around its starts and its target.')
  }

  return room
}

// Knows where the buttons and the target stand right now.
export function createProgressViews(onTargetGone: () => void) {
  const starts = new Map<string, ViewInstance>()
  let target: ViewInstance | null = null

  return {
    readStart(startId: string | undefined) {
      if (startId == null) {
        return null
      }

      return starts.get(startId) ?? null
    },

    readTarget() {
      return target
    },

    addStart(startId: string, view: ViewInstance) {
      starts.set(startId, view)

      return function removeStart() {
        // Another button may have taken its name meanwhile.
        if (starts.get(startId) == view) {
          starts.delete(startId)
        }
      }
    },

    addTarget(view: ViewInstance) {
      target = view

      return function removeTarget() {
        if (target == view) {
          target = null
          onTargetGone()
        }
      }
    },
  }
}
