import { describe, expect, it } from 'vitest'

import {
  drawTear,
  drawZigzag,
  keepsPrintedLines,
  listCodeBars,
  writeReceiptText,
} from './receipt-printer-paper'

describe('receipt printer paper', function describePaper() {
  it('reads every printed line with its amount, without the rules', function readsLines() {
    const spoken = writeReceiptText([
      { id: 'shop', label: 'Padaria', kind: 'heading' },
      { id: 'line', label: '', kind: 'rule' },
      { id: 'total', label: 'Total', amount: '14.80', kind: 'total' },
    ])

    expect(spoken).toBe('Padaria. Total, 14.80')
  })

  it('cuts the lower edge across the whole paper', function cutsAcross() {
    expect(drawZigzag({ width: 20, depth: 6 })).toBe('M0 0L5 6L10 0L15 6L20 0Z')
  })

  it('tears the same uneven edge every time', function tearsAlike() {
    const tear = drawTear({ width: 21, depth: 6 })

    expect(tear).toBe('M0 6L3.5 0L7 6L10.5 2L14 6L17.5 4L21 6Z')
  })

  it('draws the same bars for the same text, never touching', function drawsBars() {
    const bars = listCodeBars('A7')

    expect(bars).toEqual(listCodeBars('A7'))
    expect(bars).not.toEqual(listCodeBars('B7'))

    for (const [place, bar] of bars.entries()) {
      const before = bars[place - 1]

      if (before != null) {
        expect(bar.start).toBeGreaterThan(before.start + before.width)
      }
    }
  })
})

describe('receipt whose lines change', function describeChanges() {
  const bread = { id: 'bread', label: 'Bread', amount: '4.20' }
  const coffee = { id: 'coffee', label: 'Coffee', amount: '5.00' }

  it('goes on printing when lines are only added below', function goesOn() {
    const isKept = keepsPrintedLines({
      before: [bread],
      after: [bread, coffee],
      printedCount: 1,
    })

    expect(isKept).toBe(true)
  })

  it('starts over when a printed line changes or goes', function startsOver() {
    const dearerBread = { ...bread, amount: '4.60' }
    const isChangedKept = keepsPrintedLines({
      before: [bread, coffee],
      after: [dearerBread, coffee],
      printedCount: 1,
    })
    const isRemovedKept = keepsPrintedLines({
      before: [bread, coffee],
      after: [bread],
      printedCount: 2,
    })

    expect(isChangedKept).toBe(false)
    expect(isRemovedKept).toBe(false)
  })
})
