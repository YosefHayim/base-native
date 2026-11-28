import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import {
  ColorPicker,
  ColorPickerFormats,
  ColorPickerReadout,
  ColorPickerSwatches,
  type ColorSwatch,
} from './color-picker'

const swatches: readonly ColorSwatch[] = [
  {
    alpha: 1,
    blue: 0,
    green: 0,
    hex: '#FF0000',
    hue: 0,
    lightness: 50,
    name: 'Red',
    red: 255,
    saturation: 100,
  },
  {
    alpha: 1,
    blue: 255,
    green: 0,
    hex: '#0000FF',
    hue: 240,
    lightness: 50,
    name: 'Blue',
    red: 0,
    saturation: 100,
  },
]

function renderPicker() {
  return render(
    <ColorPicker startingName="Red" swatches={swatches}>
      <ColorPickerFormats labels={{ hex: 'HEX', hsl: 'HSL', rgb: 'RGB' }} />
      <ColorPickerReadout label="Value" />
      <ColorPickerSwatches caption="Colors" flow="grid" size="small" />
    </ColorPicker>,
  )
}

async function readsTheStartingColor() {
  const view = await renderPicker()

  expect(view.getByLabelText('Value')).toBeTruthy()
  expect(view.getByText('#FF0000')).toBeTruthy()
  expect(view.getByText('Colors')).toBeTruthy()
}

async function switchesColorAndFormat() {
  const view = await renderPicker()

  await fireEvent.press(view.getByLabelText('Blue'))
  expect(view.getByText('#0000FF')).toBeTruthy()

  await fireEvent.press(view.getByLabelText('RGB'))
  expect(view.getByText('rgb(0, 0, 255)')).toBeTruthy()
}

describe('ColorPicker', function describeColorPicker() {
  test('reads the starting color', readsTheStartingColor)
  test('switches color and format', switchesColorAndFormat)
})
