import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'base-native/dropdown-menu'
import {
  type SelectionMotion,
  selectionMotionOfApp,
} from 'base-native/use-selection-motion'
import { StyleSheet, View } from 'react-native'
import { expect, fn, screen, waitFor } from 'storybook/test'

const WORDS = { open: 'More', choice: 'Archive', beside: 'Save' }

const pressBeside = fn()

interface MenuWithNeighborProps {
  selection: SelectionMotion
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 200,
  },
})

function MenuWithNeighbor({ selection }: MenuWithNeighborProps) {
  return (
    <selectionMotionOfApp.Provider value={selection}>
      <View style={looks.row}>
        <DropdownMenu>
          <DropdownMenuTrigger>{WORDS.open}</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>{WORDS.choice}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button label={WORDS.beside} onPress={pressBeside} />
      </View>
    </selectionMotionOfApp.Provider>
  )
}

const meta = {
  title: 'Closing menu',
  component: MenuWithNeighbor,
  args: { selection: 'liquid' },
  beforeEach() {
    pressBeside.mockClear()
  },
} satisfies Meta<typeof MenuWithNeighbor>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function findPicture() {
  return document.querySelector('body > [inert]')
}

async function openMenu({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: WORDS.open }))
  await screen.findByRole('menuitem', { name: WORDS.choice })
  await new Promise(function waitUntilGrown(resolve) {
    setTimeout(resolve, 600)
  })
}

async function closeAndGoOn(step: PlayStep) {
  const { canvas } = step

  await openMenu(step)
  screen.getByRole('menuitem', { name: WORDS.choice }).click()

  await waitFor(function expectPicture() {
    expect(findPicture()).not.toBeNull()
  })

  // The menu is already gone for a screen reader, the keyboard and the mouse.
  await expect(screen.queryByRole('menuitem')).toBeNull()
  await expect(canvas.getByRole('button', { name: WORDS.open })).toHaveFocus()

  const beside = canvas.getByRole('button', { name: WORDS.beside })
  const { left, top, width, height } = beside.getBoundingClientRect()
  const pressed = document.elementFromPoint(left + width / 2, top + height / 2)

  await expect(beside.contains(pressed)).toBe(true)
  beside.click()
  await expect(pressBeside).toHaveBeenCalledOnce()
  await expect(findPicture()).not.toBeNull()

  await waitFor(
    function expectNoPicture() {
      expect(findPicture()).toBeNull()
    },
    { timeout: 500 },
  )
}

async function closeWithoutPicture(step: PlayStep) {
  await openMenu(step)
  screen.getByRole('menuitem', { name: WORDS.choice }).click()

  await waitFor(function expectClosed() {
    expect(screen.queryByRole('menuitem')).toBeNull()
  })
  await expect(findPicture()).toBeNull()
}

export const OnlyAPictureShrinks: Story = { play: closeAndGoOn }

export const ClassicIsGoneAtOnce: Story = {
  args: { selection: 'classic' },
  play: closeWithoutPicture,
}
