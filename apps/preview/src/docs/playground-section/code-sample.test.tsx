import { describe, expect, test } from 'vitest'

import { writeCodeSample } from './code-sample'
import { drawWithSettings } from './drawing'
import {
  changesSetting,
  changesSettingTo,
  createPlayground,
  runsLine,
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

const required = { isRequired: true, notes: '' }
const optional = { isRequired: false, notes: '' }

const lampPlayground = createPlayground({
  control: Lamp,
  apiRows: [
    { name: 'name', kind: 'string', ...required },
    { name: 'isLit', kind: 'boolean', ...required },
    { name: 'color', kind: 'warm | cold', defaultValue: 'warm', ...optional },
    { name: 'brightness', kind: 'number', defaultValue: '5', ...optional },
    { name: 'bulbs', kind: 'readonly Bulb[]', ...optional },
    { name: 'onLightChange', kind: '(nextIsLit) => void', ...required },
  ],
  importsByPath: { 'touchmade/lamp': { Lamp, Knob } },
  start: (
    <Lamp isLit={false} name="Desk" onLightChange={changesSetting('isLit')}>
      <Knob onPress={changesSettingTo('isLit', true, 'handleKnobPress')} />
      {lampHint}
    </Lamp>
  ),
})

interface DoorProps {
  open?: boolean
  guests?: string[]
  onOpenChange: (nextOpen: boolean) => void
  onGuestsChange: (nextGuests: string[]) => void
}

function Door(_door: DoorProps) {
  return null
}

const doorPlayground = createPlayground({
  control: Door,
  apiRows: [
    { name: 'open', kind: 'boolean', ...optional },
    { name: 'guests', kind: 'string[]', ...optional },
  ],
  importsByPath: { 'touchmade/door': { Door } },
  dataTypes: { guests: 'string[]' },
  start: (
    <Door
      guests={[]}
      open={false}
      onGuestsChange={changesSetting('guests')}
      onOpenChange={changesSetting('open')}
    />
  ),
})

function ShelfRoot(_shelf: { wide?: boolean }) {
  return null
}

const Shelf = { Root: ShelfRoot }

function writeLampCode(changedValues: SettingValues) {
  const drawing = drawWithSettings(lampPlayground, changedValues)

  return writeCodeSample(lampPlayground, drawing)
}

function showsPartsStateAndHandlers() {
  expect(writeLampCode({})).toBe(`import { useState } from 'react'
import { Knob, Lamp } from 'touchmade/lamp'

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

function keepsAHeldSettingAtItsDefault() {
  const code = writeCodeSample(doorPlayground, doorPlayground.start)

  expect(code).toContain('const [open, setOpen] = useState(false)')
  expect(code).toContain('open={open}')
}

function typesWhatTheAppHolds() {
  const code = writeCodeSample(doorPlayground, doorPlayground.start)

  expect(code).toContain('useState<string[]>([])')
  expect(code).toContain("import { Door } from 'touchmade/door'")
}

function importsATypeThatCanBeNull() {
  const plannedPlayground = createPlayground({
    control: Door,
    apiRows: [{ name: 'guests', kind: 'GuestPlan | null', ...optional }],
    importsByPath: { 'touchmade/door': { Door } },
    dataTypes: { guests: 'GuestPlan | null' },
    start: (
      <Door
        guests={[]}
        onGuestsChange={changesSetting('guests')}
        onOpenChange={changesSetting('open')}
      />
    ),
  })
  const code = writeCodeSample(plannedPlayground, plannedPlayground.start)

  expect(code).toContain('useState<GuestPlan | null>([])')
  expect(code).toContain(
    "import { Door, type GuestPlan } from 'touchmade/door'",
  )
}

function namesLongListsTheAppHolds() {
  const saturdayGuests = ['Maya Levin', 'Tomás Pereira', 'Ines Carvalho']
  const sundayGuests = ['Noa Friedman', 'Rui Almeida', 'Clara Oliveira']

  const partyPlayground = createPlayground({
    control: Door,
    apiRows: [{ name: 'guests', kind: 'string[]', ...optional }],
    importsByPath: { 'touchmade/door': { Door } },
    dataTypes: { guests: 'string[]' },
    start: (
      <Door
        guests={saturdayGuests}
        onGuestsChange={changesSettingTo(
          'guests',
          sundayGuests,
          'handleSundayPress',
        )}
        onOpenChange={changesSetting('open')}
      />
    ),
  })

  const code = writeCodeSample(partyPlayground, partyPlayground.start)

  expect(code).toContain(
    "const startGuests: string[] = ['Maya Levin', 'Tomás Pereira', 'Ines Carvalho']",
  )
  expect(code).toContain(
    "const nextGuests: string[] = ['Noa Friedman', 'Rui Almeida', 'Clara Oliveira']",
  )
  expect(code).toContain('useState<string[]>(startGuests)')
  expect(code).toContain('setGuests(nextGuests)')
}

function writesPartsOfAGroup() {
  const shelfPlayground = createPlayground({
    control: Shelf.Root,
    apiRows: [{ name: 'Root wide', kind: 'boolean', ...optional }],
    importsByPath: { 'touchmade/shelf': { Shelf } },
    start: <Shelf.Root />,
  })

  const drawing = drawWithSettings(shelfPlayground, { 'Root wide': true })

  expect(writeCodeSample(shelfPlayground, drawing)).toBe(
    `import { Shelf } from 'touchmade/shelf'

export function ShelfSample() {
  return <Shelf.Root wide />
}`,
  )
}

function writesWhatAPressDoes() {
  function ringBell(_sound: string) {}

  function ringTwice() {
    ringBell('ding dong')
  }

  const bellPlayground = createPlayground({
    control: Knob,
    apiRows: [],
    importsByPath: { 'touchmade/bell': { Knob, ringBell } },
    start: (
      <Knob
        onPress={runsLine(ringTwice, {
          handlerName: 'handlePress',
          line: "ringBell('ding dong')",
          uses: ringBell,
        })}
      />
    ),
  })

  const code = writeCodeSample(bellPlayground, bellPlayground.start)

  expect(code).toContain("import { Knob, ringBell } from 'touchmade/bell'")
  expect(code).toContain(`  function handlePress() {
    ringBell('ding dong')
  }`)
  expect(code).toContain('<Knob onPress={handlePress} />')
}

const lanternShape = { sides: 6 }

function Lantern(_lantern: { shape: 'round' | typeof lanternShape }) {
  return null
}

function importsAChoiceOfItsOwnFile() {
  const lanternPlayground = createPlayground({
    control: Lantern,
    apiRows: [{ name: 'shape', kind: 'round | six-sided', ...required }],
    importsByPath: {
      'touchmade/lantern': { Lantern },
      'touchmade/lantern-six-sided': { lanternShape },
    },
    importedChoices: { shape: { 'six-sided': lanternShape } },
    start: <Lantern shape="round" />,
  })

  function writeLanternCode(shape: string) {
    const drawing = drawWithSettings(lanternPlayground, {
      'Lantern shape': shape,
    })

    return writeCodeSample(lanternPlayground, drawing)
  }

  expect(
    writeLanternCode('round'),
  ).toBe(`import { Lantern } from 'touchmade/lantern'

export function LanternSample() {
  return <Lantern shape="round" />
}`)

  expect(
    writeLanternCode('six-sided'),
  ).toBe(`import { Lantern } from 'touchmade/lantern'
import { lanternShape } from 'touchmade/lantern-six-sided'

export function LanternSample() {
  return <Lantern shape={lanternShape} />
}`)
}

function describeCodeSample() {
  test(
    'imports a choice that has a file of its own',
    importsAChoiceOfItsOwnFile,
  )
  test('writes what a press does', writesWhatAPressDoes)
  test('shows the parts, state and handlers', showsPartsStateAndHandlers)
  test('leaves a setting at its default out', leavesDefaultsOut)
  test('keeps the order of the docs table', keepsTheOrderOfTheTable)
  test('starts from the state on screen', startsFromTheShownState)
  test(
    'keeps a held setting, also at its default',
    keepsAHeldSettingAtItsDefault,
  )
  test('types a list the app holds, without an import', typesWhatTheAppHolds)
  test(
    'imports the type of a value that can be null',
    importsATypeThatCanBeNull,
  )
  test('gives a long list the app holds a name', namesLongListsTheAppHolds)
  test('writes a part of a group with its group', writesPartsOfAGroup)
  test('quotes typed words safely', quotesTypedWords)
  test('puts long data above the component', liftsLongDataOutOfTheDrawing)
}

describe('the code under a playground', describeCodeSample)
