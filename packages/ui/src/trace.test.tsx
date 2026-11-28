import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceLine,
  TraceTitle,
} from './trace'

async function showsTheLineDetails() {
  const view = await render(
    <Trace entrance="none">
      <TraceLine status="running">
        <TraceTitle>Building</TraceTitle>
        <TraceDescription>Compiling sources.</TraceDescription>
      </TraceLine>
    </Trace>,
  )

  expect(view.getByText('Building')).toBeTruthy()
  expect(view.getByText('Compiling sources.')).toBeTruthy()
}

async function revealsTheCollapsedDetail() {
  const view = await render(
    <TraceCollapsible>
      <TraceCollapsibleTrigger>
        <Text>Steps</Text>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>Full log.</TraceCollapsibleContent>
    </TraceCollapsible>,
  )

  expect(view.queryByText('Full log.')).toBeNull()

  await fireEvent.press(view.getByRole('button'))

  expect(view.getByText('Full log.')).toBeTruthy()
}

describe('Trace', function describeTrace() {
  test('shows the line details', showsTheLineDetails)
  test('reveals the collapsed detail', revealsTheCollapsedDetail)
})
