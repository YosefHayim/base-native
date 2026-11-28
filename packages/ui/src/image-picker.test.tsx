import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { ImagePicker } from './image-picker'

type Labels = Parameters<typeof ImagePicker>[0]['labels']

async function rendersThePhotoAndControls() {
  const view = await render(<ImagePicker labels={labels} />)

  expect(view.getByLabelText('Sample photo')).toBeTruthy()
  expect(view.getByRole('button', { name: 'Choose photo' })).toBeTruthy()
  expect(view.getByRole('button', { name: 'Fill' })).toBeTruthy()
}

async function turnsThePhoto() {
  const view = await render(<ImagePicker labels={labels} />)

  expect(view.getByText('0°')).toBeTruthy()

  await fireEvent.press(view.getByRole('button', { name: 'Rotate' }))

  expect(view.getByText('90°')).toBeTruthy()
}

describe('ImagePicker', function describeImagePicker() {
  test('renders the photo and controls', rendersThePhotoAndControls)
  test('turns the photo', turnsThePhoto)
})

const labels: Labels = {
  choose: 'Choose photo',
  sampleUrl: 'https://example.com/sample.png',
  photoLabel: 'Sample photo',
  fill: 'Fill',
  fit: 'Fit',
  crop: 'Crop',
  tile: 'Tile',
  rotate: 'Rotate',
  degreeMark: '°',
  exposure: 'Exposure',
  contrast: 'Contrast',
  saturation: 'Saturation',
  temperature: 'Temperature',
  tint: 'Tint',
  highlights: 'Highlights',
  shadows: 'Shadows',
}
