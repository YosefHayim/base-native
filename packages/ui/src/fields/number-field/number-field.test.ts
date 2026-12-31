import { describe, expect, test } from 'vitest'

import {
  countDecimals,
  formatNumber,
  keepInLimits,
  type NumberRules,
  readNumber,
  readNumberSigns,
  stepNumber,
  typeNumber,
} from './rules'
import { findTypedCaret } from './typed-caret'

const english = createRules('en-US')
const german = createRules('de-DE')

function createRules(locale: string): NumberRules {
  return {
    signs: readNumberSigns(locale),
    decimals: 2,
    allowsNegative: true,
    deviceDecimal: '.',
  }
}

// The caret is written as | in these texts.
function change(before: string, after: string, rules: NumberRules) {
  const caret = after.indexOf('|')
  const text = after.slice(0, caret) + after.slice(caret + 1)
  const shown = typeNumber({ text, caret, previousText: before }, rules)

  return `${shown.text.slice(0, shown.caret)}|${shown.text.slice(shown.caret)}`
}

function paste(pasted: string, rules: NumberRules) {
  return change('', `${pasted}|`, rules)
}

describe('the signs of a country', function describeSigns() {
  test('come from the locale', function readsSigns() {
    expect(readNumberSigns('de-DE')).toMatchObject({ decimal: ',', group: '.' })
    expect(readNumberSigns('en-US')).toMatchObject({ decimal: '.', group: ',' })
  })

  test('put Indian groups after two digits', function groupsIndian() {
    expect(paste('12345678', createRules('en-IN'))).toBe('1,23,45,678|')
  })

  test('leave four digits together in Spain', function groupsSpanish() {
    expect(paste('1234', createRules('es-ES'))).toBe('1234|')
    expect(paste('12345', createRules('es-ES'))).toBe('12.345|')
  })
})

// The caret is written as | in both, and the phone sends only the typed text.
function findCaret(before: string, text: string) {
  const beforeTyping = {
    text: before.replace('|', ''),
    caret: before.indexOf('|'),
  }
  const caret = findTypedCaret(text, beforeTyping)

  return `${text.slice(0, caret)}|${text.slice(caret)}`
}

describe('on a phone that sends only the text, the caret', function describeFound() {
  test('stands behind what was typed', function followsTyping() {
    expect(findCaret('1,2|34', '1,2934')).toBe('1,29|34')
    expect(findCaret('123|', '1239')).toBe('1239|')
    expect(findCaret('|', '7')).toBe('7|')
  })

  test('stands before an equal digit that was there already', function followsEqualDigit() {
    expect(findCaret('1,2|34', '1,2334')).toBe('1,23|34')
    expect(findCaret('|1', '11')).toBe('1|1')
  })

  test('stands where something was deleted, also between equal digits', function followsDeleting() {
    expect(findCaret('1,23|4', '1,24')).toBe('1,2|4')
    expect(findCaret('12|2', '12')).toBe('1|2')
    expect(findCaret('|1,234', ',234')).toBe('|,234')
  })

  test('stands behind what was pasted over selected digits', function followsPaste() {
    // "23" was selected in "1234", and a selection counts from its end.
    expect(findCaret('123|4', '19994')).toBe('1999|4')
    expect(findCaret('123|4', '1234')).toBe('123|4')
  })

  test('stands behind a word that the keyboard corrected', function followsCorrection() {
    expect(findCaret('recei|ve', 'receive ')).toBe('receive |')
    expect(findCaret('teh|', 'the ')).toBe('the |')
  })

  test('stands on the new line after Return in the middle of a list', function followsReturn() {
    expect(findCaret('- one|\n- two', '- one\n\n- two')).toBe('- one\n|\n- two')
  })
})

describe('the caret', function describeCaret() {
  test('stays behind the digit that was typed', function staysBehind() {
    expect(change('1,234', '1,29|34', english)).toBe('12,9|34')
    expect(change('123', '1239|', english)).toBe('1,239|')
  })

  test('stays when a letter is refused', function refusesLetter() {
    expect(change('1,234', '1,2x|34', english)).toBe('1,2|34')
  })

  test('takes the digit when a group sign is deleted', function deletesGroup() {
    expect(change('1,234', '1|234', english)).toBe('|234')
  })

  test('skips the zero that goes away', function dropsZero() {
    expect(change('0', '05|', english)).toBe('5|')
  })
})

