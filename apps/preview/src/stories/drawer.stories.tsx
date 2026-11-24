import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from 'base-native/drawer'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/drawer.json'

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: theme.buttonPaddingSmall,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

function DrawerStory() {
  return (
    <Drawer>
      <DrawerTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{copy.drawerTitle}</DrawerTitle>
          <DrawerDescription>{copy.drawerDescription}</DrawerDescription>
        </DrawerHeader>
      </DrawerContent>
    </Drawer>
  )
}

const meta = {
  title: 'Drawer',
  component: DrawerStory,
} satisfies Meta<typeof DrawerStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function isDimArea(button: HTMLElement) {
  const label = button.textContent ?? ''

  return label.trim() == ''
}

async function openAndClose({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.trigger })

  await userEvent.click(trigger)

  await waitFor(async function showTheTitle() {
    await expect(screen.getByText(copy.drawerTitle)).toBeVisible()
  })

  const buttons = screen.getAllByRole('button')
  const dimAreas = buttons.filter(isDimArea)
  const dimArea = dimAreas[0]
  const isMissing = dimArea == null

  if (isMissing) {
    throw new Error('drawer dim area missing')
  }

  await userEvent.click(dimArea)

  await waitFor(async function hideTheTitle() {
    await expect(screen.queryByText(copy.drawerTitle)).toBeNull()
  })
}

export const Bottom: Story = {
  play: openAndClose,
}
