import { beforeEach, describe, expect, it, vi } from 'vitest'

import { pickStayMilliseconds, toast, toastShelf } from './toast-shelf'

function readTitles() {
  return toastShelf.readToasts().map(function readTitle(shownToast) {
    return shownToast.title
  })
}

function readOnlyToast() {
  const [onlyToast, ...others] = toastShelf.readToasts()

  if (onlyToast == null || others.length > 0) {
    throw new Error('Expected exactly one toast')
  }

  return onlyToast
}

function failToSave(): Promise<never> {
  return Promise.reject(new Error('No connection'))
}

beforeEach(function startEmpty() {
  toast.dismiss()
})

describe('toasts called from anywhere', function describeCalls() {
  it('keeps several at once, the newest last', function keepsSeveral() {
    toast('Draft saved')
    toast.success('Rota published')

    expect(readTitles()).toEqual(['Draft saved', 'Rota published'])
  })

  it('takes back one by its id, and all without one', function takesBack() {
    const draftId = toast('Draft saved')
    toast('Rota published')
    toast('Invoice sent')

    toast.dismiss(draftId)
    expect(readTitles()).toEqual(['Rota published', 'Invoice sent'])

    toast.dismiss()
    expect(readTitles()).toEqual([])
  })

  it('changes the toast with the same id in its place', function changesInPlace() {
    const uploadId = toast.loading('Uploading', { progressPortion: 0.2 })
    toast('Draft saved')
    toast.success('Report uploaded', { id: uploadId })

    expect(readTitles()).toEqual(['Report uploaded', 'Draft saved'])
    expect(toastShelf.readToasts()[0]?.variant).toBe('success')
    expect(toastShelf.readToasts()[0]?.progressPortion).toBeUndefined()
  })

  it('gives a changed toast its whole time again', function startsTimeAgain() {
    const uploadId = toast('Uploading')
    const firstRound = readOnlyToast().round

    toast('Uploading', { id: uploadId, progressPortion: 0.5 })

    expect(readOnlyToast().round).not.toBe(firstRound)
  })
})

describe('a toast for something that takes a while', function describePromise() {
  it('waits, then says that it is done', async function saysDone() {
    toast.promise(
      function sendInvoice() {
        return Promise.resolve('Juniper Bakery')
      },
      {
        loading: 'Sending invoice',
        success(company) {
          return `Sent to ${company}`
        },
        error: 'Not sent',
      },
    )

    expect(readOnlyToast()).toMatchObject({
      title: 'Sending invoice',
      variant: 'loading',
    })

    await vi.waitFor(function isDone() {
      expect(readOnlyToast()).toMatchObject({
        title: 'Sent to Juniper Bakery',
        variant: 'success',
      })
    })
  })

  it('says what went wrong, and starts again when asked', async function triesAgain() {
    const sendInvoice = vi.fn(failToSave)

    toast.promise(sendInvoice, {
      loading: 'Sending invoice',
      success: 'Sent',
      error: 'Not sent',
      retryLabel: 'Try again',
    })

    await vi.waitFor(function hasFailed() {
      expect(readOnlyToast()).toMatchObject({
        title: 'Not sent',
        variant: 'error',
        actionLabel: 'Try again',
      })
    })

    readOnlyToast().onActionPress?.()

    expect(readOnlyToast().title).toBe('Sending invoice')
    expect(sendInvoice).toHaveBeenCalledTimes(2)
  })

  it('still says how it ended after the waiting toast was swiped away', async function saysEndAnyway() {
    toast.promise(failToSave, {
      loading: 'Sending invoice',
      success: 'Sent',
      error: 'Not sent',
    })
    toast.dismiss()

    expect(readTitles()).toEqual([])

    await vi.waitFor(function hasFailed() {
      expect(readTitles()).toEqual(['Not sent'])
    })
  })
})

describe('how long a toast stays', function describeStay() {
  it('stays as long as the toaster says, unless it has its own time', function picksTime() {
    expect(
      pickStayMilliseconds({
        variant: 'success',
        duration: undefined,
        usualDuration: 4000,
      }),
    ).toBe(4000)

    expect(
      pickStayMilliseconds({
        variant: 'success',
        duration: 9000,
        usualDuration: 4000,
      }),
    ).toBe(9000)
  })

  it('stays until it is dismissed while it waits, or when the app asks for it', function staysForever() {
    expect(
      pickStayMilliseconds({
        variant: 'loading',
        duration: undefined,
        usualDuration: 4000,
      }),
    ).toBeNull()

    expect(
      pickStayMilliseconds({
        variant: 'error',
        duration: null,
        usualDuration: 4000,
      }),
    ).toBeNull()
  })
})

describe('which toaster shows them', function describeToasters() {
  const page = { key: 'page', toasterId: undefined }
  const dialog = { key: 'dialog', toasterId: undefined }
  const phone = { key: 'phone', toasterId: 'phone' }

  it('is the one in a dialog while the dialog is open', function showsAboveDialog() {
    const removePage = toastShelf.addToaster(page)
    const removeDialog = toastShelf.addToaster(dialog)

    expect(toastShelf.isNewestToaster(dialog)).toBe(true)
    expect(toastShelf.isNewestToaster(page)).toBe(false)

    removeDialog()
    expect(toastShelf.isNewestToaster(page)).toBe(true)

    removePage()
  })

  it('keeps toasters with their own id apart', function keepsApart() {
    const removePage = toastShelf.addToaster(page)
    const removePhone = toastShelf.addToaster(phone)

    expect(toastShelf.isNewestToaster(page)).toBe(true)
    expect(toastShelf.isNewestToaster(phone)).toBe(true)

    removePhone()
    removePage()
  })

  it('lets a toast on the screen leave with a movement before it is gone', function leavesSoftly() {
    const removePage = toastShelf.addToaster(page)
    const draftId = toast('Draft saved')

    toast.dismiss(draftId)
    expect(readOnlyToast().isLeaving).toBe(true)

    toastShelf.removeToast(draftId)
    expect(readTitles()).toEqual([])

    removePage()
  })

  it('keeps a toast that is shown again while it leaves', function comesBack() {
    const removePage = toastShelf.addToaster(page)
    const draftId = toast('Draft saved')

    toast.dismiss(draftId)
    toast('Draft restored', { id: draftId })

    expect(readOnlyToast()).toMatchObject({
      title: 'Draft restored',
      isLeaving: false,
    })

    toastShelf.removeToast(draftId)
    removePage()
  })
})
