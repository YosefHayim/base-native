import { countDaysBetween } from './event-calendar-times'
import { addDays } from './week-strip-days'

export interface TimelineTask {
  id: string
  title: string
  from: Date
  // The last day of the work. A milestone needs none.
  to?: Date
  milestone?: boolean
  // From 0 to 1.
  progress?: number
  person?: string
  group?: string
  // The ids of the tasks that must be finished first.
  waitsFor?: readonly string[]
}

export type TaskGrip = 'all' | 'end'

export interface TaskMove {
  grip: TaskGrip
  dayCount: number
}

// A task that begins before the one it waits for is finished.
export interface TaskConflict {
  taskId: string
  blockerId: string
  daysTooEarly: number
}

export type TimelineRow =
  | { kind: 'group'; name: string; from: Date; to: Date }
  | { kind: 'task'; task: TimelineTask }

export function readTaskEnd({ from, to, milestone }: TimelineTask): Date {
  if (milestone || to == null || to < from) {
    return from
  }

  return to
}

export function countTaskDays(task: TimelineTask): number {
  return countDaysBetween(task.from, readTaskEnd(task)) + 1
}

export function moveTask(
  task: TimelineTask,
  { grip, dayCount }: TaskMove,
): TimelineTask {
  const end = readTaskEnd(task)

  if (dayCount == 0 || (grip == 'end' && task.milestone)) {
    return task
  }

  if (grip == 'all') {
    return {
      ...task,
      from: addDays(task.from, dayCount),
      to: addDays(end, dayCount),
    }
  }

  // It lasts one day at least.
  const wantedDays = countTaskDays(task) + dayCount
  const days = Math.max(1, wantedDays)

  return { ...task, to: addDays(task.from, days - 1) }
}

// A milestone may lie on the last day of the work before it. Work itself
// begins the day after.
export function countDaysTooEarly(
  task: TimelineTask,
  blocker: TimelineTask,
): number {
  let earliest = addDays(readTaskEnd(blocker), 1)

  if (task.milestone || blocker.milestone) {
    earliest = readTaskEnd(blocker)
  }

  return Math.max(0, countDaysBetween(task.from, earliest))
}

export function listConflicts(tasks: readonly TimelineTask[]): TaskConflict[] {
  const conflicts: TaskConflict[] = []

  for (const task of tasks) {
    for (const blocker of listBlockers(task, tasks)) {
      const daysTooEarly = countDaysTooEarly(task, blocker)

      if (daysTooEarly > 0) {
        conflicts.push({ taskId: task.id, blockerId: blocker.id, daysTooEarly })
      }
    }
  }

  return conflicts
}

export function listBlockers(
  task: TimelineTask,
  tasks: readonly TimelineTask[],
): TimelineTask[] {
  return tasks.filter(function isWaitedFor({ id }) {
    return id != task.id && task.waitsFor?.includes(id) == true
  })
}

// Every task that waits for this one, directly or behind others.
export function listFollowerIds(
  id: string,
  tasks: readonly TimelineTask[],
): Set<string> {
  const followerIds = new Set<string>()
  const openIds = [id]

  while (openIds.length > 0) {
    const openId = openIds.pop()

    for (const task of tasks) {
      const isWaiting = openId != null && task.waitsFor?.includes(openId)

      if (isWaiting && followerIds.has(task.id) == false) {
        followerIds.add(task.id)
        openIds.push(task.id)
      }
    }
  }

  return followerIds
}

// Moves the tasks behind a changed one as far as they must, and no further.
// Tasks that wait for each other in a circle can never fit, so they stay.
export function moveFollowers(
  tasks: readonly TimelineTask[],
  changedId: string,
): TimelineTask[] {
  const followerIds = listFollowerIds(changedId, tasks)
  let current = [...tasks]

  // One round carries a change one task further, so this is always enough.
  tasks.forEach(function carryChangeFurther() {
    const before = current

    current = before.map(function moveBehindBlockers(task) {
      const isInCircle = listFollowerIds(task.id, tasks).has(task.id)

      if (followerIds.has(task.id) == false || isInCircle) {
        return task
      }

      const delays = listBlockers(task, before).map(
        function readDelay(blocker) {
          return countDaysTooEarly(task, blocker)
        },
      )

      return moveTask(task, { grip: 'all', dayCount: Math.max(0, ...delays) })
    })
  })

  return current
}

export function listRows(tasks: readonly TimelineTask[]): TimelineRow[] {
  const rows: TimelineRow[] = []
  let lastGroup: string | undefined

  for (const task of tasks) {
    if (task.group != null && task.group != lastGroup) {
      const groupTasks = tasks.filter(function isInGroup({ group }) {
        return group == task.group
      })
      const { from, to } = readRange(groupTasks)

      rows.push({ kind: 'group', name: task.group, from, to })
    }

    lastGroup = task.group
    rows.push({ kind: 'task', task })
  }

  return rows
}

// The first and the last day of all tasks.
export function readRange(tasks: readonly TimelineTask[]) {
  const firstTask = tasks[0]
  let from = firstTask?.from ?? new Date(2027, 0, 4)
  let to = from

  for (const task of tasks) {
    const end = readTaskEnd(task)

    if (task.from < from) {
      from = task.from
    }

    if (end > to) {
      to = end
    }
  }

  return { from, to }
}
