import type { TimelineTask } from 'base-native/project-timeline'

import copy from '@/copy/project-timeline.json'

interface WrittenTask {
  id: string
  title: string
  from: string
  to?: string
  person?: string
  group?: string
  progress?: number
  milestone?: boolean
  waitsFor?: string[]
}

function readTask({ from, to, ...rest }: WrittenTask): TimelineTask {
  if (to == null) {
    return { ...rest, from: new Date(from) }
  }

  return { ...rest, from: new Date(from), to: new Date(to) }
}

export const shopTasks = copy.shopTasks.map(readTask)
export const earlyTasks = copy.earlyTasks.map(readTask)
export const shopToday = new Date(2027, 2, 9)
