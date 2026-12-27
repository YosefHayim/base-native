import { describe, expect, it } from 'vitest'

import {
  createScale,
  listLinePoints,
  listMonthCells,
  listWeekCells,
  readDayStart,
} from './project-timeline-scale'
import {
  countTaskDays,
  listConflicts,
  listRows,
  moveFollowers,
  moveTask,
  type TimelineTask,
} from './project-timeline-tasks'

function onMarch(date: number) {
  return new Date(2027, 2, date)
}

function makeTask(
  id: string,
  [from, to]: [number, number],
  waitsFor: string[] = [],
): TimelineTask {
  return { id, title: id, from: onMarch(from), to: onMarch(to), waitsFor }
}

function listDays(tasks: readonly TimelineTask[]) {
  return tasks.map(function describeDays({ id, from, to }) {
    return [id, from.getDate(), to?.getDate()]
  })
}

const permit = makeTask('permit', [1, 5])
const floor = makeTask('floor', [8, 12], ['permit'])
const paint = makeTask('paint', [15, 17], ['floor'])
const party: TimelineTask = {
  id: 'party',
  title: 'party',
  from: onMarch(17),
  milestone: true,
  waitsFor: ['paint'],
}

describe('changing a task', function describeChange() {
  it('moves by whole days and lasts as long as before', function check() {
    const moved = moveTask(floor, { grip: 'all', dayCount: 3 })

    expect(listDays([moved])).toEqual([['floor', 11, 15]])
    expect(countTaskDays(moved)).toBe(5)
  })

  it('lasts one day at least', function check() {
    const shorter = moveTask(floor, { grip: 'end', dayCount: -20 })

    expect(listDays([shorter])).toEqual([['floor', 8, 8]])
  })

  it('never gives a milestone a length', function check() {
    expect(moveTask(party, { grip: 'end', dayCount: 4 })).toBe(party)
  })
})

describe('tasks that wait for each other', function describeWaiting() {
  it('says how many days one begins too early', function check() {
    const late = moveTask(permit, { grip: 'end', dayCount: 4 })

    expect(listConflicts([late, floor, paint])).toEqual([
      { taskId: 'floor', blockerId: 'permit', daysTooEarly: 2 },
    ])
  })

  it('lets a milestone lie on the last day of the work', function check() {
    expect(listConflicts([paint, party])).toEqual([])
  })

  it('moves all tasks behind as far as they must', function check() {
    const late = moveTask(permit, { grip: 'end', dayCount: 7 })
    const tasks = moveFollowers([late, floor, paint, party], 'permit')

    expect(listDays(tasks)).toEqual([
      ['permit', 1, 12],
      ['floor', 13, 17],
      ['paint', 18, 20],
      ['party', 20, 20],
    ])
    expect(listConflicts(tasks)).toEqual([])
  })

  it('leaves tasks alone that still fit', function check() {
    const gap = makeTask('gap', [25, 26], ['permit'])
    const late = moveTask(permit, { grip: 'end', dayCount: 5 })
    const tasks = moveFollowers([late, gap], 'permit')

    expect(tasks[1]).toBe(gap)
  })

  it('waits for the later one of two', function check() {
    const windows = makeTask('windows', [8, 19], ['permit'])
    const open = makeTask('open', [15, 16], ['floor', 'windows'])
    const late = moveTask(permit, { grip: 'end', dayCount: 1 })
    const tasks = moveFollowers([late, floor, windows, open], 'permit')

    expect(listDays(tasks).at(-1)).toEqual(['open', 20, 21])
  })

  it('comes to an end when two wait for each other', function check() {
    const one = makeTask('one', [1, 5], ['two'])
    const two = makeTask('two', [3, 8], ['one'])

    expect(moveFollowers([one, two], 'one')).toEqual([one, two])
  })

  it('ignores a task that is no longer there', function check() {
    expect(listConflicts([makeTask('late', [1, 2], ['gone'])])).toEqual([])
  })
})

describe('the scale', function describeScale() {
  const scale = createScale({
    from: onMarch(10),
    to: onMarch(31),
    zoom: 'weeks',
    weekStartsOn: 1,
    leastWidth: 0,
  })

  it('begins with a whole week before the first task', function check() {
    expect(scale.firstDay).toEqual(onMarch(1))
    expect(scale.dayCount % 7).toBe(0)
  })

  it('keeps a day as wide over the change of the clocks', function check() {
    const before = readDayStart(scale, onMarch(27))
    const after = readDayStart(scale, onMarch(29))

    expect(after - before).toBe(2 * scale.dayWidth)
  })

  it('fills the scale with weeks, and with months without a gap', function check() {
    const months = listMonthCells(scale)
    const widthOfMonths = months.reduce(function add(total, month) {
      return total + month.width
    }, 0)

    expect(listWeekCells(scale)).toHaveLength(scale.dayCount / 7)
    expect(widthOfMonths).toBe(scale.width)
  })
})

describe('the line between two tasks', function describeLine() {
  it('goes straight on when there is room', function check() {
    const points = listLinePoints({ x: 100, y: 20 }, { x: 160, y: 64 })

    expect(points).toHaveLength(4)
  })

  it('turns in the middle when there is only a day between two tasks', function check() {
    const points = listLinePoints({ x: 100, y: 20 }, { x: 114, y: 64 })

    expect(points).toEqual([
      { x: 100, y: 20 },
      { x: 107, y: 20 },
      { x: 107, y: 64 },
      { x: 114, y: 64 },
    ])
  })

  it('goes back right below the upper bar when the next one begins earlier', function check() {
    const points = listLinePoints({ x: 100, y: 20 }, { x: 60, y: 64 })

    expect(points).toEqual([
      { x: 100, y: 20 },
      { x: 110, y: 20 },
      { x: 110, y: 36 },
      { x: 50, y: 36 },
      { x: 50, y: 64 },
      { x: 60, y: 64 },
    ])
  })
})

describe('groups', function describeGroups() {
  it('get a heading from their first to their last day', function check() {
    const rows = listRows([
      { ...permit, group: 'Before' },
      { ...floor, group: 'Before' },
      { ...paint, group: 'Work' },
    ])

    expect(rows[0]).toEqual({
      kind: 'group',
      name: 'Before',
      from: onMarch(1),
      to: onMarch(12),
    })
    expect(rows).toHaveLength(5)
  })
})
