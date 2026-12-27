import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { type AppDesign, createDesign } from 'base-native/design'
import { DesignProvider } from 'base-native/design-provider'
import { EmailCodeScreen } from 'base-native/email-code-screen'
import { RadioGroup, RadioGroupItem } from 'base-native/radio-group'
import { Switch } from 'base-native/switch'
import { TextInput } from 'base-native/text'
import { useTimeScale } from 'base-native/use-reduced-motion'
import type { Feeling } from 'base-native/vibration'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

interface FeltAppProps {
  vibrate: (feeling: Feeling) => void
}

const quickDesign = createDesign({ motion: { speed: 'quick' } })

function TimeReport() {
  const timeScale = useTimeScale()

  return <Text>{`Time ${timeScale}`}</Text>
}

function FeltApp({ vibrate }: FeltAppProps) {
  const [isOn, setIsOn] = useState(false)

  return (
    <DesignProvider colorMode="light" vibrate={vibrate}>
      <DesignProvider design={quickDesign}>
        <Switch checked={isOn} onCheckedChange={setIsOn} />
        <Switch checked={false} disabled onCheckedChange={setIsOn} />
        <TimeReport />
      </DesignProvider>
    </DesignProvider>
  )
}

// The phone skips what comes within 40 ms, also from the story before.
async function waitForAStillPhone() {
  await new Promise(function wait(resolve) {
    setTimeout(resolve, 60)
  })
}

function refuseCode() {
  return { message: 'That code isn’t right.' }
}

function sendNothing() {
  return undefined
}

const meta = {
  title: 'App settings',
  component: FeltApp,
  args: { vibrate: fn() },
  beforeEach: waitForAStillPhone,
} satisfies Meta<typeof FeltApp>

export default meta

type Story = StoryObj<typeof meta>

// Also through a design inside the one that knows the vibration.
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

export const AChoiceIsFeltOnce: Story = {
  render: function showChoices({ vibrate }) {
    return (
      <DesignProvider colorMode="light" vibrate={vibrate}>
        <RadioGroup defaultValue="card" label="Pay with">
          <RadioGroupItem value="card">
            <Text>Card</Text>
          </RadioGroupItem>
          <RadioGroupItem value="cash">
            <Text>Cash</Text>
          </RadioGroupItem>
        </RadioGroup>
      </DesignProvider>
    )
  },
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getByRole('radio', { name: 'Card' }))
    await expect(args.vibrate).not.toHaveBeenCalled()
    await userEvent.click(canvas.getByRole('radio', { name: 'Cash' }))
    await expect(args.vibrate).toHaveBeenCalledExactlyOnceWith('tick')
  },
}

export const APlainButtonIsNotFelt: Story = {
  render: function showButton({ vibrate }) {
    return (
      <DesignProvider colorMode="light" vibrate={vibrate}>
        <Button label="Pay" />
      </DesignProvider>
    )
  },
  async play({ canvas, userEvent, args }) {
    await userEvent.click(canvas.getByRole('button', { name: 'Pay' }))
    await expect(args.vibrate).not.toHaveBeenCalled()
  },
}

export const AWrongCodeWarns: Story = {
  render: function showCodeScreen({ vibrate }) {
    return (
      <DesignProvider colorMode="light" vibrate={vibrate}>
        <EmailCodeScreen
          email="noa@example.com"
          onCheck={refuseCode}
          onResend={sendNothing}
        />
      </DesignProvider>
    )
  },
  async play({ canvas, userEvent, args }) {
    await userEvent.type(canvas.getByRole('textbox'), '123456')
    await waitFor(function wasFelt() {
      return expect(args.vibrate).toHaveBeenCalledExactlyOnceWith('warning')
    })
  },
}

export const QuickTakesLessTime: Story = {
  async play({ canvas }) {
    await expect(canvas.getByText('Time 0.6')).toBeVisible()
  },
}

function AppWithChangingDesign() {
  const [design, setDesign] = useState<AppDesign>(createDesign())

  function chooseAnotherDesign() {
    setDesign(createDesign({ font: 'Georgia', motion: { entrance: 'none' } }))
  }

  return (
    <DesignProvider colorMode="light" design={design}>
      <View>
        <Text role="button" onPress={chooseAnotherDesign}>
          Change
        </Text>
        <TextInput accessibilityLabel="Name" />
      </View>
    </DesignProvider>
  )
}

export const KeepsWhatWasTyped: Story = {
  render: AppWithChangingDesign,
  async play({ canvas, userEvent }) {
    const name = canvas.getByLabelText('Name')

    await userEvent.type(name, 'Noa')
    await userEvent.click(canvas.getByRole('button', { name: 'Change' }))
    await expect(name).toHaveValue('Noa')
    await expect(name).toHaveStyle({ fontFamily: 'Georgia' })
  },
}
