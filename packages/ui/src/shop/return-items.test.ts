import { describe, expect, test } from 'vitest'

import {
  findLineProblem,
  fitRequest,
  type RefundChoice,
  type ReturnableItem,
  type ReturnLine,
  type ReturnPhoto,
  type ReturnReason,
  readItemAnswer,
  readRefundSums,
  writeSentRequest,
} from './return-items-rules'

const today = new Date(2027, 2, 9)

const shirt: ReturnableItem = { id: 'shirt', title: 'Linen shirt', price: 6900 }
const socks: ReturnableItem = {
  id: 'socks',
  title: 'Wool socks',
  price: 1490,
  quantity: 3,
}

const tooSmall: ReturnReason = { id: 'too-small', label: 'Too small' }
const damaged: ReturnReason = {
  id: 'damaged',
  label: 'Arrived damaged',
  needsPhoto: true,
}
const other: ReturnReason = {
  id: 'other',
  label: 'Something else',
  needsNote: true,
}
const reasons = [tooSmall, damaged, other]

const card: RefundChoice = { id: 'card', title: 'Visa ending in 4242' }
const credit: RefundChoice = {
  id: 'credit',
  title: 'Store credit',
  bonusPercent: 10,
}

const shop = {
  items: [shirt, socks],
  reasons,
  refunds: [card, credit],
  today,
}

function writeLine(line: Partial<ReturnLine>): ReturnLine {
  return { itemId: 'shirt', quantity: 1, reasonId: null, note: '', ...line }
}

function writePhoto(status: ReturnPhoto['status']): ReturnPhoto {
  return {
    id: status,
    itemId: 'shirt',
    name: 'photo.jpg',
    kind: 'image',
    byteCount: 120000,
    progress: 40,
    status,
    statusLabel: '',
  }
}

describe('an item', function describeItem() {
  test('can go back through its whole last day', function countsLastDay() {
    const item = { ...shirt, returnUntil: today }
    const lastEvening = new Date(2027, 2, 9, 23, 59)
    const nextMorning = new Date(2027, 2, 10, 0, 1)

    expect(readItemAnswer(item, lastEvening).kind).toBe('returnable')
    expect(readItemAnswer(item, nextMorning).kind).toBe('ended')
  })

  test('can go back in parts, without the ones that went before', function countsRest() {
    expect(readItemAnswer({ ...socks, returned: 1 }, today)).toEqual({
      kind: 'returnable',
      most: 2,
    })
    expect(readItemAnswer({ ...socks, returned: 3 }, today).kind).toBe(
      'returned',
    )
  })

  test('stays when the shop says so', function staysBlocked() {
    const item = { ...shirt, blockedReason: 'Made to measure' }

    expect(readItemAnswer(item, today).kind).toBe('blocked')
  })
})

describe('a request that the shop can take', function describeFit() {
  test('loses an item whose last day passed while the page was open', function dropsEnded() {
    const ended = { ...shirt, returnUntil: new Date(2027, 2, 8) }
    const { lines } = fitRequest(
      {
        lines: [writeLine({}), writeLine({ itemId: 'socks' })],
        refundId: null,
      },
      { ...shop, items: [ended, socks] },
    )

    expect(lines).toMatchObject([{ itemId: 'socks' }])
  })

  test('never holds more pieces than can go back', function keepsLimit() {
    const { lines } = fitRequest(
      { lines: [writeLine({ itemId: 'socks', quantity: 3 })], refundId: null },
      { ...shop, items: [{ ...socks, returned: 1 }] },
    )

    expect(lines).toMatchObject([{ quantity: 2 }])
  })

  test('is one again when only one is left, and empty while there are more', function keepsOne() {
    const request = {
      lines: [writeLine({ itemId: 'socks', quantity: 0 })],
      refundId: null,
    }
    const oneLeft = { ...shop, items: [{ ...socks, returned: 2 }] }

    expect(fitRequest(request, shop).lines).toMatchObject([{ quantity: 0 }])
    expect(fitRequest(request, oneLeft).lines).toMatchObject([{ quantity: 1 }])
  })

  test('forgets a reason and a refund that the shop took away', function forgetsGone() {
    const request = {
      lines: [writeLine({ reasonId: 'too-late' })],
      refundId: 'cash',
    }

    expect(fitRequest(request, shop)).toMatchObject({
      lines: [{ reasonId: null }],
      refundId: null,
    })
  })

  test('chooses the only way to get the money back', function choosesOnly() {
    const request = { lines: [], refundId: null }

    expect(fitRequest(request, { ...shop, refunds: [card] }).refundId).toBe(
      'card',
    )
    expect(fitRequest(request, shop).refundId).toBeNull()
  })
})

