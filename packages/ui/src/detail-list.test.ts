import { describe, expect, test } from 'vitest'

import { splitIntoColumns } from './detail-list-columns'

describe('two columns of details', function describeColumns() {
  test('the reading order goes on in the second column', function keepsOrder() {
    expect(splitIntoColumns(['Order', 'Date', 'Email', 'Total'])).toEqual([
      ['Order', 'Date'],
      ['Email', 'Total'],
    ])
  })

  test('the first column takes the odd one', function takesOddOne() {
    expect(splitIntoColumns(['Order', 'Date', 'Email'])).toEqual([
      ['Order', 'Date'],
      ['Email'],
    ])
  })
})
