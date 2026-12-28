import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fn, screen, waitFor, within } from 'storybook/test'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import { MenuButton, MenuButtonItem } from 'touchmade/menu-button'

import copy from '@/copy/menu-button.json'
import { MenuButtonPreview } from '@/pages/menu-button-preview'
import { waitMilliseconds } from '@/stories/drag'

const chooseBook = fn()
const HALF_WAY = 300
const ANOTHER_LOOK = 150

const meta = {
  title: 'Menu button',
  component: MenuButtonPreview,
} satisfies Meta<typeof MenuButtonPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ShortMenu() {
  return (
    <View style={looks.page}>
      <Text>{copy.brand}</Text>

      <MenuButton entrance="none" label={copy.menu}>
        <MenuButtonItem label={copy.treatments} />
        <MenuButtonItem label={copy.book} onPress={chooseBook} />
        <MenuButtonItem label={copy.findUs} note={copy.findUsNote} />
      </MenuButton>
    </View>
  )
}

function LongMenu() {
  return (
    <View style={looks.page}>
      <Text>{copy.brand}</Text>

      <MenuButton entrance="none" label={copy.menu}>
        {[...copy.cities, copy.signIn].map(function showCity(city) {
          return <MenuButtonItem key={city} label={city} />
        })}
      </MenuButton>
    </View>
  )
}

function GrowingMenu() {
  const [hasNewRow, setHasNewRow] = useState(false)

  function addNewRow() {
    setHasNewRow(true)
  }

  return (
    <View style={looks.page}>
      <MenuButton entrance="none" label={copy.menu}>
        <Button entrance="none" label={copy.team} onPress={addNewRow} />
        <MenuButtonItem label={copy.findUs} note={copy.findUsNote} />
        {hasNewRow && <MenuButtonItem label={copy.giftCards} />}
      </MenuButton>
    </View>
  )
}

function showGrowingMenu() {
  return <GrowingMenu />
}

function RightToLeftMenu() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <ShortMenu />
    </DirectionProvider>
  )
}

function showShortMenu() {
  return <ShortMenu />
}

function showLongMenu() {
  return <LongMenu />
}

function showRightToLeftMenu() {
  return <RightToLeftMenu />
}

async function openMenu({ canvas, userEvent }: PlayStep) {
  const pageButton = canvas.getByRole('button', { name: copy.menu })

  await expect(pageButton).toHaveAttribute('aria-expanded', 'false')

  await userEvent.click(pageButton)

  const menu = await screen.findByRole('dialog', { name: copy.menu })

  await waitFor(async function showsLastRow() {
    const lastRow = screen.getByRole('button', { name: findUsWords })
    const { opacity } = readLight(lastRow)

    await expect(opacity).toBe('1')
  })

  return { menu, pageButton }
}

async function expectClosed(pageButton: HTMLElement) {
  await waitFor(async function isGone() {
    await expect(screen.queryByRole('dialog')).toBeNull()
    await expect(pageButton).toHaveFocus()
  })

  await expect(pageButton).toHaveAttribute('aria-expanded', 'false')
}

// The row stands in the view that lights it up.
function readLight(row: HTMLElement) {
  const light = row.parentElement?.parentElement ?? row

  return getComputedStyle(light)
}

// The one path in the button is the closed thread. It is away while the menu is.
function readThreadInButton(pageButton: HTMLElement) {
  return pageButton.querySelector('path')
}

export const Default: Story = {}

export const SpeaksAndHoldsTheFocus: Story = {
  render: showShortMenu,
  play: async function checkFocus(step) {
    const { menu, pageButton } = await openMenu(step)
    const buttonInMenu = within(menu).getByRole('button', { name: copy.menu })

    await expect(menu).toHaveAttribute('aria-modal', 'true')
    await expect(buttonInMenu).toHaveAttribute('aria-expanded', 'true')
    await expect(buttonInMenu).toHaveFocus()

    for (const rowName of [copy.treatments, copy.book, findUsWords]) {
      await step.userEvent.tab()
      await expect(screen.getByRole('button', { name: rowName })).toHaveFocus()
    }

    await step.userEvent.tab()
    await step.userEvent.tab()
    await expect(menu.contains(document.activeElement)).toBe(true)

    await step.userEvent.keyboard('{Escape}')
    await expectClosed(pageButton)
  },
}