describe('what is still missing', function describeProblems() {
  function findProblem(
    line: Partial<ReturnLine>,
    photos: readonly ReturnPhoto[] | null = [],
  ) {
    return findLineProblem({ line: writeLine(line), reasons, photos })
  }

  test('is the number, while its field is empty', function asksNumber() {
    expect(findProblem({ quantity: 0, reasonId: 'too-small' })).toBe('quantity')
  })

  test('is the reason first', function asksReason() {
    expect(findProblem({})).toBe('reason')
    expect(findProblem({ reasonId: 'too-small' })).toBeNull()
  })

  test('is a note, and spaces are no note', function asksNote() {
    expect(findProblem({ reasonId: 'other', note: '  ' })).toBe('note')
    expect(findProblem({ reasonId: 'other', note: 'Two left ones' })).toBeNull()
  })

  test('is a photo that has arrived', function asksPhoto() {
    const complete = writePhoto('complete')
    const uploading = writePhoto('uploading')
    const failed = writePhoto('failed')
    const line = { reasonId: 'damaged' }

    expect(findProblem(line)).toBe('photo')
    expect(findProblem(line, [failed])).toBe('photo')
    expect(findProblem(line, [complete, uploading])).toBe('uploading')
    expect(findProblem(line, [complete])).toBeNull()
  })

  test('is never a photo in an app that takes none', function skipsPhoto() {
    expect(findProblem({ reasonId: 'damaged' }, null)).toBeNull()
  })
})

describe('the refund', function describeRefund() {
  const lines = [writeLine({}), writeLine({ itemId: 'socks', quantity: 2 })]

  test('is the price of what goes back', function addsPrices() {
    expect(readRefundSums(lines, shop.items, card)).toEqual({
      items: 9880,
      bonus: 0,
      fee: 0,
      total: 9880,
    })
  })

  test('grows with what the shop adds, and shrinks with its fee', function addsBonus() {
    expect(readRefundSums(lines, shop.items, credit).total).toBe(10868)
    expect(readRefundSums(lines, shop.items, { ...card, fee: 495 }).total).toBe(
      9385,
    )
  })

  test('is never less than nothing', function stopsAtZero() {
    const sums = readRefundSums(lines, shop.items, { ...card, fee: 20000 })

    expect(sums).toMatchObject({ fee: 9880, total: 0 })
  })

  test('of all pieces is the whole price, also when it can’t be shared', function keepsCents() {
    const threeForTen = { ...socks, price: 1000 / 3 }
    const allThree = [writeLine({ itemId: 'socks', quantity: 3 })]

    expect(readRefundSums(allThree, [threeForTen], card).total).toBe(1000)
  })
})

test('a note goes along only with a reason that asks for it', function dropsHiddenNote() {
  const request = {
    lines: [
      writeLine({ reasonId: 'too-small', note: 'Never mind' }),
      writeLine({
        itemId: 'socks',
        reasonId: 'other',
        note: ' Two left ones ',
      }),
    ],
    refundId: 'card',
  }

  expect(writeSentRequest(request, reasons).lines).toMatchObject([
    { note: '' },
    { note: 'Two left ones' },
  ])
})
