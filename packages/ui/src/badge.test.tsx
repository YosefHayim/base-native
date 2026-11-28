import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Badge } from './badge'

async function rendersItsLabel() {
  const view = await render(<Badge>New</Badge>)

  expect(view.getByText('New')).toBeTruthy()
}

async function underlinesTheLinkVariant() {
  const view = await render(<Badge variant="link">Docs</Badge>)

  expect(view.getByText('Docs').props.style).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ textDecorationLine: 'underline' }),
    ]),
  )
}

describe('Badge', function describeBadge() {
  test('renders its label', rendersItsLabel)
  test('underlines the link variant', underlinesTheLinkVariant)
})
