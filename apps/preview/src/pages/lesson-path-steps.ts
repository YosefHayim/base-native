import type { LessonStep } from 'base-native/lesson-path'

import copy from '@/copy/lesson-path.json'

interface WrittenStep {
  id: string
  label: string
  description?: string
  kind?: string
}

// A JSON file only knows words, so the kinds are read out of them here.
function readSteps(writtenSteps: readonly WrittenStep[]): LessonStep[] {
  return writtenSteps.map(function readStep({ kind, ...step }): LessonStep {
    if (kind == 'test') {
      return { ...step, kind: 'test' }
    }

    if (kind == 'reward') {
      return { ...step, kind: 'reward' }
    }

    return step
  })
}

export const musicSteps = readSteps(copy.showcaseSteps)
export const firstAidSteps = readSteps(copy.startSteps)
export const coffeeSteps = readSteps(copy.endSteps)
export const sampleSteps = readSteps(copy.sampleSteps)
