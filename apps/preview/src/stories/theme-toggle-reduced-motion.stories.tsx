import type { Meta, StoryObj } from '@storybook/react-native'
import { type ComponentProps, useState } from 'react'
import { AccessibilityInfo, Text, View } from 'react-native'
import { expect, spyOn } from 'storybook/test'
import { archerScene } from 'touchmade/archer-scene'
import { type ThemeMode, ThemeToggle } from 'touchmade/theme-toggle'

const settingArrivesWithin = 100

type CalmToggleProps = Required<
  Pick<ComponentProps<typeof ThemeToggle>, 'spread'>
>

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

function CalmToggle({ spread }: CalmToggleProps) {
  const [colorMode, setColorMode] = useState<ThemeMode>('light')

  return (
    <View>
      <Text>{colorMode}</Text>
      <ThemeToggle
        colorMode={colorMode}
        label="Calm"
        spread={spread}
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

  // A scene lays its drawing over the page in the moment of the press.
  await expect(document.querySelector('#theme-scene')).toBeNull()

  // A movement would take 800 ms and still be on the page here.
  await expect(await canvas.findByText('dark')).toBeVisible()
  await new Promise(function waitForFirstPicture(resolve) {
    setTimeout(resolve, settingArrivesWithin)
  })
  await expect(document.querySelector('[role=dialog]')).toBeNull()
  await expect(document.getAnimations()).toEqual([])
}

export const ChangesAtOnce: Story = {
  args: { spread: 'wave' },
  play: changeAtOnce,
}

export const ChangesWithoutItsScene: Story = {
  args: { spread: archerScene },
  play: changeAtOnce,
}
