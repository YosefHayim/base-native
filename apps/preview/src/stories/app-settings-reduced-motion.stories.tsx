import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { createTheme } from 'base-native/theme'
import { ThemeProvider, useTheme } from 'base-native/theme-provider'
import { useReducedMotion, useTimeScale } from 'base-native/use-reduced-motion'
import { AccessibilityInfo, Text } from 'react-native'
import { expect, spyOn } from 'storybook/test'

const calmTheme = createTheme({ motion: { entrance: 'pop', speed: 'calm' } })

function MotionReport() {
  const { motion } = useTheme()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()

  return (
    <Text>{`${motion.speed} ${timeScale} ${String(isMotionReduced)}`}</Text>
  )
}

function CalmApp() {
  return (
    <ThemeProvider colorMode="light" theme={calmTheme}>
      <MotionReport />
      <Button entrance="bounce" label="Pay" />
    </ThemeProvider>
  )
}

const meta = {
  title: 'App settings with reduced motion',
  component: CalmApp,
  // The controls ask the phone only once, so this story has a file of its own.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof CalmApp>

export default meta

type Story = StoryObj<typeof meta>

export const ThePhoneWinsOverEverything: Story = {
  async play({ canvas }) {
    await expect(await canvas.findByText('calm 0 true')).toBeVisible()
  },
}
