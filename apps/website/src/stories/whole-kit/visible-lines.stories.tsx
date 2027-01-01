import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Checkbox } from 'touchmade/checkbox'
import {
  Combobox,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from 'touchmade/combobox'
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from 'touchmade/command'
import {
  type ColorMode,
  createDesign,
  type DesignChoices,
} from 'touchmade/design'
import { DesignProvider, useDesign } from 'touchmade/design-provider'
import { RadioGroup, RadioGroupItem } from 'touchmade/radio-group'
import { Switch } from 'touchmade/switch'
import { TextField } from 'touchmade/text-field'

import { readContrast } from '../../../../../packages/ui/src/design/brand-colors'
import { EmailCodeField } from '../../../../../packages/ui/src/screens/email-code-field'

// What the web accessibility rules (WCAG AA) ask of a line that shows a control.
const VISIBLE_LINE_CONTRAST = 3

const DAY = 'Day'
const HAIFA = 'Haifa'
const OPEN_THE_DOOR = 'Open the door'

interface VisibleLinesProps {
  colorMode: ColorMode
  choices: DesignChoices
}

function VisibleLines({ colorMode, choices }: VisibleLinesProps) {
  return (
    <DesignProvider colorMode={colorMode} design={createDesign(choices)}>
      <EveryControl />
    </DesignProvider>
  )
}

function EveryControl() {
  const design = useDesign()

  return (
    <View
      style={[styles.page, { backgroundColor: design.background }]}
      testID="page"
    >
      <TextField
        entrance="none"
        label="Name"
        placeholder="Your name"
        value=""
        onChangeText={keepAsItIs}
      />
      <Checkbox checked={false} entrance="none" label="Reminder" />
      <RadioGroup entrance="none" label="View" value="week">
        <RadioGroupItem value="day">{DAY}</RadioGroupItem>
      </RadioGroup>
      <Switch
        checked={false}
        entrance="none"
        label="Sound"
        onCheckedChange={keepAsItIs}
      />
      <Switch
        checked
        entrance="none"
        label="Light"
        onCheckedChange={keepAsItIs}
      />
      <Command entrance="none">
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandItem value="open">{OPEN_THE_DOOR}</CommandItem>
        </CommandList>
      </Command>
    </View>
  )
}

function keepAsItIs() {}

const styles = StyleSheet.create({
  page: {
    gap: 16,
    padding: 24,
    width: 320,
  },
})

const meta = {
  title: 'Visible lines',
  component: VisibleLines,
  args: { colorMode: 'light', choices: {} },
} satisfies Meta<typeof VisibleLines>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The canvas writes every solid color as six hex digits.
function readSolidColor(color: string): string {
  const picture = document.createElement('canvas').getContext('2d')

  if (picture == null) {
    throw new Error('The browser can’t draw a picture')
  }

  picture.fillStyle = color

  return String(picture.fillStyle)
}

function expectVisible(drawnColor: string, ground: string) {
  const contrast = readContrast(
    readSolidColor(drawnColor),
    readSolidColor(ground),
  )

  expect(contrast).toBeGreaterThanOrEqual(VISIBLE_LINE_CONTRAST)
}

async function showsEveryControl({ canvas, userEvent }: PlayStep) {
  const page = canvas.getByTestId('page')
  const ground = getComputedStyle(page).backgroundColor
  const field = canvas.getByLabelText('Name')
  const checkbox = canvas.getByRole('checkbox', { name: 'Reminder' })
  const circle = canvas.getByRole('radio').firstElementChild
  const switchOff = canvas.getByRole('switch', { name: 'Sound' })
  const switchOn = canvas.getByRole('switch', { name: 'Light' })
  const switchOnColor = switchOn.firstElementChild

  if (circle == null || switchOnColor == null) {
    throw new Error('The radio or the switch is not drawn')
  }

  expectVisible(getComputedStyle(field).borderTopColor, ground)
  expectVisible(getComputedStyle(checkbox).borderTopColor, ground)
  expectVisible(getComputedStyle(circle).borderTopColor, ground)
  expectVisible(getComputedStyle(switchOff).backgroundColor, ground)
  expectVisible(getComputedStyle(switchOnColor).backgroundColor, ground)

  await userEvent.click(field)

  await waitFor(function drawsTheRing() {
    expect(getComputedStyle(field).boxShadow).not.toBe('none')
  })

  expectVisible(getComputedStyle(field).borderTopColor, ground)

  // The focus stays in the search field, so the marked row needs its own ring.
  await userEvent.click(canvas.getByPlaceholderText('Search'))
  await userEvent.keyboard('{ArrowDown}')

  const row = canvas.getByRole('button', { name: OPEN_THE_DOOR })

  await waitFor(function marksTheRow() {
    expect(getComputedStyle(row).outlineStyle).toBe('solid')
  })

  expectVisible(getComputedStyle(row).outlineColor, ground)
}

// The row that Enter takes has the clear mark. A second ring would compete.
async function marksOnlyTheRow({ canvas, userEvent }: PlayStep) {
  const search = canvas.getByPlaceholderText('Search')
  const line = search.parentElement
  const row = canvas.getByRole('button', { name: OPEN_THE_DOOR })

  if (line == null) {
    throw new Error('The search has no line')
  }

  const restingColor = getComputedStyle(line).borderBottomColor

  await userEvent.click(search)
  await userEvent.keyboard('{ArrowDown}')

  await waitFor(function marksTheRow() {
    expect(getComputedStyle(row).outlineStyle).toBe('solid')
  })

  const { borderBottomColor, boxShadow } = getComputedStyle(line)
  const page = canvas.getByTestId('page')

  expect(borderBottomColor).not.toBe(restingColor)
  expectVisible(borderBottomColor, getComputedStyle(page).backgroundColor)
  expect(boxShadow).toBe('none')
  expect(getComputedStyle(search).outlineWidth).toBe('0px')
}

export const InLight: Story = {
  play: showsEveryControl,
}

function WrongCode() {
  return (
    <EmailCodeField
      autoFocus={false}
      code="123456"
      codeLength={6}
      isClosed={false}
      isWrong
      label="Code"
      wrongCount={1}
      onType={keepAsItIs}
    />
  )
}

function CityChoice() {
  return (
    <Combobox entrance="none">
      <ComboboxInput label="City" placeholder="City" />
      <CityList />
    </Combobox>
  )
}

function CityList() {
  return (
    <ComboboxContent>
      <ComboboxList>
        <ComboboxItem value="haifa">{HAIFA}</ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
  )
}

function CityWithoutArrow() {
  return (
    <Combobox entrance="none">
      <ComboboxInput label="City" placeholder="City" showTrigger={false} />
      <CityList />
    </Combobox>
  )
}

function CityWithChips() {
  return (
    <Combobox entrance="none">
      <ComboboxChips>
        <ComboboxChipsInput label="City" placeholder="City" />
      </ComboboxChips>
      <CityList />
    </Combobox>
  )
}

function CityBesideAButton() {
  return (
    <Combobox entrance="none">
      <ComboboxTrigger label="Choose a city" />
      <ComboboxInput label="City" placeholder="City" showTrigger={false} />
      <CityList />
    </Combobox>
  )
}

// The focus opens the list. The field has the mark until a row takes it, and
// again when the list is closed.
async function handsTheMarkToTheRow({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText('City')

  field.focus()

  await expect(field).toHaveFocus()

  const row = await canvas.findByRole('option', { name: HAIFA })

  await expectMarkOn(field)

  await userEvent.keyboard('{ArrowDown}')

  await waitFor(function marksOnlyTheRow() {
    expect(getComputedStyle(row).outlineStyle).toBe('solid')
    expect(readFrameShadow(field)).toBe('none')
  })

  await userEvent.keyboard('{Escape}')
  await expectMarkOn(field)
}

// The button opens the list and gives the keyboard to the field.
async function marksTheFieldBesideTheButton({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button'))
  await canvas.findByRole('option', { name: HAIFA })

  const field = canvas.getByLabelText('City')

  await expect(field).toHaveFocus()
  await expectMarkOn(field)
}

async function expectMarkOn(field: HTMLElement) {
  await waitFor(function drawsTheRing() {
    expect(readFrameShadow(field)).not.toBe('none')
  })
}

function readFrameShadow(field: HTMLElement) {
  const frame = field.parentElement

  if (frame == null) {
    throw new Error('The field has no frame')
  }

  return getComputedStyle(frame).boxShadow
}

// Its list closed, so no row has the mark any more.
async function marksTheFieldAgain({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText('City')

  await userEvent.click(field)
  await canvas.findByRole('option', { name: HAIFA })
  await userEvent.keyboard('{Escape}')

  await expectMarkOn(field)
}

// The check after every story asks for a mark around this field too.
export const FullWrongCode: Story = {
  render: WrongCode,
}

export const FieldOfAClosedList: Story = {
  render: CityChoice,
  play: marksTheFieldAgain,
}

export const FieldOfAnOpenList: Story = {
  render: CityChoice,
  play: handsTheMarkToTheRow,
}

export const FieldWithoutAnArrow: Story = {
  render: CityWithoutArrow,
  play: handsTheMarkToTheRow,
}

export const FieldWithChips: Story = {
  render: CityWithChips,
  play: handsTheMarkToTheRow,
}

export const FieldBesideAButton: Story = {
  render: CityBesideAButton,
  play: marksTheFieldBesideTheButton,
}

export const OneMarkInASearchedList: Story = {
  play: marksOnlyTheRow,
}

export const InDark: Story = {
  args: { colorMode: 'dark' },
  play: showsEveryControl,
}

export const WithAPaleBrand: Story = {
  args: { choices: { brand: '#fde047' } },
  play: showsEveryControl,
}

export const WithADarkBrandInDark: Story = {
  args: { colorMode: 'dark', choices: { brand: '#1e3a8a' } },
  play: showsEveryControl,
}
