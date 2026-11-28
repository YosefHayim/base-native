import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { ProgressSteps } from './progress-steps'

const steps = [
  { id: 'build', mark: '1', name: 'Build', supporting: 'Make the thing' },
  { id: 'test', mark: '2', name: 'Test', supporting: 'Check the thing' },
  { id: 'ship', mark: '3', name: 'Ship', supporting: 'Share the thing' },
]

function renderSteps() {
  return render(
    <ProgressSteps
      currentLead="Current"
      layout="horizontal"
      startingId="build"
      steps={steps}
    />,
  )
}

async function showsTheCurrentStepAndNames() {
  const view = await renderSteps()

  expect(view.getByText('Current Build')).toBeTruthy()
  expect(view.getByText('Build')).toBeTruthy()
  expect(view.getByText('Test')).toBeTruthy()
  expect(view.getByText('Ship')).toBeTruthy()
}

async function changesTheCurrentStepOnPress() {
  const view = await renderSteps()
  const [, button] =
    view.root?.queryAll(function findButton(node) {
      return node.props['accessibilityRole'] == 'button'
    }) ?? []

  if (button == null) {
    throw new Error('button missing')
  }

  await fireEvent.press(button)

  expect(view.getByText('Current Test')).toBeTruthy()
}

describe('ProgressSteps', function describeProgressSteps() {
  test('shows the current step and names', showsTheCurrentStepAndNames)
  test('changes the current step on press', changesTheCurrentStepOnPress)
})
