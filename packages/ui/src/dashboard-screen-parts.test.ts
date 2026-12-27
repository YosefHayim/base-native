import { describe, expect, test } from 'vitest'

import {
  answerPress,
  type DashboardPart,
  type DashboardTask,
  foldDoneTasks,
  hearTheApp,
  listDoneTasks,
  listFilledParts,
  pickNextTask,
  readDay,
  writeSpokenNumber,
} from './dashboard-screen-parts'

const answerDaniel: DashboardTask = { id: 'daniel', title: 'Answer Daniel' }
const loadKiln: DashboardTask = { id: 'kiln', title: 'Load the kiln' }
const payRent: DashboardTask = { id: 'rent', title: 'Pay rent', late: true }

function listTasks(
  tasks: readonly DashboardTask[],
  state: DashboardPart['state'] = 'ready',
): DashboardPart {
  return { kind: 'tasks', id: 'today', title: 'Today', tasks, state }
}

describe('what is left today', function describeDay() {
  test('a finished task no longer counts', function countOpen() {
    const day = readDay([listTasks([answerDaniel, loadKiln])], { kiln: true })

    expect(day).toEqual({ taskCount: 2, openCount: 1 })
  })

  test('a task that was opened again counts again', function countReopened() {
    const finished = { ...loadKiln, done: true }

    expect(readDay([listTasks([finished])], { kiln: false })).toEqual({
      taskCount: 1,
      openCount: 1,
    })
  })

  test('nobody hears that the day is done while tasks are missing', function waitForTasks() {
    expect(readDay([listTasks([], 'loading')], {})).toBeNull()
    expect(readDay([listTasks([], 'failed')], {})).toBeNull()
  })
})

describe('the next task', function describeNext() {
  test('a late task comes before the others', function putLateFirst() {
    expect(pickNextTask([answerDaniel, payRent], {})).toBe(payRent)
  })

  test("without a late one, the app's order counts", function keepOrder() {
    expect(
      pickNextTask([answerDaniel, loadKiln, payRent], {
        daniel: true,
        rent: true,
      }),
    ).toBe(loadKiln)
  })

  test('there is none once everything is done', function findNone() {
    expect(pickNextTask([loadKiln], { kiln: true })).toBeNull()
  })
})

describe('finished tasks', function describeFolding() {
  const tasks = [answerDaniel, loadKiln]

  test('fold away at once under a leading task', function foldBelowLead() {
    expect(foldDoneTasks(tasks, { daniel: true }, true)).toEqual({
      shownTasks: [loadKiln],
      foldedTasks: [answerDaniel],
    })
  })

  test('stay in their place in a quiet list until the last one is done', function keepPlace() {
    expect(foldDoneTasks(tasks, { daniel: true }, false)).toEqual({
      shownTasks: tasks,
      foldedTasks: [],
    })
    expect(foldDoneTasks(tasks, { daniel: true, kiln: true }, false)).toEqual({
      shownTasks: [],
      foldedTasks: tasks,
    })
  })
})

describe('a tick and the news of the app', function describeNews() {
  const saving = {
    kiln: { isDone: true, wasDone: false, isSaving: true, hasNews: false },
  }

  const saved = {
    kiln: { isDone: true, wasDone: false, isSaving: false, hasNews: false },
  }

  const doneByTheApp = { ...loadKiln, done: true }

  test('the tick stays while it is being saved, whatever the app says', function holdTick() {
    const heard = hearTheApp(saving, [doneByTheApp])

    expect(listDoneTasks(heard)).toEqual({ kiln: true })
  })

  test('the tick stays when the app says nothing new', function keepTick() {
    expect(hearTheApp(saved, [loadKiln])).toBe(saved)
  })

  test('once saved, a task that the app opens again is open', function openAgain() {
    const heard = hearTheApp(saved, [doneByTheApp])

    expect(heard).toEqual({})
    expect(hearTheApp(heard, [loadKiln])).toEqual({})
  })

  test('news that came during the saving counts afterwards', function rememberNews() {
    const heardTwice = hearTheApp(hearTheApp(saving, [doneByTheApp]), [
      loadKiln,
    ])

    const answered = answerPress(heardTwice, 'kiln')

    expect(hearTheApp(answered, [loadKiln])).toEqual({})
  })

  test('a task that left the list comes back as the app says', function forgetTask() {
    expect(hearTheApp(saved, [answerDaniel])).toEqual({})
  })
})

test('a number is read out with how it moved', function readChange() {
  expect(
    writeSpokenNumber({
      label: 'Sales',
      amount: '€2,870',
      change: { line: '12% more than last week', trend: 'up' },
    }),
  ).toBe('Sales, €2,870, 12% more than last week')

  expect(writeSpokenNumber({ label: 'Guests', amount: '14' })).toBe(
    'Guests, 14',
  )
})

test('a part without anything in it is left out, one that failed is not', function dropEmpty() {
  const failedNumbers: DashboardPart = {
    kind: 'numbers',
    id: 'failed',
    numbers: [],
    state: 'failed',
  }

  const emptyNumbers: DashboardPart = {
    kind: 'numbers',
    id: 'empty',
    numbers: [],
  }

  expect(listFilledParts([emptyNumbers, listTasks([]), failedNumbers])).toEqual(
    [failedNumbers],
  )
})
