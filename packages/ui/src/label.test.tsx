import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Label } from './label'

async function rendersTheLabel() {
  const view = await render(<Label>Email</Label>)

  expect(view.getByText('Email')).toBeTruthy()
}

async function appliesThePassedStyle() {
  const view = await render(
    <Label style={{ color: '#ff0000' }}>Required</Label>,
  )

  expect(view.getByText('Required').props['style']).toEqual(
    expect.arrayContaining([{ color: '#ff0000' }]),
  )
}

describe('Label', function describeLabel() {
  test('renders the label', rendersTheLabel)
  test('applies the passed style', appliesThePassedStyle)
})
