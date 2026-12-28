import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Checkbox } from 'touchmade/checkbox'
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

import { readContrast } from '../../../../packages/ui/src/brand-colors'

// What the web accessibility rules (WCAG AA) ask of a line that shows a control.
const VISIBLE_LINE_CONTRAST = 3

const DAY = 'Day'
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
      style={[looks.page, { backgroundColor: design.background }]}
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

const looks = StyleSheet.create({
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

export const InLight: Story = {
  play: showsEveryControl,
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