export const ClosesByAPressBeside: Story = {
  render: showShortMenu,
  play: async function pressBeside(step) {
    const { menu, pageButton } = await openMenu(step)
    const { bottom } = menu.getBoundingClientRect()
    const beside = document.elementFromPoint(20, bottom - 20)

    if (beside == null) {
      throw new Error('Nothing stands beside the menu')
    }

    await step.userEvent.click(beside)
    await expectClosed(pageButton)
  },
}

export const ARowRunsAndCloses: Story = {
  render: showShortMenu,
  play: async function chooseRow(step) {
    chooseBook.mockClear()

    const { pageButton } = await openMenu(step)

    await step.userEvent.click(screen.getByRole('button', { name: copy.book }))
    await expect(chooseBook).toHaveBeenCalledTimes(1)
    await expectClosed(pageButton)
  },
}

export const TurnsAroundHalfWay: Story = {
  render: showShortMenu,
  play: async function turnAround({ canvas, userEvent }) {
    const pageButton = canvas.getByRole('button', { name: copy.menu })

    await userEvent.click(pageButton)

    const menu = await screen.findByRole('dialog', { name: copy.menu })
    const buttonInMenu = await within(menu).findByRole('button', {
      name: copy.menu,
    })

    await waitMilliseconds(HALF_WAY)
    await userEvent.click(buttonInMenu)

    const heightAtTurn = readOpenedHeight(menu)

    await waitMilliseconds(ANOTHER_LOOK)
    await expect(readOpenedHeight(menu)).toBeLessThan(heightAtTurn)
    await expectClosed(pageButton)
    await expect(readThreadInButton(pageButton)).toBeVisible()
  },
}

export const ALongMenuScrolls: Story = {
  render: showLongMenu,
  play: async function scrollMenu({ canvas, userEvent }) {
    await userEvent.click(canvas.getByRole('button', { name: copy.menu }))

    const lastRow = await screen.findByRole('button', { name: copy.signIn })

    await waitFor(async function isOpen() {
      await expect(readLight(lastRow).opacity).toBe('1')
    })

    const list = findScrollingList(lastRow)

    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
    await expect(list.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight - 12,
    )

    lastRow.scrollIntoView()

    await waitFor(async function isInWindow() {
      const { bottom } = lastRow.getBoundingClientRect()

      await expect(bottom).toBeLessThanOrEqual(window.innerHeight - 12)
    })

    await userEvent.keyboard('{Escape}')
    await waitFor(async function isGone() {
      await expect(screen.queryByRole('dialog')).toBeNull()
    })
  },
}

export const ANewRowKeepsItOpen: Story = {
  render: showGrowingMenu,
  play: async function addRow(step) {
    const { menu } = await openMenu(step)
    const heightBefore = readOpenedHeight(menu)

    await step.userEvent.click(screen.getByRole('button', { name: copy.team }))

    const newRow = await screen.findByRole('button', { name: copy.giftCards })

    await waitFor(async function showsNewRow() {
      await expect(readLight(newRow).opacity).toBe('1')
    })
    await expect(readOpenedHeight(menu)).toBeGreaterThan(heightBefore)
  },
}

export const RightToLeft: Story = {
  render: showRightToLeftMenu,
  play: async function checkMirror(step) {
    const { menu, pageButton } = await openMenu(step)
    const row = screen.getByRole('button', { name: copy.treatments })
    const words = screen.getByText(copy.treatments)
    const buttonPlace = pageButton.getBoundingClientRect()

    await expect(buttonPlace.left).toBeLessThan(window.innerWidth / 2)
    await expect(menu).toBeVisible()
    await expect(
      Math.abs(
        row.getBoundingClientRect().right - words.getBoundingClientRect().right,
      ),
    ).toBeLessThan(2)

    await step.userEvent.keyboard('{Escape}')
    await expectClosed(pageButton)
  },
}

// The first path in the window is what the loop goes around.
function readOpenedHeight(menu: HTMLElement) {
  const inside = menu.querySelector('path')

  return inside?.getBoundingClientRect().height ?? 0
}

function findScrollingList(row: HTMLElement): HTMLElement {
  const parent = row.parentElement

  if (parent == null) {
    throw new Error('The rows stand in no list that scrolls')
  }

  if (getComputedStyle(parent).overflowY == 'auto') {
    return parent
  }

  return findScrollingList(parent)
}

const findUsWords = `${copy.findUs} ${copy.findUsNote}`

const looks = StyleSheet.create({
  page: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height: 60,
    paddingHorizontal: 8,
  },
})
