import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from 'base-native/sheet'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/sheet.json'

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  trigger: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingSmall,
    borderWidth: triggerBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  header: {
    paddingEnd: theme.controlHeight,
  },
})

function SheetStory() {
  return (
    <Sheet>
      <SheetTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </SheetTrigger>

      <SheetContent>
        <SheetHeader style={looks.header}>
          <SheetTitle>{copy.sheetTitle}</SheetTitle>
          <SheetDescription>{copy.sheetDescription}</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}

const meta = {
  title: 'Sheet',
  component: SheetStory,
} satisfies Meta<typeof SheetStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openAndClose({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.trigger })

  await userEvent.click(trigger)

  await waitFor(async function showTheTitle() {
    await expect(screen.getByText(copy.sheetTitle)).toBeVisible()
  })

  const closeButton = screen.getByRole('button', { name: 'Close' })

  await userEvent.click(closeButton)

  await waitFor(async function hideTheTitle() {
    await expect(screen.queryByText(copy.sheetTitle)).toBeNull()
  })
}

export const Right: Story = {
  play: openAndClose,
}
