import { describe, expect, test, vi } from 'vitest'

import {
  closeLastOpened,
  countOpening,
  joinBackButtonStack,
} from './back-button-stack'

describe('the back button inside a window', function describeBack() {
  test('closes the open list first, then the window', function listFirst() {
    const closeSheet = vi.fn()
    const closeList = vi.fn()
    const sheetOpenedAt = countOpening()
    const leaveBackButtonStack = joinBackButtonStack(closeList)

    closeLastOpened(sheetOpenedAt, closeSheet)

    expect(closeList).toHaveBeenCalledTimes(1)
    expect(closeSheet).not.toHaveBeenCalled()

    leaveBackButtonStack()
    closeLastOpened(sheetOpenedAt, closeSheet)

    expect(closeList).toHaveBeenCalledTimes(1)
    expect(closeSheet).toHaveBeenCalledTimes(1)
  })

  test('leaves a list on the page behind it open', function keepsOlderList() {
    const closeSheet = vi.fn()
    const closeListBehind = vi.fn()
    const leaveBackButtonStack = joinBackButtonStack(closeListBehind)
    const sheetOpenedAt = countOpening()

    closeLastOpened(sheetOpenedAt, closeSheet)

    expect(closeSheet).toHaveBeenCalledTimes(1)
    expect(closeListBehind).not.toHaveBeenCalled()

    leaveBackButtonStack()
  })

  test('closes the newest of two lists', function newestFirst() {
    const closeFirst = vi.fn()
    const closeSecond = vi.fn()
    const closeSheet = vi.fn()
    const sheetOpenedAt = countOpening()
    const leaveFirst = joinBackButtonStack(closeFirst)
    const leaveSecond = joinBackButtonStack(closeSecond)

    leaveFirst()
    closeLastOpened(sheetOpenedAt, closeSheet)

    expect(closeSecond).toHaveBeenCalledTimes(1)
    expect(closeFirst).not.toHaveBeenCalled()

    leaveSecond()
  })
})
