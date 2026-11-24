import type { Meta, StoryObj } from '@storybook/react-native'
import { Toggle } from 'base-native/toggle'
import { expect } from 'storybook/test'

import copy from '@/copy/toggle.json'

const meta = {
  title: 'Toggle',
  component: Toggle,
  args: {
    children: copy.controlledLabel,
  },
} satisfies Meta<typeof Toggle>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressToggle({ canvas, userEvent }: PlayStep) {
  const toggleLabel = canvas.getByText(copy.controlledLabel)

  await userEvent.click(toggleLabel)

  const toggle = toggleLabel.closest('[role]')
  const isToggleMissing = toggle == null

  if (isToggleMissing) {
    throw new Error('toggle missing')
  }

  const pressedPlate = toggle.firstElementChild
  const isPlateMissing = pressedPlate == null

  if (isPlateMissing) {
    throw new Error('toggle plate missing')
  }

  const fadeWaitMilliseconds = 400

  await new Promise(function waitForPressedPlate(finishWait) {
    setTimeout(finishWait, fadeWaitMilliseconds)
  })

  const plateOpacity = window.getComputedStyle(pressedPlate).opacity

  await expect(plateOpacity).toBe('1')
}

export const Default: Story = {
  play: pressToggle,
}

export const On: Story = {
  args: {
    defaultPressed: true,
  },
}

export const Outline: Story = {
  args: {
    children: copy.outlineLabel,
    variant: 'outline',
  },
}

export const Small: Story = {
  args: {
    size: 'sm',
  },
}

export const Large: Story = {
  args: {
    size: 'lg',
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}