describe('the decimal sign', function describeDecimal() {
  test('is taken from the phone keyboard of another country', function takesPoint() {
    expect(change('12', '12.|', german)).toBe('12,|')
    expect(change('1.234', '1.234,|', german)).toBe('1.234,|')
  })

  test('is not mixed up with the group sign', function ignoresGroup() {
    expect(change('1', '1,|', english)).toBe('1|')
  })

  test('comes once', function refusesSecond() {
    expect(change('1.50', '1.50.|', english)).toBe('1.50|')
    expect(change('12.50', '1.|2.50', english)).toBe('1|2.50')
  })

  test('takes the decimals with it when it is deleted', function dropsDecimals() {
    expect(change('12.50', '12|50', english)).toBe('12|')
  })

  test('gets a zero in front', function addsZero() {
    expect(change('', '.|', english)).toBe('0.|')
  })

  test('takes no more digits than allowed', function stopsAtTwo() {
    expect(change('1.25', '1.259|', english)).toBe('1.25|')
  })
})

describe('a pasted number', function describePaste() {
  test('can come from another country', function readsForeign() {
    expect(paste('1.234,50', english)).toBe('1,234.50|')
    expect(paste('1,234.50', german)).toBe('1.234,50|')
    expect(paste("CHF 1'234.50", german)).toBe('1.234,50|')
    expect(paste('1 234 567,5', english)).toBe('1,234,567.5|')
  })

  test('with one sign and three digits is a thousand', function readsThousand() {
    expect(paste('1.234', english)).toBe('1,234|')
    expect(paste('1,234', german)).toBe('1.234|')
    expect(paste('0.125', english)).toBe('0.12|')
  })

  test('keeps the decimals that were there', function keepsDecimals() {
    expect(change('1.50', '199|.50', english)).toBe('199|.50')
  })

  test('can have Arabic digits', function readsArabic() {
    expect(paste('١٢٣٤٫٥', english)).toBe('1,234.5|')
  })
})

test('a second minus takes the first one away', function togglesMinus() {
  expect(change('5', '-|5', english)).toBe('-|5')
  expect(change('-5', '--|5', english)).toBe('|5')
  expect(change('5', '-|5', { ...english, allowsNegative: false })).toBe('|5')
})

test('a number too long to be exact is refused', function refusesLong() {
  const longText = '1,234,567,890,123'

  expect(change(longText, `${longText}4|`, english)).toBe(`${longText}|`)
})

test('the shown text gives the same number back', function readsBack() {
  expect(readNumber('1.234,5', german.signs)).toBe(1234.5)
  expect(readNumber('-0', english.signs)).toBe(0)
  expect(readNumber('-', english.signs)).toBeNull()
  expect(formatNumber(-1234.5, german.signs, 2)).toBe('-1.234,5')
  expect(formatNumber(null, german.signs, 2)).toBe('')
})

describe('minus and plus', function describeSteps() {
  test('make no rounding mistakes', function staysExact() {
    expect(
      stepNumber({
        value: 0.2,
        direction: 'up',
        step: 0.1,
        min: undefined,
        max: undefined,
      }),
    ).toBe(0.3)
  })

  test('go to the nearest step from a number between two', function snaps() {
    const limits = { min: 0, max: 100 }

    expect(stepNumber({ value: 7, direction: 'up', step: 5, ...limits })).toBe(
      10,
    )
    expect(
      stepNumber({ value: 7, direction: 'down', step: 5, ...limits }),
    ).toBe(5)
  })

  test('stop at the lowest and the highest number', function stops() {
    const limits = { min: 1, max: 8 }

    expect(stepNumber({ value: 8, direction: 'up', step: 1, ...limits })).toBe(
      8,
    )
    expect(
      stepNumber({ value: null, direction: 'up', step: 1, ...limits }),
    ).toBe(1)
    expect(keepInLimits(30, limits)).toBe(8)
  })

  test('show as many decimals as the step has', function countsDecimals() {
    expect(countDecimals(0.25)).toBe(2)
    expect(countDecimals(5)).toBe(0)
  })
})
