import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor, within } from 'storybook/test'
import { Button } from 'touchmade/button'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import { saveDeviceChoice } from '@/docs/component-page/stage/device-choice'
import { savePhoneChoice } from '@/docs/component-page/stage/phone-choice'
import { Stage } from '@/docs/component-page/stage/stage'
import { createPlayground } from '@/docs/playground-section/playground'
import { ScreenPhone } from '@/docs/stages/screen-phone'

import en from '@/en.json'

const meta = {
  title: 'Phones on the stage',
  component: StageWithCounter,
  beforeEach: function startWithIphone() {
    saveDeviceChoice('phone')
    savePhoneChoice('iphone')
  },
} satisfies Meta<typeof StageWithCounter>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const counterPlayground = createPlayground({
  control: CounterScreen,
  apiRows: [],
  importsByPath: { 'components/counter-screen': { CounterScreen } },
  isScreen: true,
  start: <CounterScreen />,
})

// A screen that remembers how often it was pressed.
function CounterScreen() {
  const [pressCount, setPressCount] = useState(0)

  function countPress() {
    setPressCount(pressCount + 1)
  }

  return (
    <ScreenFrame title="Counter">
      <Button
        entrance="none"
        label={`Pressed ${pressCount}`}
        onPress={countPress}
      />
    </ScreenFrame>
  )
}

function StageWithCounter() {
  return (
    <View style={styles.window}>
      <Stage
        codeSample=""
        description="A screen to press on"
        installCommand="npx touchmade add button"
        isSettingsOpen={false}
        path="/components/counter"
        playground={counterPlayground}
        showcase={
          <ScreenPhone hint="Press the button">
            <CounterScreen />
          </ScreenPhone>
        }
        title="Counter screen"
        onSettingsToggle={keepSettingsClosed}
      />
    </View>
  )
}

function keepSettingsClosed() {}

function findPhone(canvas: PlayStep['canvas'], place: number) {
  const phone = canvas.getAllByTestId('stage-phone')[place]

  if (phone == null) {
    throw new Error('The phone is missing on the stage.')
  }

  return phone
}

async function useBothPhones({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: en.stageBothPhones }))

  const iphone = findPhone(canvas, 0)
  const android = findPhone(canvas, 1)

  await userEvent.click(within(iphone).getByText('Pressed 0'))
  await userEvent.click(within(iphone).getByText('Pressed 1'))
  await userEvent.click(within(android).getByText('Pressed 0'))

  await expect(within(iphone).getByText('Pressed 2')).toBeVisible()
  await expect(within(android).getByText('Pressed 1')).toBeVisible()
}

export const BothPhonesAreUsedSeparately: Story = { play: useBothPhones }

async function keepWhatWasDone({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText('Pressed 0'))
  await userEvent.click(canvas.getByRole('radio', { name: en.stageBothPhones }))

  const iphone = findPhone(canvas, 0)

  await expect(within(iphone).getByText('Pressed 1')).toBeVisible()

  await userEvent.click(canvas.getByRole('radio', { name: en.stageAndroid }))
  await waitFor(function iphoneIsGone() {
    expect(iphone).not.toBeVisible()
  })

  await userEvent.click(canvas.getByRole('radio', { name: en.stageIphone }))
  await waitFor(function iphoneIsBack() {
    expect(within(iphone).getByText('Pressed 1')).toBeVisible()
  })
}

export const PhoneKeepsWhatWasDoneOnIt: Story = { play: keepWhatWasDone }

async function chooseWithKeys({ canvas, userEvent }: PlayStep) {
  const group = canvas.getByRole('radiogroup', { name: en.stagePhones })
  const iphone = within(group).getByRole('radio', { name: en.stageIphone })
  const android = within(group).getByRole('radio', { name: en.stageAndroid })
  const both = within(group).getByRole('radio', { name: en.stageBothPhones })

  iphone.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(android).toHaveFocus()
  await expect(android).toBeChecked()

  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  await expect(iphone).toBeChecked()

  await userEvent.keyboard('{ArrowLeft}')
  await expect(both).toBeChecked()
  await expect(both).toHaveAttribute('tabindex', '0')
  await expect(iphone).toHaveAttribute('tabindex', '-1')
}

export const ArrowKeysChooseThePhone: Story = { play: chooseWithKeys }

async function keepSwitchInPlace({ canvas, userEvent }: PlayStep) {
  const group = canvas.getByRole('radiogroup', { name: en.stagePhones })
  const placeBefore = group.getBoundingClientRect()

  await userEvent.click(canvas.getByRole('radio', { name: en.stageBothPhones }))

  const placeAfter = group.getBoundingClientRect()

  await expect(placeAfter.top).toBe(placeBefore.top)
  await expect(placeAfter.left).toBe(placeBefore.left)
}

export const SwitchStaysUnderTheFinger: Story = { play: keepSwitchInPlace }

async function showPhonesOnlyForThePhone({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: en.stageWeb }))

  await expect(
    canvas.queryByRole('radiogroup', { name: en.stagePhones }),
  ).toBeNull()
}

export const SwitchIsGoneWithoutAPhone: Story = {
  play: showPhonesOnlyForThePhone,
}

const styles = StyleSheet.create({
  window: {
    minHeight: 860,
  },
})
