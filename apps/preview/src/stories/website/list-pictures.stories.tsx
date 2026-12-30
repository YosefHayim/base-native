import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
} from 'touchmade/alert-dialog'
import { Command, CommandList } from 'touchmade/command'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from 'touchmade/context-menu'
import { Dialog } from 'touchmade/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'touchmade/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'touchmade/tooltip'

import { AlertDialogCardPicture } from '@/docs/card-pictures/overlays/alert-dialog-card-picture'
import { CommandCardPicture } from '@/docs/card-pictures/overlays/command-card-picture'
import { ContextMenuCardPicture } from '@/docs/card-pictures/overlays/context-menu-card-picture'
import { DialogCardPicture } from '@/docs/card-pictures/overlays/dialog-card-picture'
import { DropdownMenuCardPicture } from '@/docs/card-pictures/overlays/dropdown-menu-card-picture'
import { TooltipCardPicture } from '@/docs/card-pictures/overlays/tooltip-card-picture'

const REAL_WORDS = 'The real one'

type ControlName =
  | 'tooltip'
  | 'dropdownMenu'
  | 'contextMenu'
  | 'command'
  | 'dialog'
  | 'alertDialog'

interface SideBySideProps {
  control: ControlName
}

function ignoreClose() {}

// One picture of the component list beside the control it stands for.
function SideBySide({ control }: SideBySideProps) {
  return (
    <View style={styles.pair}>
      {control == 'tooltip' && (
        <>
          <TooltipCardPicture />
          <TooltipProvider>
            <Tooltip defaultOpen entrance="none">
              <TooltipTrigger label="Trigger">
                <Text>Trigger</Text>
              </TooltipTrigger>
              <TooltipContent>{REAL_WORDS}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </>
      )}
      {control == 'dropdownMenu' && (
        <>
          <DropdownMenuCardPicture />
          <DropdownMenu defaultOpen entrance="none">
            <DropdownMenuTrigger label="Trigger">
              <Text>Trigger</Text>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>{REAL_WORDS}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
      {control == 'contextMenu' && (
        <>
          <ContextMenuCardPicture />
          <ContextMenu defaultOpen entrance="none">
            <ContextMenuTrigger>
              <Text>Trigger</Text>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>{REAL_WORDS}</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </>
      )}
      {control == 'command' && (
        <>
          <CommandCardPicture />
          <Command entrance="none">
            <CommandList>
              <Text>{REAL_WORDS}</Text>
            </CommandList>
          </Command>
        </>
      )}
      {control == 'dialog' && (
        <>
          <DialogCardPicture />
          <Dialog
            closeLabel="Close"
            description="Words of the real one"
            entrance="none"
            onOpenChange={ignoreClose}
            open
            title={REAL_WORDS}
          >
            <View />
          </Dialog>
        </>
      )}
      {control == 'alertDialog' && (
        <>
          <AlertDialogCardPicture />
          <AlertDialog defaultOpen>
            <AlertDialogContent>
              <AlertDialogTitle>{REAL_WORDS}</AlertDialogTitle>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </View>
  )
}

const meta = {
  title: 'Component list pictures',
  component: SideBySide,
} satisfies Meta<typeof SideBySide>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The nearest box with a line around it is what a reader sees as the surface.
function readSurfaceLook(words: HTMLElement) {
  let box: HTMLElement | null = words

  while (box != null) {
    const style = getComputedStyle(box)

    if (style.borderTopWidth != '0px') {
      return {
        background: style.backgroundColor,
        corners: style.borderTopLeftRadius,
        shadow: style.boxShadow,
      }
    }

    box = box.parentElement
  }

  return null
}

function expectSameSurface(wordsInPicture: string) {
  return async function compareSurfaces(_step: PlayStep) {
    await waitFor(async function showTheSameSurface() {
      const inPicture = readSurfaceLook(screen.getByText(wordsInPicture))
      const inControl = readSurfaceLook(screen.getByText(REAL_WORDS))

      await expect(inControl).not.toBeNull()
      await expect(inPicture).toEqual(inControl)
    })
  }
}

export const TooltipPicture: Story = {
  args: { control: 'tooltip' },
  play: expectSameSurface('Add to your library'),
}

export const DropdownMenuPicture: Story = {
  args: { control: 'dropdownMenu' },
  play: expectSameSurface('Rename'),
}

export const ContextMenuPicture: Story = {
  args: { control: 'contextMenu' },
  play: expectSameSurface('Copy link'),
}

export const CommandPicture: Story = {
  args: { control: 'command' },
  play: expectSameSurface('New note'),
}

export const DialogPicture: Story = {
  args: { control: 'dialog' },
  play: expectSameSurface('Share this note'),
}

export const AlertDialogPicture: Story = {
  args: { control: 'alertDialog' },
  play: expectSameSurface('Delete this note?'),
}

const styles = StyleSheet.create({
  pair: {
    gap: 24,
  },
})
