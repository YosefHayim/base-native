import type { Meta, StoryObj } from '@storybook/react-native'
import { Checkbox } from 'base-native/checkbox'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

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

    return copy.checkedMark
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
    gap: theme.actionGap,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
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

export const Unchecked: Story = {}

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
