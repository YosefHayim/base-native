import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import copy from '@/copy/button.json'
import en from '../en.json'

const recordPress = fn()
const recordStatus = fn()

const TURN_BACK_TIME = { timeout: 4000 }

const looks = StyleSheet.create({
  start: {
    alignItems: 'flex-start',
  },
})

function ignorePress() {}

const meta = {
  title: 'Button',
  component: Button,
  args: {
    label: en.buttonPrimary,
    onPress: ignorePress,
  },
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressPrimary({ args, canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: en.buttonPrimary })

  await userEvent.click(button)

  const press = args.onPress
  const isMissing = press == null

  if (isMissing) {
    throw new Error('press missing')
  }

  await expect(press).toHaveBeenCalled()
}

export const Primary: Story = {
  args: {
    onPress: recordPress,
  },
  play: pressPrimary,
}

export const Destructive: Story = {
  args: {
    label: en.buttonDestructive,
    variant: 'destructive',
  },
}

export const Outline: Story = {
  args: {
    label: en.buttonOutline,
    variant: 'outline',
  },
}

export const Secondary: Story = {
  args: {
    label: en.buttonSecondary,
    variant: 'secondary',
  },
}

export const Ghost: Story = {
  args: {
    label: en.buttonGhost,
    variant: 'ghost',
  },
}

export const Link: Story = {
  args: {
    label: en.buttonLinkLook,
    variant: 'link',
  },
}

export const Disabled: Story = {
  args: {
    label: en.buttonDisabled,
    disabled: true,
  },
}

export const ExtraSmall: Story = {
  args: {
    label: en.buttonExtraSmall,
    size: 'xs',
  },
}

export const Large: Story = {
  args: {
    label: en.buttonLarge,
    size: 'lg',
  },
}

export const Icon: Story = {
  args: {
    label: en.buttonIconMark,
    size: 'icon',
  },
}

async function pressWhileItWorks({ args, canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: copy.payLabel })

  await expect(button).toHaveAttribute('aria-busy', 'true')
  await userEvent.click(button)
  await userEvent.click(button)
  await expect(args.onPress).not.toHaveBeenCalled()
}

export const WorkingButtonCannotBePressed: Story = {
  args: {
    label: copy.payLabel,
    onPress: recordPress,
    status: 'loading',
  },
  play: pressWhileItWorks,
}

async function pressDoneButton({ args, canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: copy.payLabel })

  await expect(await canvas.findByText(copy.payDone)).toBeInTheDocument()
  await userEvent.click(button)
  await expect(args.onPress).not.toHaveBeenCalled()

  await waitFor(async function turnedBack() {
    await expect(canvas.queryByText(copy.payDone)).toBeNull()
  }, TURN_BACK_TIME)

  await expect(args.onStatusChange).toHaveBeenCalledWith('idle')
  await userEvent.click(button)
  await expect(args.onPress).toHaveBeenCalledTimes(1)
}

export const DoneButtonTurnsBackByItself: Story = {
  args: {
    doneLabel: copy.payDone,
    label: copy.payLabel,
    onPress: recordPress,
    onStatusChange: recordStatus,
    status: 'done',
  },
  play: pressDoneButton,
}

async function pressFailedButton({ args, canvas, userEvent }: PlayStep) {
  await expect(await canvas.findByText(copy.sendFailed)).toBeInTheDocument()
  await userEvent.click(canvas.getByRole('button', { name: copy.sendLabel }))
  await expect(args.onPress).toHaveBeenCalledTimes(1)
}

export const FailedButtonCanBePressedAtOnce: Story = {
  args: {
    failedLabel: copy.sendFailed,
    label: copy.sendLabel,
    onPress: recordPress,
    status: 'failed',
  },
  play: pressFailedButton,
}

function showSameWidth() {
  return (
    <View style={looks.start}>
      <Button entrance="none" label={copy.payLabel} />
      <Button entrance="none" label={copy.payLabel} status="loading" />
      <Button entrance="none" label={copy.payLabel} status="failed" />
    </View>
  )
}

async function compareWidths({ canvas }: PlayStep) {
  const [plain, loading, failed] = canvas.getAllByRole('button')
  const plainWidth = plain?.getBoundingClientRect().width

  await expect(loading?.getBoundingClientRect().width).toBe(plainWidth)
  await expect(failed?.getBoundingClientRect().width).toBe(plainWidth)
}

export const StatusKeepsTheWidth: Story = {
  render: showSameWidth,
  play: compareWidths,
}

function showInbox() {
  return (
    <Button
      count={128}
      icon={<View />}
      label={copy.inboxLabel}
      size="icon"
      variant="outline"
    />
  )
}

async function findInbox({ canvas }: PlayStep) {
  const inbox = canvas.getByRole('button', { name: 'Inbox, 128 unread' })

  await expect(inbox).toHaveTextContent('99+')
}

export const IconButtonSaysItsLabelAndCount: Story = {
  render: showInbox,
  play: findInbox,
}
