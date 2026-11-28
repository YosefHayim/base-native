import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { ButtonGroup, ButtonGroupText } from './button-group'

async function rendersTheGroupText() {
  const view = await render(
    <ButtonGroup>
      <ButtonGroupText>Total</ButtonGroupText>
    </ButtonGroup>,
  )

  expect(view.getByText('Total')).toBeTruthy()
}

async function stacksChildrenVertically() {
  const view = await render(
    <ButtonGroup orientation="vertical">
      <ButtonGroupText>Total</ButtonGroupText>
    </ButtonGroup>,
  )

  expect(view.getByText('Total').parent?.parent?.props['style']).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ flexDirection: 'column' }),
    ]),
  )
}

describe('ButtonGroup', function describeButtonGroup() {
  test('renders the group text', rendersTheGroupText)
  test('stacks children vertically', stacksChildrenVertically)
})
