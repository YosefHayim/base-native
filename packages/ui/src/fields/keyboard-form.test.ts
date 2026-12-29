import { describe, expect, test } from 'vitest'

import {
  type FormElement,
  findFieldBlock,
  listTypedFields,
  pickScrollChange,
} from './keyboard-form-fields'

interface DrawnElement extends FormElement {
  type?: string
  disabled?: boolean
}

function draw(
  tagName: string,
  children: readonly DrawnElement[] = [],
  settings: { type?: string; disabled?: boolean } = {},
): DrawnElement {
  return {
    tagName,
    children,
    getBoundingClientRect: function measure() {
      return { top: 0, bottom: 0 }
    },
    ...settings,
  }
}

function drawPhoneField(currentProps: { editable?: boolean }): DrawnElement {
  return {
    ...draw('RN:RCTSinglelineTextInputView'),
    ...{
      __internalInstanceHandle: { stateNode: { canonical: { currentProps } } },
    },
  }
}

const visible = { top: 100, bottom: 400 }
const gap = 10

describe('the fields', function describeFields() {
  test('join in the order they stand, on the web and on a phone', function joins() {
    const name = draw('INPUT', [], { type: 'text' })
    const notes = draw('TEXTAREA')
    const phoneField = draw('RN:AndroidTextInput')
    const form = draw('DIV', [
      draw('DIV', [draw('DIV', [name])]),
      notes,
      draw('RN:View', [phoneField]),
    ])

    expect(listTypedFields(form)).toEqual([name, notes, phoneField])
  })

  test('that nobody can type in are skipped', function skips() {
    const form = draw('DIV', [
      draw('INPUT', [], { type: 'checkbox' }),
      draw('INPUT', [], { type: 'text', disabled: true }),
    ])

    expect(listTypedFields(form)).toEqual([])
  })

  // React Native turns both disabled and read-only into editable: false.
  test('that are disabled or read-only on a phone are skipped', function skipsOnPhone() {
    const first = drawPhoneField({ editable: true })
    const locked = drawPhoneField({ editable: false })
    const last = drawPhoneField({})
    const form = draw('RN:View', [first, draw('RN:View', [locked]), last])

    expect(listTypedFields(form)).toEqual([first, last])
  })

  test('keep their label and their error text', function keepsError() {
    const city = draw('INPUT')
    const street = draw('INPUT')
    const cityBlock = draw('DIV', [
      draw('SPAN'),
      draw('DIV', [city]),
      draw('P'),
    ])
    const form = draw('DIV', [draw('DIV', [cityBlock, draw('DIV', [street])])])

    expect(findFieldBlock(form, city)).toBe(cityBlock)
  })
})

describe('the form', function describeScroll() {
  test('stays when the field is in view already', function stays() {
    const frames = {
      block: { top: 200, bottom: 280 },
      field: { top: 220, bottom: 256 },
    }

    expect(pickScrollChange({ ...frames, visible, gap })).toBe(0)
  })

  test('scrolls until the error text is in view too', function showsError() {
    const frames = {
      block: { top: 340, bottom: 430 },
      field: { top: 360, bottom: 396 },
    }

    expect(pickScrollChange({ ...frames, visible, gap })).toBe(40)
  })

  test('scrolls back to a field above', function scrollsBack() {
    const frames = {
      block: { top: 40, bottom: 120 },
      field: { top: 60, bottom: 96 },
    }

    expect(pickScrollChange({ ...frames, visible, gap })).toBe(-70)
  })

  test('shows the field first when the text around it is too long', function showsField() {
    const frames = {
      block: { top: 120, bottom: 900 },
      field: { top: 420, bottom: 456 },
    }

    expect(pickScrollChange({ ...frames, visible, gap })).toBe(66)
  })
})
