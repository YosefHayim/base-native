import type { Meta, StoryObj } from '@storybook/react-native'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from 'base-native/context-menu'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { expect, screen } from 'storybook/test'

import copy from '@/copy/context-menu.json'
import { ContextMenuPreview } from '@/pages/context-menu-preview'

const MENU_CHOICES = [copy.smallChoice, copy.largeChoice] as const

const rowBorderWidth = 1

const looks = StyleSheet.create({
  row: {
    width: '100%',
    justifyContent: 'center',
    minHeight: design.controlHeightLarge,
    paddingHorizontal: design.buttonPaddingSmall,
    borderWidth: rowBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.background,
  },
  rowLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})

function showMenuChoice(choice: string) {
  return (
    <ContextMenuRadioItem key={choice} value={choice}>
      {choice}
    </ContextMenuRadioItem>
  )
}

function ContextMenuVariants() {
  const [isShown, setIsShown] = useState(false)
  const [pickedChoice, setPickedChoice] = useState(copy.smallChoice)

  function handleCheckedChange(nextChecked: boolean) {
    setIsShown(nextChecked)
  }

  function handleChoiceChange(selected: string) {
    setPickedChoice(selected)
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger style={looks.row}>
        <Text style={looks.rowLabel}>{copy.rowLabel}</Text>
      </ContextMenuTrigger>

      <ContextMenuPortal>
        <ContextMenuContent>
          <ContextMenuLabel>{copy.menuLabel}</ContextMenuLabel>

          <ContextMenuGroup>
            <ContextMenuItem>
              {copy.firstAction}

              <ContextMenuShortcut>{copy.copyShortcut}</ContextMenuShortcut>
            </ContextMenuItem>

            <ContextMenuItem variant="destructive">
              {copy.deleteAction}
            </ContextMenuItem>
          </ContextMenuGroup>

          <ContextMenuSeparator />

          <ContextMenuCheckboxItem
            checked={isShown}
            onCheckedChange={handleCheckedChange}
          >
            {copy.checkboxLabel}
          </ContextMenuCheckboxItem>

          <ContextMenuRadioGroup
            value={pickedChoice}
            onValueChange={handleChoiceChange}
          >
            {MENU_CHOICES.map(showMenuChoice)}
          </ContextMenuRadioGroup>

          <ContextMenuSub>
            <ContextMenuSubTrigger>{copy.moreAction}</ContextMenuSubTrigger>

            <ContextMenuSubContent>
              <ContextMenuItem>{copy.shareAction}</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenuPortal>
    </ContextMenu>
  )
}

function showVariants() {
  return <ContextMenuVariants />
}

const meta = {
  title: 'Context menu',
  component: ContextMenuPreview,
} satisfies Meta<typeof ContextMenuPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openOnLongPress({ canvas, userEvent }: PlayStep) {
  const row = canvas.getByRole('button', { name: copy.rowLabel })

  await userEvent.pointer([{ keys: '[MouseLeft>]', target: row }])

  const longPressWaitMilliseconds = 600

  await new Promise(function waitForLongPress(finishWait) {
    setTimeout(finishWait, longPressWaitMilliseconds)
  })

  await expect(screen.getByText(copy.menuLabel)).toBeVisible()

  await userEvent.pointer([{ keys: '[/MouseLeft]' }])
}

export const LongPress: Story = {
  play: openOnLongPress,
}

export const Variants: Story = {
  render: showVariants,
}
