import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'
import { design } from 'touchmade/design'
import { Switch, type SwitchSize } from 'touchmade/switch'

import en from '@/en.json'

interface SwitchStoryProps {
  label: string
  size: SwitchSize
  isDisabled: boolean
}

function SwitchStory({ label, size, isDisabled }: SwitchStoryProps) {
  const [isOn, setIsOn] = useState(false)

  function handleToggle(nextIsOn: boolean) {
    setIsOn(nextIsOn)
  }

  return (
    <View style={styles.line}>
      <Text style={styles.label}>{label}</Text>
      <Switch
        disabled={isDisabled}
        label={label}
        checked={isOn}
        size={size}
        onCheckedChange={handleToggle}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: 240,
  },
  label: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})

const meta = {
  title: 'Switch',
  component: SwitchStory,
  args: {
    label: en.switchLabel,
    size: 'md',
    isDisabled: false,
  },
} satisfies Meta<typeof SwitchStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressSwitch({ canvas, userEvent }: PlayStep) {
  const switchControl = canvas.getByRole('switch', { name: en.switchLabel })

  await userEvent.click(switchControl)

  await expect(switchControl).toBeChecked()
}

export const Medium: Story = {
  play: pressSwitch,
}

export const Small: Story = {
  args: {
    label: en.switchSmallLabel,
    size: 'sm',
  },
}

export const Disabled: Story = {
  args: {
    label: en.switchDisabledLabel,
    isDisabled: true,
  },
}
