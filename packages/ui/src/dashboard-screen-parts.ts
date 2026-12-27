import type { ReactNode } from 'react'

import type { ChartSeries, ChartType } from './chart'

// How a number moved, in words, such as 12% more than last week.
export interface DashboardChange {
  line: string
  trend?: 'up' | 'down'
  // Down is not always bad: fewer returns are good.
  bad?: boolean
}

export interface DashboardNumber {
  id: string
  label: string
  // Already written for the reader, such as €2,480.
  amount: string
  change?: DashboardChange
  // The last few amounts, for a small line beside the number.
  history?: readonly number[]
  onPress?: () => void
}

export interface DashboardPeriod {
  id: string
  // Such as Week. With one period, no choice is shown.
  label: string
  // Says which days the number is about, such as Sales, last 7 days. Without it
  // the title of the part stands there.
  title?: string
  amount: string
  change?: DashboardChange
  series: readonly ChartSeries[]
}

export interface DashboardTask {
  id: string
  title: string
  line?: string
  late?: boolean
  done?: boolean
  onPress?: () => void
}

interface DashboardPartSettings {
  id: string
  // One part can wait or fail while the others are already there.
  state?: 'ready' | 'loading' | 'failed'
  onRetry?: () => void
}

export interface DashboardNumbers extends DashboardPartSettings {
  kind: 'numbers'
  title?: string
  numbers: readonly DashboardNumber[]
}

export interface DashboardChart extends DashboardPartSettings {
  kind: 'chart'
  title: string
  type?: ChartType
  periods: readonly DashboardPeriod[]
  formatValue?: (amount: number) => string
  // How the axis writes the same numbers, such as €11k. Keep it short.
  formatTick?: (amount: number) => string
}

export interface DashboardTasks extends DashboardPartSettings {
  kind: 'tasks'
  title: string
  tasks: readonly DashboardTask[]
}

export interface DashboardOwnPart extends DashboardPartSettings {
  kind: 'own'
  title?: string
  children: ReactNode
}

export type DashboardPart =
  DashboardNumbers | DashboardChart | DashboardTasks | DashboardOwnPart

// What was pressed on this screen, over what the app said.
export type DoneTasks = Readonly<Record<string, boolean>>

export function isTaskDone(task: DashboardTask, doneTasks: DoneTasks): boolean {
  const isPressedDone = doneTasks[task.id]

  if (isPressedDone != null) {
    return isPressedDone
  }

  return task.done == true
}

function listOpenTasks(
  tasks: readonly DashboardTask[],
  doneTasks: DoneTasks,
): DashboardTask[] {
  return tasks.filter(function isOpen(task) {
    return isTaskDone(task, doneTasks) == false
  })
}

export interface DashboardDay {
  taskCount: number
  openCount: number
}

// Null while a list of tasks is still missing: nobody may hear that the day is
// done because their tasks didn't load.
export function readDay(
  parts: readonly DashboardPart[],
  doneTasks: DoneTasks,
): DashboardDay | null {
  const taskLists = parts.filter(function hasTasks(part) {
    return part.kind == 'tasks'
  })

  const isMissingTasks = taskLists.some(function isNotThere({ state }) {
    return state == 'loading' || state == 'failed'
  })

  if (taskLists.length == 0 || isMissingTasks) {
    return null
  }

  const allTasks = taskLists.flatMap(function readTasks({ tasks }) {
    return tasks
  })

  return {
    taskCount: allTasks.length,
    openCount: listOpenTasks(allTasks, doneTasks).length,
  }
}

// The one task to look at now: what is late comes first, then the app's order.
export function pickNextTask(
  tasks: readonly DashboardTask[],
  doneTasks: DoneTasks,
): DashboardTask | null {
  const [firstOpenTask, ...laterTasks] = listOpenTasks(tasks, doneTasks)

  if (firstOpenTask == null) {
    return null
  }

  const lateTask = [firstOpenTask, ...laterTasks].find(
    function isTaskLate(task) {
      return task.late == true
    },
  )

  return lateTask ?? firstOpenTask
}

interface FoldedTasks {
  shownTasks: DashboardTask[]
  foldedTasks: DashboardTask[]
}

// Under a leading task the finished ones fold away at once. In a quiet list
// nothing moves under the finger: it folds when the last one is done.
export function foldDoneTasks(
  tasks: readonly DashboardTask[],
  doneTasks: DoneTasks,
  isLeading: boolean,
): FoldedTasks {
  const openTasks = listOpenTasks(tasks, doneTasks)

  if (isLeading == false && openTasks.length > 0) {
    return { shownTasks: [...tasks], foldedTasks: [] }
  }

  const foldedTasks = tasks.filter(function isFinished(task) {
    return isTaskDone(task, doneTasks)
  })

  return { shownTasks: openTasks, foldedTasks }
}

// Big numbers stay on one line of a small phone, however long they are.
export function pickFigureSize(amount: string): number {
  if (amount.length <= 7) {
    return 60
  }

  if (amount.length <= 10) {
    return 46
  }

  return 34
}

// A part without anything in it would leave a title over nothing.
export function listFilledParts(
  parts: readonly DashboardPart[],
): DashboardPart[] {
  return parts.filter(function hasSomething(part) {
    if (part.state == 'loading' || part.state == 'failed') {
      return true
    }

    if (part.kind == 'numbers') {
      return part.numbers.length > 0
    }

    if (part.kind == 'chart') {
      return part.periods.length > 0
    }

    if (part.kind == 'tasks') {
      return part.tasks.length > 0
    }

    return true
  })
}
