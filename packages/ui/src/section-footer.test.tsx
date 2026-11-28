import { render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import { SectionFooter } from './section-footer'

async function rendersTheActions() {
  const view = await render(
    <SectionFooter.Root>
      <SectionFooter.Actions>
        <Text>Save</Text>
      </SectionFooter.Actions>
    </SectionFooter.Root>,
  )

  expect(view.getByText('Save')).toBeTruthy()
}

async function padsACardFooter() {
  const view = await render(
    <SectionFooter.Root isCard>
      <SectionFooter.Actions>
        <Text>Save</Text>
      </SectionFooter.Actions>
    </SectionFooter.Root>,
  )
  const rootStyle = view.getByText('Save').parent?.parent?.props['style']

  expect(rootStyle).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ borderTopWidth: 1 }),
      expect.objectContaining({ paddingVertical: expect.any(Number) }),
    ]),
  )
}

describe('SectionFooter', function describeSectionFooter() {
  test('renders the actions', rendersTheActions)
  test('pads a card footer', padsACardFooter)
})
