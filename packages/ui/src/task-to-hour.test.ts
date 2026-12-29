import { describe, expect, it } from 'vitest'

import {
  findFirstFreeTime,
  type HourTask,
  listDayEvents,
  listOpenTasks,
  moveBeginning,
  pickBeginning,
  pickDropZone,
} from './task-to-hour-rules'

const day = { from: 540, to: 720 }
const list = { left: 0, top: 0, width: 200, height: 400 }
const dayBox = { left: 220, top: 0, width: 300, height: 400 }

const planned: HourTask[] = [
  { id: 'call', title: 'Call', minutes: 30, from: 540 },
  { id: 'bank', title: 'Bank', minutes: 45 },
  { id: 'gift', title: 'Gift', minutes: 60, from: null },
]

describe('giving a task its hour', function describeHour() {
  it('lands on the nearest step', function check() {
    expect(pickBeginning({ minute: 592, minutes: 30, step: 15, day })).toBe(585)
    expect(pickBeginning({ minute: 593, minutes: 30, step: 15, day })).toBe(600)
  })

  it('never begins before the day', function check() {
    expect(pickBeginning({ minute: 400, minutes: 30, step: 15, day })).toBe(540)
  })

  it('never ends after the day', function check() {
    expect(pickBeginning({ minute: 715, minutes: 50, step: 15, day })).toBe(670)
  })

  it('fills the day when it is longer than the day', function check() {
    const wholeDay = [{ id: 'move', title: 'Move', minutes: 600, from: 540 }]
    const [event] = listDayEvents(wholeDay, day)

    expect(pickBeginning({ minute: 650, minutes: 600, step: 15, day })).toBe(
      540,
    )
    expect(event).toMatchObject({ from: 540, to: 720 })
  })
})

describe('moving a task that has an hour', function describeMoving() {
  const plannedDay = { step: 15, day }

  it('keeps an odd hour until it really moves', function check() {
    const odd = { from: 547, minutes: 30 }

    expect(moveBeginning(odd, 0, plannedDay)).toBe(547)
    expect(moveBeginning(odd, 20, plannedDay)).toBe(570)
  })

  it('may stay past the end of the day', function check() {
    const late = { from: 660, minutes: 120 }

    expect(moveBeginning(late, 0, plannedDay)).toBe(660)
    expect(moveBeginning(late, -30, plannedDay)).toBe(630)
  })
})

describe('finding a free hour for a pressed task', function describeFree() {
  function findFor(minutes: number, tasks: HourTask[], earliest = 540) {
    return findFirstFreeTime({ tasks, minutes, step: 15, day, earliest })
  }

  it('takes the first place that is long enough', function check() {
    const tasks: HourTask[] = [
      { id: 'call', title: 'Call', minutes: 30, from: 540 },
      { id: 'team', title: 'Team', minutes: 30, from: 600 },
    ]

    expect(findFor(30, tasks)).toBe(570)
    expect(findFor(45, tasks)).toBe(630)
  })

  it('never proposes an hour that is over', function check() {
    expect(findFor(30, [], 611)).toBe(615)
  })

  it('stands beside others on a full day', function check() {
    const tasks: HourTask[] = [
      { id: 'fair', title: 'Fair', minutes: 180, from: 540 },
    ]

    expect(findFor(30, tasks)).toBe(540)
  })
})

describe('letting go of a task', function describeDrop() {
  function dropAt(x: number, y: number) {
    return pickDropZone({ finger: { x, y }, list, day: dayBox })
  }

  it('goes back to the list only over the list', function check() {
    expect(dropAt(100, 200)).toBe('list')
    expect(dropAt(300, 200)).toBe('day')
    expect(dropAt(300, 700)).toBe('nowhere')
  })

  it('still means the day just outside its edge', function check() {
    expect(dropAt(530, 200)).toBe('day')
  })
})

it('keeps a task without an hour in the list', function check() {
  const openIds = listOpenTasks(planned).map(function readId(task) {
    return task.id
  })

  expect(openIds).toEqual(['bank', 'gift'])
})
