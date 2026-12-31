import type { Meta, StoryObj } from '@storybook/react-native'
import { type ReactNode, useState } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { expect, fn } from 'storybook/test'
import { Checkbox } from 'touchmade/checkbox'
import { design } from 'touchmade/design'
import { RadioGroup, RadioGroupItem } from 'touchmade/radio-group'
import { Switch } from 'touchmade/switch'

const LARGE = 'Large'

const pressRow = fn()
const changeControl = fn()

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: 280,
    padding: 12,
  },
  words: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})

interface ChoiceRowProps {
  label: string
  onPress: () => void
  children: ReactNode
}

function ChoiceRow({ label, onPress, children }: ChoiceRowProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.row}
      onPress={onPress}
    >
      <Text style={styles.words}>{label}</Text>
      {children}
    </Pressable>
  )
}

// The row does the choosing, and the control only shows it.
function RowsThatChoose() {
  const [isOn, setIsOn] = useState(false)

  function handlePress() {
    pressRow()
    setIsOn(isOn == false)
  }

  function pickSize() {
    if (isOn) {
      return LARGE
    }

    return 'Small'
  }

  return (
    <>
      <ChoiceRow label="Bread" onPress={handlePress}>
        <Checkbox checked={isOn} label="Bread is bought" />
      </ChoiceRow>
      <ChoiceRow label="Sound" onPress={handlePress}>
        <Switch checked={isOn} label="Sound is on" />
      </ChoiceRow>
      <ChoiceRow label="Size" onPress={handlePress}>
        <RadioGroup value={pickSize()}>
          <RadioGroupItem value={LARGE}>{LARGE}</RadioGroupItem>
        </RadioGroup>
      </ChoiceRow>
    </>
  )
}

const meta = {
  title: 'Choice in a pressable row',
  component: RowsThatChoose,
  beforeEach() {
    pressRow.mockClear()
    changeControl.mockClear()
  },
} satisfies Meta<typeof RowsThatChoose>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const CONTROL_ROLES = ['checkbox', 'switch', 'radio']

// A finger presses whatever lies in front at that place.
function findInFront(control: Element): Element {
  const { left, top, width, height } = control.getBoundingClientRect()
  const inFront = document.elementFromPoint(left + width / 2, top + height / 2)

  if (inFront == null) {
    throw new Error('Nothing takes a press on the control')
  }

  return inFront
}

async function pressOnTheControlPressesTheRow({ canvas, userEvent }: PlayStep) {
  for (const role of CONTROL_ROLES) {
    const control = canvas.getByRole(role)
    const wasChecked = control.getAttribute('aria-checked')

    pressRow.mockClear()
    await userEvent.click(findInFront(control))

    await expect(pressRow).toHaveBeenCalledTimes(1)
    await expect(control.getAttribute('aria-checked')).not.toBe(wasChecked)
  }
}

export const PressOnTheControlPressesTheRow: Story = {
  play: pressOnTheControlPressesTheRow,
}

async function tabStopsOnlyAtTheRows({ canvas, userEvent }: PlayStep) {
  for (const row of canvas.getAllByRole('button')) {
    await userEvent.tab()
    await expect(row).toHaveFocus()
  }
}

export const TabStopsOnlyAtTheRows: Story = {
  play: tabStopsOnlyAtTheRows,
}

function RowsWithOwnControls() {
  return (
    <>
      <ChoiceRow label="Bread" onPress={pressRow}>
        <Checkbox label="Bread is bought" onCheckedChange={changeControl} />
      </ChoiceRow>
      <ChoiceRow label="Sound" onPress={pressRow}>
        <Switch
          checked={false}
          label="Sound is on"
          onCheckedChange={changeControl}
        />
      </ChoiceRow>
      <ChoiceRow label="Size" onPress={pressRow}>
        <RadioGroup onValueChange={changeControl}>
          <RadioGroupItem value={LARGE}>{LARGE}</RadioGroupItem>
        </RadioGroup>
      </ChoiceRow>
    </>
  )
}

async function onePressCountsOnce({ canvas, userEvent }: PlayStep) {
  for (const role of CONTROL_ROLES) {
    const control = canvas.getByRole(role)

    changeControl.mockClear()
    await userEvent.click(findInFront(control))
    await expect(changeControl).toHaveBeenCalledTimes(1)

    control.focus()
    await userEvent.keyboard(' ')
    await expect(changeControl).toHaveBeenCalledTimes(2)
  }

  await expect(pressRow).not.toHaveBeenCalled()
}

export const OnePressCountsOnce: Story = {
  render: RowsWithOwnControls,
  play: onePressCountsOnce,
}
