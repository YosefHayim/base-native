import type { Meta, StoryObj } from '@storybook/react-native'
import { Switch } from 'base-native/switch'
import { TextInput } from 'base-native/text'
import { type AppTheme, createTheme } from 'base-native/theme'
import { ThemeProvider } from 'base-native/theme-provider'
import { useTimeScale } from 'base-native/use-reduced-motion'
import type { Feeling } from 'base-native/vibration'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, fn } from 'storybook/test'

interface FeltAppProps {
  vibrate: (feeling: Feeling) => void
}

const quickTheme = createTheme({ motion: { speed: 'quick' } })

function TimeReport() {
  const timeScale = useTimeScale()

  return <Text>{`Time ${timeScale}`}</Text>
}

function FeltApp({ vibrate }: FeltAppProps) {
  const [isOn, setIsOn] = useState(false)

  return (
    <ThemeProvider colorMode="light" vibrate={vibrate}>
      <ThemeProvider theme={quickTheme}>
        <Switch checked={isOn} onCheckedChange={setIsOn} />
        <Switch checked={false} disabled onCheckedChange={setIsOn} />
        <TimeReport />
      </ThemeProvider>
    </ThemeProvider>
  )
}

const meta = {
  title: 'App settings',
  component: FeltApp,
  args: { vibrate: fn() },
} satisfies Meta<typeof FeltApp>

export default meta

type Story = StoryObj<typeof meta>

// Also through a theme inside the one that knows the vibration.
export const ASwitchIsFeltOnce: Story = {
  async play({ canvas, userEvent, args }) {
    const [liveSwitch] = canvas.getAllByRole('switch')

    if (liveSwitch == null) {
      throw new Error('The switch is missing.')
    }

    await expect(args.vibrate).not.toHaveBeenCalled()
    await userEvent.click(liveSwitch)
    await expect(args.vibrate).toHaveBeenCalledTimes(1)
    await expect(args.vibrate).toHaveBeenCalledWith('tick')
    await expect(liveSwitch).toBeChecked()
  },
}

export const QuickTakesLessTime: Story = {
  async play({ canvas }) {
    await expect(canvas.getByText('Time 0.6')).toBeVisible()
  },
}

function AppWithChangingTheme() {
  const [theme, setTheme] = useState<AppTheme>(createTheme())

  function chooseAnotherTheme() {
    setTheme(createTheme({ font: 'Georgia', motion: { entrance: 'none' } }))
  }

  return (
    <ThemeProvider colorMode="light" theme={theme}>
      <View>
        <Text role="button" onPress={chooseAnotherTheme}>
          Change
        </Text>
        <TextInput accessibilityLabel="Name" />
      </View>
    </ThemeProvider>
  )
}

export const KeepsWhatWasTyped: Story = {
  render: AppWithChangingTheme,
  async play({ canvas, userEvent }) {
    const name = canvas.getByLabelText('Name')

    await userEvent.type(name, 'Noa')
    await userEvent.click(canvas.getByRole('button', { name: 'Change' }))
    await expect(name).toHaveValue('Noa')
    await expect(name).toHaveStyle({ fontFamily: 'Georgia' })
  },
}
