import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from 'touchmade/context-menu'
import { design } from 'touchmade/design'

import copy from '@/copy/context-menu.json'
import { ContextMenuExamples } from '@/examples/overlays/context-menu-examples'
import { wait } from '@/stories/steps/wait'

const MENU_CHOICES = [copy.smallChoice, copy.largeChoice] as const

const rowBorderWidth = 1

const styles = StyleSheet.create({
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
      <ContextMenuTrigger style={styles.row}>
        <Text style={styles.rowLabel}>{copy.rowLabel}</Text>
      </ContextMenuTrigger>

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
    </ContextMenu>
  )
}

function showVariants() {
  return <ContextMenuVariants />
}

const meta = {
  title: 'Context menu',
  component: ContextMenuExamples,
} satisfies Meta<typeof ContextMenuExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openOnLongPress({ canvas, userEvent }: PlayStep) {
  const row = canvas.getByRole('button', { name: copy.rowLabel })

  await userEvent.pointer([{ keys: '[MouseLeft>]', target: row }])

  const longPressWaitMilliseconds = 600

  await wait(longPressWaitMilliseconds)

  await expect(screen.getByText(copy.menuLabel)).toBeVisible()

  await userEvent.pointer([{ keys: '[/MouseLeft]' }])
}

export const LongPress: Story = {
  play: openOnLongPress,
}

export const Variants: Story = {
  render: showVariants,
}

function PressableRow() {
  const [pressCount, setPressCount] = useState(0)

  function openRow() {
    setPressCount(pressCount + 1)
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <Pressable
          accessibilityRole="button"
          onPress={openRow}
          style={styles.row}
        >
          <Text style={styles.rowLabel}>{copy.rowLabel}</Text>
        </Pressable>
      </ContextMenuTrigger>

      <ContextMenuContent>
        <ContextMenuLabel>{copy.menuLabel}</ContextMenuLabel>
        <ContextMenuItem>{copy.firstAction}</ContextMenuItem>
      </ContextMenuContent>

      <Text>{`Opened ${pressCount}`}</Text>
    </ContextMenu>
  )
}

function showPressableRow() {
  return <PressableRow />
}

async function pressAndRightClick({ canvas, userEvent }: PlayStep) {
  const row = canvas.getByRole('button', { name: copy.rowLabel })

  await expect(canvas.getAllByRole('button')).toHaveLength(1)

  // The menu of the story before may still be fading out.
  await waitFor(async function waitForNoMenu() {
    await expect(screen.queryByText(copy.menuLabel)).toBeNull()
  })

  await userEvent.click(row)
  row.focus()
  await userEvent.keyboard('{Enter}')

  // Both open the row, and neither opens the menu.
  await expect(canvas.getByText('Opened 2')).toBeVisible()
  await expect(screen.queryByText(copy.menuLabel)).toBeNull()

  await userEvent.pointer([{ keys: '[MouseRight]', target: row }])

  await waitFor(async function showTheMenu() {
    await expect(screen.getByText(copy.menuLabel)).toBeVisible()
  })
  await expect(canvas.getByText('Opened 2')).toBeVisible()
}

export const AroundAPressableRow: Story = {
  render: showPressableRow,
  play: pressAndRightClick,
}
