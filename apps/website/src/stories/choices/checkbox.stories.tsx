import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'
import { CheckMark } from 'touchmade/check-mark'
import { Checkbox } from 'touchmade/checkbox'
import { design } from 'touchmade/design'

import copy from '@/copy/checkbox.json'

interface CheckboxStoryProps {
  label: string
  checked: boolean | 'indeterminate'
  disabled: boolean
}

function CheckboxStory({ label, checked, disabled }: CheckboxStoryProps) {
  const [currentChecked, setCurrentChecked] = useState(checked)

  function handleCheckedChange(nextChecked: boolean) {
    setCurrentChecked(nextChecked)
  }

  function pickMarkCharacter() {
    const isMixed = currentChecked == 'indeterminate'

    if (isMixed) {
      return copy.mixedMark
    }

    return <CheckMark color={design.primaryForeground} />
  }

  const markCharacter = pickMarkCharacter()

  return (
    <View style={styles.line}>
      <Checkbox
        checked={currentChecked}
        disabled={disabled}
        onCheckedChange={handleCheckedChange}
      >
        {markCharacter}
      </Checkbox>
      <Text style={styles.label}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
  rows: {
    gap: design.actionGap,
    padding: 40,
  },
  label: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})

const meta = {
  title: 'Checkbox',
  component: CheckboxStory,
  args: {
    label: copy.acceptLabel,
    checked: false,
    disabled: false,
  },
} satisfies Meta<typeof CheckboxStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressCheckbox({ canvas, userEvent }: PlayStep) {
  const checkbox = canvas.getByRole('checkbox')

  await userEvent.click(checkbox)

  await expect(checkbox).toBeChecked()
}

// The browser of the tests has a mouse, so it is asked to answer like a phone.
function answerLikeAPhone() {
  const askBrowser = window.matchMedia

  window.matchMedia = function answer(query) {
    if (query.includes('pointer: coarse')) {
      return askBrowser('all')
    }

    return askBrowser(query)
  }

  return function answerAsBefore() {
    window.matchMedia = askBrowser
  }
}

function TwoRows() {
  return (
    <View style={styles.rows}>
      <CheckboxStory checked={false} disabled={false} label="Bread" />
      <CheckboxStory checked={false} disabled={false} label="Milk" />
    </View>
  )
}

function readMiddle(element: Element) {
  const { left, top, width, height } = element.getBoundingClientRect()

  return { x: left + width / 2, y: top + height / 2 }
}

function findCheckboxAt(x: number, y: number) {
  const pressedElement = document.elementFromPoint(x, y)

  return pressedElement?.closest('[role="checkbox"]') ?? null
}

async function reactsToAFingerBesideIt({ canvas }: PlayStep) {
  const checkbox = canvas.getByRole('checkbox')
  const { x, y } = readMiddle(checkbox)
  const nearlyHalfAFinger = 21

  await expect(checkbox.getBoundingClientRect().width).toBe(design.switchThumb)

  await expect(findCheckboxAt(x - nearlyHalfAFinger, y)).toBe(checkbox)
  await expect(findCheckboxAt(x, y - nearlyHalfAFinger)).toBe(checkbox)
  await expect(findCheckboxAt(x, y + nearlyHalfAFinger)).toBe(checkbox)
}

export const LargeEnoughForAFinger: Story = {
  beforeEach: answerLikeAPhone,
  play: reactsToAFingerBesideIt,
}

async function eachReactsToItsOwnPress({ canvas }: PlayStep) {
  for (const checkbox of canvas.getAllByRole('checkbox')) {
    const { x, y } = readMiddle(checkbox)

    await expect(findCheckboxAt(x, y)).toBe(checkbox)
  }
}

export const TwoCloseTogether: Story = {
  render: TwoRows,
  beforeEach: answerLikeAPhone,
  play: eachReactsToItsOwnPress,
}

export const Unchecked: Story = {
  play: pressCheckbox,
}

export const Disabled: Story = {
  args: {
    label: copy.disabledLabel,
    disabled: true,
  },
}

export const Indeterminate: Story = {
  args: {
    label: copy.mixedLabel,
    checked: 'indeterminate',
  },
}
