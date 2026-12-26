import type { Meta, StoryObj } from '@storybook/react-native'
import { type ThemeMode, ThemeToggle } from 'base-native/theme-toggle'
import { useState } from 'react'
import { AccessibilityInfo, Text, View } from 'react-native'
import { expect, spyOn } from 'storybook/test'

const settingArrivesWithin = 100

const meta = {
  title: 'Theme toggle with reduced motion',
  component: CalmToggle,
  // The controls ask the phone only once, so this story has a file of its own.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof CalmToggle>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function CalmToggle() {
  const [colorMode, setColorMode] = useState<ThemeMode>('light')

  return (
    <View>
      <Text>{colorMode}</Text>
      <ThemeToggle
        colorMode={colorMode}
        label="Calm"
        spread="wave"
        onColorModeChange={setColorMode}
      />
    </View>
  )
}

async function changeAtOnce({ canvas }: PlayStep) {
  await new Promise(function waitForSetting(resolve) {
    setTimeout(resolve, settingArrivesWithin)
  })

  canvas.getByRole('button', { name: 'Calm' }).click()

  // A movement would take 800 ms and still be on the page here.
  await expect(await canvas.findByText('dark')).toBeVisible()
  await new Promise(function waitForFirstPicture(resolve) {
    setTimeout(resolve, settingArrivesWithin)
  })
  await expect(document.querySelector('[role=dialog]')).toBeNull()
  await expect(document.getAnimations()).toEqual([])
}

export const ChangesAtOnce: Story = { play: changeAtOnce }
