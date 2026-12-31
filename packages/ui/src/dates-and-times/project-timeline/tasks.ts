import { countDaysBetween } from '../event-calendar/times'
import { addDays } from '../week-strip/days'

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

export interface TaskChange {
  before: readonly TimelineTask[]
  after: readonly TimelineTask[]
}

export type TasksById = ReadonlyMap<string, TimelineTask>

// For every task the ones right before it and the ones right behind it.
interface TaskLinks {
  blockerIds: ReadonlyMap<string, readonly string[]>
  followerIds: ReadonlyMap<string, readonly string[]>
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

export function mapTasksById(tasks: readonly TimelineTask[]) {
  const tasksById = new Map<string, TimelineTask>()

  for (const task of tasks) {
    tasksById.set(task.id, task)
  }

  return tasksById
}

export function listConflicts(tasks: readonly TimelineTask[]): TaskConflict[] {
  const conflicts: TaskConflict[] = []
  const tasksById = mapTasksById(tasks)

  for (const task of tasks) {
    for (const blocker of listBlockers(task, tasksById)) {
      const daysTooEarly = countDaysTooEarly(task, blocker)

      if (daysTooEarly > 0) {
        conflicts.push({ taskId: task.id, blockerId: blocker.id, daysTooEarly })
      }
    }
  }

  return conflicts
}

// The tasks that must be finished first and are still there, each one once.
export function listBlockers(
  task: TimelineTask,
  tasksById: TasksById,
): TimelineTask[] {
  const blockers: TimelineTask[] = []

  for (const blockerId of new Set(task.waitsFor)) {
    const blocker = tasksById.get(blockerId)

    if (blocker != null && blockerId != task.id) {
      blockers.push(blocker)
    }
  }

  return blockers
}

function linkTasks(tasks: readonly TimelineTask[]): TaskLinks {
  const tasksById = mapTasksById(tasks)
  const blockerIds = new Map<string, string[]>()
  const followerIds = new Map<string, string[]>()

  for (const taskId of tasksById.keys()) {
    followerIds.set(taskId, [])
  }

  for (const [taskId, task] of tasksById) {
    const idsBefore = listBlockers(task, tasksById).map(readId)

    blockerIds.set(taskId, idsBefore)

    for (const blockerId of idsBefore) {
      followerIds.get(blockerId)?.push(taskId)
    }
  }

  return { blockerIds, followerIds }
}

function readId({ id }: TimelineTask): string {
  return id
}

// Every task that waits for this one, directly or behind others.
function listAllFollowerIds(
  id: string,
  { followerIds }: TaskLinks,
): Set<string> {
  const allFollowerIds = new Set(followerIds.get(id))

  // The set grows while it is read, until nobody else waits.
  for (const followerId of allFollowerIds) {
    for (const nextId of followerIds.get(followerId) ?? []) {
      allFollowerIds.add(nextId)
    }
  }

  return allFollowerIds
}

// Every id comes after the ones before it. Ids in a circle never get their
// turn, and neither do the ones behind it, so those are missing.
function listInOrder(
  ids: ReadonlySet<string>,
  { blockerIds, followerIds }: TaskLinks,
): string[] {
  const openCounts = new Map<string, number>()

  for (const id of ids) {
    const openIds = (blockerIds.get(id) ?? []).filter(
      function isInGroup(blockerId) {
        return ids.has(blockerId)
      },
    )

    openCounts.set(id, openIds.length)
  }

  const idsInOrder = [...ids].filter(function hasNothingBefore(id) {
    return openCounts.get(id) == 0
  })

  // The list grows while it is read, until nobody else is free.
  for (const id of idsInOrder) {
    for (const followerId of followerIds.get(id) ?? []) {
      const openCount = openCounts.get(followerId)

      if (openCount == 1) {
        idsInOrder.push(followerId)
      }

      if (openCount != null) {
        openCounts.set(followerId, openCount - 1)
      }
    }
  }

  return idsInOrder
}

// Takes away what is free from the front and then from the back. What is left
// waits in a circle, or stands between two of them.
function listCircleIds(
  ids: ReadonlySet<string>,
  links: TaskLinks,
): Set<string> {
  const circleIds = new Set(ids)

  for (const id of listInOrder(circleIds, links)) {
    circleIds.delete(id)
  }

  const linksFromTheBack = {
    blockerIds: links.followerIds,
    followerIds: links.blockerIds,
  }

  for (const id of listInOrder(circleIds, linksFromTheBack)) {
    circleIds.delete(id)
  }

  return circleIds
}

// Moves the tasks behind a changed one as far as they must, and no further.
// Tasks that wait for each other in a circle can never fit, so they stay. It
// runs at every step of a finger, so it goes through the tasks only once.
export function moveFollowers(
  tasks: readonly TimelineTask[],
  changedId: string,
): TimelineTask[] {
  const links = linkTasks(tasks)
  const movableIds = listAllFollowerIds(changedId, links)

  for (const circleId of listCircleIds(movableIds, links)) {
    movableIds.delete(circleId)
  }

  const tasksById = mapTasksById(tasks)

  for (const id of listInOrder(movableIds, links)) {
    const task = tasksById.get(id)

    if (task != null) {
      const dayCount = countMostDaysTooEarly(task, tasksById)

      tasksById.set(id, moveTask(task, { grip: 'all', dayCount }))
    }
  }

  return tasks.map(function pickMovedTask(task) {
    return tasksById.get(task.id) ?? task
  })
}

function countMostDaysTooEarly(task: TimelineTask, tasksById: TasksById) {
  let mostDays = 0

  for (const blocker of listBlockers(task, tasksById)) {
    mostDays = Math.max(mostDays, countDaysTooEarly(task, blocker))
  }

  return mostDays
}

// True until somebody else moves a task that this change has moved.
export function isStillAsLeft(
  tasks: readonly TimelineTask[],
  { before, after }: TaskChange,
): boolean {
  const tasksById = mapTasksById(tasks)
  const beforeById = mapTasksById(before)

  return after.every(function isStillThere(taskAfter) {
    const taskBefore = beforeById.get(taskAfter.id)

    if (taskBefore == null || hasSameDays(taskBefore, taskAfter)) {
      return true
    }

    const task = tasksById.get(taskAfter.id)

    return task != null && hasSameDays(task, taskAfter)
  })
}

// Gives back only the days, so a name the app changed meanwhile stays.
export function takeBackDays(
  tasks: readonly TimelineTask[],
  { before, after }: TaskChange,
): TimelineTask[] {
  const beforeById = mapTasksById(before)
  const afterById = mapTasksById(after)

  return tasks.map(function takeBackTask(task) {
    const taskBefore = beforeById.get(task.id)
    const taskAfter = afterById.get(task.id)

    if (taskBefore == null || taskAfter == null) {
      return task
    }

    if (hasSameDays(taskBefore, taskAfter)) {
      return task
    }

    return { ...task, from: taskBefore.from, to: readTaskEnd(taskBefore) }
  })
}

function hasSameDays(one: TimelineTask, other: TimelineTask): boolean {
  const isSameStart = one.from.getTime() == other.from.getTime()

  return (
    isSameStart && readTaskEnd(one).getTime() == readTaskEnd(other).getTime()
  )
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
