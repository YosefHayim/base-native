import { describe, expect, test } from 'vitest'

import { listPanelSettings } from './drawing'
import { changesSetting, createPlayground } from './playground'

interface BoxProps {
  size?: 'sm' | 'md'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
}

function Box(_box: BoxProps) {
  return null
}

function BoxLid(_lid: { size?: 'sm' | 'md' }) {
  return null
}

const sizes = {
  kind: 'sm | md',
  isRequired: false,
  defaultValue: 'md',
  notes: '',
}
const yesOrNo = { kind: 'boolean', isRequired: false, notes: '' }

const apiRows = [
  { name: 'size', ...sizes },
  { name: 'open', ...yesOrNo },
  { name: 'defaultOpen', ...yesOrNo },
  { name: 'BoxLid size', ...sizes },
]

const importsByPath = { 'touchmade/box': { Box, BoxLid } }

function namesThePartOfASetting() {
  const settings = listPanelSettings(
    createPlayground({
      control: Box,
      apiRows,
      importsByPath,
      start: <Box />,
      leavesOut: ['open'],
      alsoTries: ['BoxLid size'],
    }),
  )

  const labels = settings.map(function readLabel(setting) {
    return setting.label
  })

  expect(labels).toEqual(['size', 'defaultOpen', 'BoxLid size'])
}

function hidesAStartThatDoesNothing() {
  const settings = listPanelSettings(
    createPlayground({
      control: Box,
      apiRows,
      importsByPath,
      start: <Box open={false} onOpenChange={changesSetting('open')} />,
    }),
  )

  const names = settings.map(function readName(setting) {
    return setting.name
  })

  expect(names).toEqual(['size', 'open'])
}

function describePanel() {
  test('names the part a setting belongs to', namesThePartOfASetting)
  test(
    'hides a first value while the app holds the value',
    hidesAStartThatDoesNothing,
  )
}

describe('the settings beside a playground', describePanel)
