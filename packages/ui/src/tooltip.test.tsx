import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './tooltip'

function renderTooltip() {
  return render(
    <TooltipProvider>
      <Tooltip entrance="none">
        <TooltipTrigger>More info</TooltipTrigger>
        <TooltipContent>Details live here.</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  )
}

async function showsTheTrigger() {
  const view = await renderTooltip()

  expect(view.getByText('More info')).toBeTruthy()
  expect(view.getByRole('button')).toBeTruthy()
}

async function hidesTheTipWhileClosed() {
  const view = await renderTooltip()

  expect(view.queryByText('Details live here.')).toBeNull()
}

describe('Tooltip', function describeTooltip() {
  test('shows the trigger', showsTheTrigger)
  test('hides the tip while closed', hidesTheTipWhileClosed)
})
