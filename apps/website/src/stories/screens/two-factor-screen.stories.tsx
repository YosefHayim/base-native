import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import {
  type TwoFactorCheck,
  TwoFactorScreen,
} from 'touchmade/two-factor-screen'

import copy from '@/copy/two-factor-screen.json'

import {
  leavesAfterBackPress,
  pretendToBeAndroid,
} from '@/stories/steps/android-back-button'

const appWay =
  'Authenticator app, A new code every 30 seconds, even without a connection.'
const textWay = 'Text message, Easy, but a phone number can be taken over.'

const clockWords =
  'Is the clock of your phone right? Set it to automatic, because the codes follow it.'

async function closePasskey() {
  return { message: copy.passkeyStopped }
}

async function makeKey() {
  return { address: copy.address, key: copy.key }
}

async function sendText() {}

async function checkCode({ code }: TwoFactorCheck) {
  if (code == copy.rightCode) {
    return { recoveryCodes: copy.recoveryCodes }
  }

  return { message: copy.wrongCode }
}

const meta: Meta<typeof TwoFactorScreen> = {
  title: 'Two-factor screen',
  component: TwoFactorScreen,
  args: {
    account: copy.account,
    defaultPhone: copy.phone,
    onCheckCode: fn(checkCode),
    onDone: fn(),
    onMakeKey: fn(makeKey),
    onOpenApp: fn(),
    onSaveCodes: fn(sendText),
    onSendText: fn(sendText),
  },
  decorators: [
    function standOnAPhone(Story) {
      return (
        <View style={styles.phone}>
          <Story />
        </View>
      )
    },
  ],
}

const styles = StyleSheet.create({
  phone: {
    width: 360,
    height: 720,
  },
})

export default meta

type Story = StoryObj<typeof TwoFactorScreen>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function press({ canvas, userEvent }: PlayStep, name: string) {
  const button = await canvas.findByRole('button', { name })

  await userEvent.click(button)
}

async function typeCode({ canvas, userEvent }: PlayStep, code: string) {
  const field = await canvas.findByLabelText('Code')

  await userEvent.clear(field)
  await userEvent.type(field, code)
}

async function goToTheCode(step: PlayStep) {
  await press(step, appWay)
  // The key has to be there before anybody can go on.
  await step.canvas.findByRole('button', { name: 'Copy' })
  await press(step, "I've added it")
}

async function setUpAnApp(step: PlayStep) {
  const { args, canvas } = step

  await goToTheCode(step)
  await typeCode(step, copy.rightCode)
  await canvas.findByRole('heading', { name: 'Keep these codes' })
  await expect(args.onCheckCode).toHaveBeenCalledWith({
    way: 'app',
    code: copy.rightCode,
  })

  await press(step, 'Save as a file')
  await expect(args.onSaveCodes).toHaveBeenCalledWith(copy.recoveryCodes)
  await press(step, 'Continue')
  await canvas.findByRole('heading', { name: 'Your second step is on' })
  await press(step, 'Done')
  await expect(args.onDone).toHaveBeenCalledTimes(1)
}

async function pointAtTheClock(step: PlayStep) {
  const { canvas } = step

  await goToTheCode(step)
  await typeCode(step, '111111')
  await canvas.findByText(copy.wrongCode)
  await expect(canvas.queryByText(clockWords)).toBeNull()
  await expect(canvas.getByLabelText('Code')).toHaveValue('')
  await expect(
    canvas.queryByRole('heading', { name: 'Keep these codes' }),
  ).toBeNull()

  await typeCode(step, '222222')
  await canvas.findByText(clockWords)
}

async function closeThePasskeyTwice(step: PlayStep) {
  const { args, canvas } = step
  const passkey =
    'Passkey, Your face, your finger or your screen lock. The safest one.'

  await press(step, passkey)
  await canvas.findByText(copy.passkeyStopped)
  await press(step, passkey)
  await expect(args.onPasskey).toHaveBeenCalledTimes(2)

  // Only wrong codes point at the clock.
  await goToTheCode(step)
  await canvas.findByLabelText('Code')
  await expect(canvas.queryByText(clockWords)).toBeNull()
}

async function sendTheTextToTheNumber(step: PlayStep) {
  await press(step, textWay)
  await press(step, 'Send me a code')
  await step.canvas.findByRole('heading', { name: 'Type the code' })
  await expect(step.args.onSendText).toHaveBeenCalledWith(copy.phone)
}

async function askBeforeCodesAreLost(step: PlayStep) {
  const { canvas } = step

  await goToTheCode(step)
  await typeCode(step, copy.rightCode)
  await press(step, 'Continue')
  await canvas.findByText("You haven't copied or saved them yet.")
  await press(step, 'I wrote them down')
  await canvas.findByRole('heading', { name: 'Your second step is on' })
}

async function goBackFromTheCodes(step: PlayStep) {
  const { canvas } = step

  await goToTheCode(step)
  await typeCode(step, copy.rightCode)
  await canvas.findByRole('heading', { name: 'Keep these codes' })

  await expect(leavesAfterBackPress()).toBe(false)
  await canvas.findByText("You haven't copied or saved them yet.")
  await expect(leavesAfterBackPress()).toBe(false)
  await expect(
    canvas.getByRole('heading', { name: 'Keep these codes' }),
  ).toBeVisible()

  await press(step, 'Save as a file')
  await waitFor(function letsGo() {
    return expect(leavesAfterBackPress()).toBe(true)
  })
}

async function offerNoCopyThatFails(step: PlayStep) {
  const { canvas } = step

  await press(step, appWay)
  await canvas.findByText("I've added it")
  await expect(canvas.queryByRole('button', { name: 'Copy' })).toBeNull()

  await press(step, "I've added it")
  await typeCode(step, copy.rightCode)
  await canvas.findByRole('button', { name: 'Save as a file' })
  await expect(canvas.queryByRole('button', { name: 'Copy all' })).toBeNull()
}

async function copyWithTheApp(step: PlayStep) {
  await goToTheCode(step)
  await typeCode(step, copy.rightCode)
  await press(step, 'Copy all')
  await step.canvas.findByRole('button', { name: 'Copied' })
  await expect(step.args.onCopy).toHaveBeenLastCalledWith(
    copy.recoveryCodes.join('\n'),
  )
}

async function startNothingOffline({ args, canvas }: PlayStep) {
  await canvas.findByText("You're offline. Setting this up needs a connection.")

  const app = canvas.getByRole('button', { name: appWay })

  await expect(app).toBeDisabled()
  await expect(args.onMakeKey).not.toHaveBeenCalled()
}

export const AuthenticatorApp: Story = { play: setUpAnApp }

export const WrongTwice: Story = { play: pointAtTheClock }

export const PasskeyClosed: Story = {
  args: { onPasskey: fn(closePasskey) },
  play: closeThePasskeyTwice,
}

export const TextMessage: Story = { play: sendTheTextToTheNumber }

export const CodesNotKept: Story = { play: askBeforeCodesAreLost }

export const BackOnAndroidKeepsTheCodes: Story = {
  args: { onCopy: fn(sendText) },
  beforeEach: pretendToBeAndroid,
  play: goBackFromTheCodes,
}

export const PhoneWithoutCopying: Story = {
  beforeEach: pretendToBeAndroid,
  play: offerNoCopyThatFails,
}

export const PhoneThatCopies: Story = {
  args: { onCopy: fn(sendText) },
  beforeEach: pretendToBeAndroid,
  play: copyWithTheApp,
}

export const Offline: Story = {
  args: { status: 'offline' },
  play: startNothingOffline,
}
