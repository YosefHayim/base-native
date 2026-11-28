import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { Accordion, AccordionItem, AccordionTrigger } from './accordion'

async function marksThePressedSectionAsExpanded() {
  const view = await render(
    <Accordion defaultValue="shipping" type="single">
      <AccordionItem value="shipping">
        <AccordionTrigger>Shipping</AccordionTrigger>
      </AccordionItem>
    </Accordion>,
  )

  expect(view.getByText('Shipping')).toBeTruthy()
  expect(view.getByRole('button').props.accessibilityState).toEqual(
    expect.objectContaining({ expanded: true }),
  )
}

async function publishesThePressedSection() {
  const onValueChange = vi.fn()
  const view = await render(
    <Accordion collapsible onValueChange={onValueChange} type="single">
      <AccordionItem value="returns">
        <AccordionTrigger>Returns</AccordionTrigger>
      </AccordionItem>
    </Accordion>,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onValueChange).toHaveBeenCalledWith('returns')
  expect(view.getByRole('button').props.accessibilityState).toEqual(
    expect.objectContaining({ expanded: true }),
  )
}

describe('Accordion', function describeAccordion() {
  test(
    'marks the pressed section as expanded',
    marksThePressedSectionAsExpanded,
  )
  test('publishes the pressed section', publishesThePressedSection)
})
