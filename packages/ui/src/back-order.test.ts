import { describe, expect, test, vi } from 'vitest'

import { closeLastOpened, countOpening, joinBackOrder } from './back-order'

describe('the back button inside a window', function describeBack() {
  test('closes the open list first, then the window', function listFirst() {
    const closeSheet = vi.fn()
    const closeList = vi.fn()
    const sheetOpenedAt = countOpening()
    const leaveBackOrder = joinBackOrder(closeList)

    closeLastOpened(sheetOpenedAt, closeSheet)

    expect(closeList).toHaveBeenCalledTimes(1)
    expect(closeSheet).not.toHaveBeenCalled()

    leaveBackOrder()
    closeLastOpened(sheetOpenedAt, closeSheet)

    expect(closeList).toHaveBeenCalledTimes(1)
    expect(closeSheet).toHaveBeenCalledTimes(1)
  })

  test('leaves a list on the page behind it open', function keepsOlderList() {
    const closeSheet = vi.fn()
    const closeListBehind = vi.fn()
    const leaveBackOrder = joinBackOrder(closeListBehind)
    const sheetOpenedAt = countOpening()

    closeLastOpened(sheetOpenedAt, closeSheet)

    expect(closeSheet).toHaveBeenCalledTimes(1)
    expect(closeListBehind).not.toHaveBeenCalled()

    leaveBackOrder()
  })

  test('closes the newest of two lists', function newestFirst() {
    const closeFirst = vi.fn()
    const closeSecond = vi.fn()
    const closeSheet = vi.fn()
    const sheetOpenedAt = countOpening()
    const leaveFirst = joinBackOrder(closeFirst)
    const leaveSecond = joinBackOrder(closeSecond)

    leaveFirst()
    closeLastOpened(sheetOpenedAt, closeSheet)

    expect(closeSecond).toHaveBeenCalledTimes(1)
    expect(closeFirst).not.toHaveBeenCalled()

    leaveSecond()
  })
})
