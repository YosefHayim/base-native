import { expect, test } from 'vitest'

import { readAnswerStart, readFoldedHeights } from './inline-cta-fold'

test('the seal starts where the button stands, from the left', function readsFromTheLeft() {
  const start = readAnswerStart({
    answer: { x: 200, y: 20, width: 90 },
    promptWidth: 300,
    isRightToLeft: false,
  })

  expect(start).toBe(200)
})

test('right to left the seal starts from the right edge', function readsFromTheRight() {
  const start = readAnswerStart({
    answer: { x: 12, y: 20, width: 90 },
    promptWidth: 300,
    isRightToLeft: true,
  })

  expect(start).toBe(198)
})

test('the prompt keeps its height until the receipt is measured', function keepsHeight() {
  const heights = readFoldedHeights({ question: 180, receipt: null })

  expect(heights).toEqual({ questionHeight: 180, receiptHeight: 180 })
})

test('a prompt that was answered before keeps its height too', function keepsReceiptHeight() {
  const heights = readFoldedHeights({ question: null, receipt: 56 })

  expect(heights).toEqual({ questionHeight: 56, receiptHeight: 56 })
})

test('the prompt folds from the question to the receipt', function foldsBetweenBoth() {
  const heights = readFoldedHeights({ question: 180, receipt: 56 })

  expect(heights).toEqual({ questionHeight: 180, receiptHeight: 56 })
})
