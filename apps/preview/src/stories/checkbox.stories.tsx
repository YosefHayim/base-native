import type { Meta, StoryObj } from '@storybook/react-native'
import { CheckMark } from 'base-native/check-mark'
import { Checkbox } from 'base-native/checkbox'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'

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
    <View style={looks.line}>
      <Checkbox
        checked={currentChecked}
        disabled={disabled}
        onCheckedChange={handleCheckedChange}
      >
        {markCharacter}
      </Checkbox>
      <Text style={looks.label}>{label}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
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
