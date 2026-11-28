import { render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import { AspectRatio } from './aspect-ratio'

async function rendersItsChild() {
  const view = await render(
    <AspectRatio>
      <Text>Cover</Text>
    </AspectRatio>,
  )

  expect(view.getByText('Cover')).toBeTruthy()
}

async function appliesTheChosenRatio() {
  const view = await render(
    <AspectRatio ratio={2}>
      <Text>Cover</Text>
    </AspectRatio>,
  )

  expect(view.getByText('Cover').parent?.props['style']).toEqual(
    expect.arrayContaining([expect.objectContaining({ aspectRatio: 2 })]),
  )
}

describe('AspectRatio', function describeAspectRatio() {
  test('renders its child', rendersItsChild)
  test('applies the chosen ratio', appliesTheChosenRatio)
})
