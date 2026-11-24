import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from 'base-native/sheet'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/sheet.json'
import { SheetPreview } from '@/pages/sheet-preview'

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
  actions: {
    flexDirection: 'row',
    gap: theme.actionGap,
    justifyContent: 'flex-end',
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

function SheetOnTheLeft() {
  return (
    <Sheet>
      <SheetTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </SheetTrigger>

      <SheetContent side="left">
        <SheetHeader style={looks.header}>
          <SheetTitle>{copy.leftTitle}</SheetTitle>
          <SheetDescription>{copy.leftDescription}</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}

function NarrowSheet() {
  return (
    <Sheet>
      <SheetTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </SheetTrigger>

      <SheetContent side="right" size="narrow">
        <SheetHeader style={looks.header}>
          <SheetTitle>{copy.narrowTitle}</SheetTitle>
          <SheetDescription>{copy.narrowDescription}</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}

function FooterSheet() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    setIsOpen(nextOpen)
  }

  function handleDismissPress() {
    setIsOpen(false)
  }

  return (
    <Sheet onOpenChange={handleOpenChange} open={isOpen}>
      <SheetTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </SheetTrigger>

      <SheetContent>
        <SheetHeader style={looks.header}>
          <SheetTitle>{copy.footerTitle}</SheetTitle>
          <SheetDescription>{copy.footerDescription}</SheetDescription>
        </SheetHeader>

        <SheetFooter>
          <View style={looks.actions}>
            <Button
              label={copy.cancel}
              onPress={handleDismissPress}
              variant="outline"
            />
            <Button label={copy.save} onPress={handleDismissPress} />
          </View>
        </SheetFooter>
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

async function applyTheFilters({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.trigger })

  await userEvent.click(trigger)

  await waitFor(async function showApply() {
    const applyButton = screen.getByRole('button', { name: copy.apply })

    await expect(applyButton).toBeVisible()
  })

  const applyButton = screen.getByRole('button', { name: copy.apply })

  await userEvent.click(applyButton)

  await waitFor(async function showTheConfirmation() {
    const confirmation = screen.getByText(copy.filtersApplied)

    await expect(confirmation).toBeVisible()
  })
}

async function saveTheSheet({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.trigger })

  await userEvent.click(trigger)

  await waitFor(async function showTheTitle() {
    await expect(screen.getByText(copy.footerTitle)).toBeVisible()
  })

  const saveButton = screen.getByRole('button', { name: copy.save })

  await userEvent.click(saveButton)

  await waitFor(async function hideTheTitle() {
    await expect(screen.queryByText(copy.footerTitle)).toBeNull()
  })
}

export const Right: Story = {
  play: openAndClose,
}

export const Left: Story = {
  render: SheetOnTheLeft,
}

export const Narrow: Story = {
  render: NarrowSheet,
}

export const Filters: Story = {
  render: SheetPreview,
  play: applyTheFilters,
}

export const Footer: Story = {
  render: FooterSheet,
  play: saveTheSheet,
}
