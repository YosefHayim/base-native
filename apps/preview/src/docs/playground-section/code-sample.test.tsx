import { describe, expect, test } from 'vitest'

import { writeCodeSample } from './code-sample'
import { drawWithSettings } from './drawing'
import {
  changesSetting,
  changesSettingTo,
  createPlayground,
} from './playground'
import type { SettingValues } from './settings'

interface LampProps {
  name: string
  isLit: boolean
  color?: string
  brightness?: number
  bulbs?: readonly { place: string; watts: number }[]
  children?: React.ReactNode
  onLightChange: (nextIsLit: boolean) => void
}

interface KnobProps {
  onPress: () => void
}

function Lamp(_lamp: LampProps) {
  return null
}

function Knob(_knob: KnobProps) {
  return null
}

const lampHint = 'Turn it to light the desk'

const bulbs = [
  { place: 'Left', watts: 40 },
  { place: 'Right', watts: 60 },
]

const lampPlayground = createPlayground({
  control: Lamp,
  apiRows: [
    { name: 'name', kind: 'string', notes: 'Required.' },
    { name: 'isLit', kind: 'boolean', notes: 'Required.' },
    { name: 'color', kind: 'warm | cold', notes: 'Default warm.' },
    { name: 'brightness', kind: 'number', notes: 'Default 5.' },
    { name: 'bulbs', kind: 'readonly Bulb[]', notes: '' },
    { name: 'onLightChange', kind: '(nextIsLit) => void', notes: 'Required.' },
  ],
  importsByPath: { 'base-native/lamp': { Lamp, Knob } },
  start: (
    <Lamp isLit={false} name="Desk" onLightChange={changesSetting('isLit')}>
      <Knob onPress={changesSettingTo('isLit', true, 'handleKnobPress')} />
      {lampHint}
    </Lamp>
  ),
})

function writeLampCode(changedValues: SettingValues) {
  const drawing = drawWithSettings(lampPlayground, changedValues)

  return writeCodeSample(lampPlayground, drawing)
}

function showsPartsStateAndHandlers() {
  expect(writeLampCode({})).toBe(`import { Knob, Lamp } from 'base-native/lamp'
import { useState } from 'react'

export function LampSample() {
  const [isLit, setIsLit] = useState(false)

  function handleKnobPress() {
    setIsLit(true)
  }

  return (
    <Lamp name="Desk" isLit={isLit} onLightChange={setIsLit}>
      <Knob onPress={handleKnobPress} />
      Turn it to light the desk
    </Lamp>
  )
}`)
}

function leavesDefaultsOut() {
  const code = writeLampCode({ 'Lamp color': 'warm', 'Lamp brightness': 5 })

  expect(code).toBe(writeLampCode({}))
}

function keepsTheOrderOfTheTable() {
  const code = writeLampCode({ 'Lamp brightness': 9, 'Lamp color': 'cold' })

  expect(code).toContain(`    <Lamp
      name="Desk"
      isLit={isLit}
      color="cold"
      brightness={9}
      onLightChange={setIsLit}
    >`)
}

function startsFromTheShownState() {
  expect(writeLampCode({ 'Lamp isLit': true })).toContain('useState(true)')
}

function quotesTypedWords() {
  expect(writeLampCode({ 'Lamp name': 'The "big" one' })).toContain(
    `name={'The "big" one'}`,
  )
}

function liftsLongDataOutOfTheDrawing() {
  const code = writeLampCode({ 'Lamp bulbs': bulbs })

  expect(code).toContain(`const bulbs = [
  { place: 'Left', watts: 40 },
  { place: 'Right', watts: 60 },
]`)
  expect(code).toContain('bulbs={bulbs}')
}

function describeCodeSample() {
  test('shows the parts, state and handlers', showsPartsStateAndHandlers)
  test('leaves a setting at its default out', leavesDefaultsOut)
  test('keeps the order of the docs table', keepsTheOrderOfTheTable)
  test('starts from the state on screen', startsFromTheShownState)
  test('quotes typed words safely', quotesTypedWords)
  test('puts long data above the component', liftsLongDataOutOfTheDrawing)
}

describe('the code under a playground', describeCodeSample)
