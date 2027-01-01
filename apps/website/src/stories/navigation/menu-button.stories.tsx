import type { Meta, StoryObj } from '@storybook/react-native'
import { useEffect, useRef, useState } from 'react'
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  View,
} from 'react-native'
import { expect, fn, screen, waitFor, within } from 'storybook/test'
import { Button } from 'touchmade/button'
import { Dialog } from 'touchmade/dialog'
import { DirectionProvider } from 'touchmade/direction'
import { MenuButton, MenuButtonItem } from 'touchmade/menu-button'

import copy from '@/copy/menu-button.json'
import { MenuButtonExamples } from '@/examples/navigation/menu-button-examples'
import { wait } from '@/stories/steps/wait'

const chooseBook = fn()
const openWindowsAtRun: number[] = []
const BOOK_ADDRESS = '/book'
const FIND_US_ADDRESS = '#find-us'
const HALF_WAY = 300
const SMALLEST_OPENING = 60
const CLOSING_TIME = 1200
const ANOTHER_LOOK = 150

const meta = {
  title: 'Menu button',
  component: MenuButtonExamples,
} satisfies Meta<typeof MenuButtonExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface AppControls {
  setIsOpen: (isOpen: boolean) => void
  setIsOnPage: (isOnPage: boolean) => void
  // How often this open menu has asked to be closed.
  closeRequests: number
}

interface MenuOfAppProps {
  answer: (nextOpen: boolean, controls: AppControls) => void
}

function ShortMenu() {
  return (
    <View style={styles.page}>
      <Text>{copy.brand}</Text>

      <MenuButton entrance="none" label={copy.menu}>
        <MenuButtonItem label={copy.treatments} />
        <MenuButtonItem label={copy.book} onPress={chooseBook} />
        <MenuButtonItem label={copy.findUs} note={copy.findUsNote} />
      </MenuButton>
    </View>
  )
}

function showLinkMenu() {
  return (
    <View style={styles.page}>
      <MenuButton entrance="none" label={copy.menu}>
        <MenuButtonItem
          href={BOOK_ADDRESS}
          label={copy.book}
          onPress={chooseBook}
        />
        <MenuButtonItem href={FIND_US_ADDRESS} label={copy.findUs} />
      </MenuButton>
    </View>
  )
}

// The row grows while the thread is still on its way.
function RowThatGrows() {
  const [hasNote, setHasNote] = useState(false)

  useEffect(function growOnTheWay() {
    const growing = setTimeout(function grow() {
      setHasNote(true)
    }, HALF_WAY)

    return function stopGrowing() {
      clearTimeout(growing)
    }
  }, [])

  return (
    <View testID="growing">
      <Text>{copy.team}</Text>
      {hasNote && <View style={styles.lateNote} />}
    </View>
  )
}

function showGrowingRowMenu() {
  return (
    <View style={styles.page}>
      <MenuButton entrance="none" label={copy.menu}>
        <RowThatGrows />
        <MenuButtonItem label={copy.findUs} note={copy.findUsNote} />
      </MenuButton>
    </View>
  )
}

function MenuBesideField() {
  const fieldRef = useRef<TextInputInstance>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  function writeInField() {
    fieldRef.current?.focus()
  }

  function openDialog() {
    setIsDialogOpen(true)
  }

  return (
    <View style={styles.page}>
      <TextInput accessibilityLabel={copy.brand} ref={fieldRef} />

      <MenuButton entrance="none" label={copy.menu}>
        <MenuButtonItem label={copy.book} onPress={writeInField} />
        <MenuButtonItem label={copy.signIn} onPress={openDialog} />
        <MenuButtonItem label={copy.findUs} note={copy.findUsNote} />
      </MenuButton>

      <Dialog
        closeLabel={copy.menu}
        description={copy.brand}
        entrance="none"
        onOpenChange={setIsDialogOpen}
        open={isDialogOpen}
        title={copy.giftCards}
      >
        <Text>{copy.findUs}</Text>
      </Dialog>
    </View>
  )
}

function showMenuBesideField() {
  return <MenuBesideField />
}

// An app that keeps `open` itself, and answers in its own time.
function MenuOfApp({ answer }: MenuOfAppProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isOnPage, setIsOnPage] = useState(true)

  const closeRequests = useRef(0)

  function answerChange(nextOpen: boolean) {
    closeRequests.current += 1

    if (nextOpen) {
      closeRequests.current = 0
    }

    answer(nextOpen, {
      setIsOpen,
      setIsOnPage,
      closeRequests: closeRequests.current,
    })
  }

  function openFromApp() {
    setIsOpen(true)
  }

  return (
    <View style={styles.page}>
      <Button entrance="none" label={copy.team} onPress={openFromApp} />

      {isOnPage && (
        <MenuButton
          entrance="none"
          label={copy.menu}
          onOpenChange={answerChange}
          open={isOpen}
        >
          <MenuButtonItem label={copy.book} onPress={chooseBook} />
          <MenuButtonItem label={copy.findUs} note={copy.findUsNote} />
        </MenuButton>
      )}
    </View>
  )
}

function answerLate(nextOpen: boolean, { setIsOpen }: AppControls) {
  if (nextOpen) {
    setIsOpen(true)
    return
  }

  setTimeout(function closeLate() {
    setIsOpen(false)
  }, HALF_WAY)
}

function answerAtOnce(nextOpen: boolean, { setIsOpen }: AppControls) {
  setIsOpen(nextOpen)
}

function takeMenuAway(nextOpen: boolean, controls: AppControls) {
  controls.setIsOpen(nextOpen)

  if (nextOpen == false) {
    setTimeout(function removeMenu() {
      controls.setIsOnPage(false)
    }, ANOTHER_LOOK)
  }
}

// The app keeps the menu open after a choice, and closes it when asked again.
function ignoreChoice(nextOpen: boolean, controls: AppControls) {
  if (nextOpen || controls.closeRequests > 1) {
    controls.setIsOpen(nextOpen)
  }
}

function leaveWithOpenMenu(nextOpen: boolean, controls: AppControls) {
  if (nextOpen) {
    controls.setIsOpen(true)
    return
  }

  setTimeout(function leavePage() {
    controls.setIsOnPage(false)
  }, HALF_WAY)
}

function replaceMenuAtOnce(nextOpen: boolean, controls: AppControls) {
  controls.setIsOpen(nextOpen)
  controls.setIsOnPage(nextOpen)
}

function showMenuThatStaysOpen() {
  return <MenuOfApp answer={ignoreChoice} />
}

function showMenuOnPageThatIsLeft() {
  return <MenuOfApp answer={leaveWithOpenMenu} />
}

function showMenuThatIsReplaced() {
  return <MenuOfApp answer={replaceMenuAtOnce} />
}

function showMenuOfLateApp() {
  return <MenuOfApp answer={answerLate} />
}

function showMenuOfApp() {
  return <MenuOfApp answer={answerAtOnce} />
}

function showMenuThatAppTakesAway() {
  return <MenuOfApp answer={takeMenuAway} />
}

// The browser draws the menu, and the menu behaves as on this phone.
function actAsPhone(system: 'ios' | 'android') {
  return function startPhone() {
    const browser = Platform.OS

    openWindowsAtRun.length = 0
    chooseBook.mockClear()
    chooseBook.mockImplementation(function rememberWindows() {
      openWindowsAtRun.push(screen.queryAllByRole('dialog').length)
    })
    Platform.OS = system

    return function putBrowserBack() {
      chooseBook.mockReset()
      Platform.OS = browser
    }
  }
}

async function chooseBookRow(step: PlayStep) {
  const opened = await openMenu(step)

  await step.userEvent.click(screen.getByRole('button', { name: copy.book }))
  await expect(chooseBook).not.toHaveBeenCalled()

  return opened
}

async function expectRunAfterWindow() {
  await waitFor(async function hasRun() {
    await expect(chooseBook).toHaveBeenCalled()
  })
  await wait(CLOSING_TIME)
  await expect(openWindowsAtRun).toEqual([0])
}

// The menu is open again, and closing it later must not run the old row.
async function expectForgottenRow({ userEvent }: PlayStep) {
  await wait(CLOSING_TIME)

  const menu = screen.getByRole('dialog', { name: copy.menu })

  await expect(chooseBook).not.toHaveBeenCalled()
  await userEvent.click(within(menu).getByRole('button', { name: copy.menu }))
  await wait(CLOSING_TIME)
  await expect(chooseBook).not.toHaveBeenCalled()
}

function showLongMenuAtBottom() {
  return (
    <View style={styles.bottom}>
      <LongMenu />
    </View>
  )
}

function LongMenu() {
  return (
    <View style={styles.page}>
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
    <View style={styles.page}>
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

    await step.userEvent.click(findBesideMenu(menu))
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

export const ARowWithAnAddressIsALink: Story = {
  render: showLinkMenu,
  play: async function followLinks({ canvas, userEvent }) {
    chooseBook.mockClear()

    const pageButton = canvas.getByRole('button', { name: copy.menu })

    await userEvent.click(pageButton)

    const bookLink = await screen.findByRole('link', { name: copy.book })
    const findUsLink = screen.getByRole('link', { name: copy.findUs })

    await waitFor(async function isOpen() {
      await expect(readLight(findUsLink).opacity).toBe('1')
    })
    await expect(bookLink).toHaveAttribute('href', BOOK_ADDRESS)

    // For a new tab the browser needs the click, and the menu stays.
    await expect(pressLink(bookLink, { metaKey: true })).toBe('browser')
    await expect(chooseBook).not.toHaveBeenCalled()
    await expect(pageButton).toHaveAttribute('aria-expanded', 'true')

    await expect(pressLink(bookLink, {})).toBe('app')
    await expect(chooseBook).toHaveBeenCalledTimes(1)
    await expectClosed(pageButton)

    await userEvent.click(pageButton)

    const sameLink = await screen.findByRole('link', { name: copy.findUs })

    await waitFor(async function isOpenAgain() {
      await expect(readLight(sameLink).opacity).toBe('1')
    })
    await expect(pressLink(sameLink, {})).toBe('browser')
    await expectClosed(pageButton)
  },
}

export const AGrowingRowMovesTheNext: Story = {
  render: showGrowingRowMenu,
  play: async function letRowGrow(step) {
    await openMenu(step)

    const growing = screen.getByTestId('growing')
    const nextRow = screen.getByRole('button', { name: findUsWords })

    await waitFor(async function hasRoom() {
      const { bottom, height } = growing.getBoundingClientRect()

      await expect(height).toBeGreaterThan(LATE_NOTE_HEIGHT)
      await expect(nextRow.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        bottom,
      )
    })
  },
}

export const ARowCanMoveTheFocus: Story = {
  render: showMenuBesideField,
  play: async function writeAfterRow(step) {
    const { pageButton } = await openMenu(step)
    const field = step.canvas.getByLabelText(copy.brand)

    await step.userEvent.click(screen.getByRole('button', { name: copy.book }))
    await expect(field).toHaveFocus()

    await wait(CLOSING_TIME)
    await expect(screen.queryByRole('dialog')).toBeNull()
    await expect(field).toHaveFocus()
    await expect(pageButton).toHaveAttribute('aria-expanded', 'false')
  },
}

export const ARowOpensADialog: Story = {
  render: showMenuBesideField,
  play: async function openFromRow(step) {
    await openMenu(step)
    await step.userEvent.click(
      screen.getByRole('button', { name: copy.signIn }),
    )
    await wait(CLOSING_TIME)

    const dialog = screen.getByRole('dialog')

    await expect(within(dialog).getByText(copy.giftCards)).toBeVisible()
    await expect(dialog.contains(document.activeElement)).toBe(true)
  },
}

export const OnAnIPhoneARowWaitsForTheWindow: Story = {
  render: showShortMenu,
  beforeEach: actAsPhone('ios'),
  play: async function waitForWindow(step) {
    await chooseBookRow(step)
    await expectRunAfterWindow()
  },
}

export const OnAndroidARowWaitsForTheWindow: Story = {
  render: showShortMenu,
  beforeEach: actAsPhone('android'),
  play: async function waitForWindow(step) {
    await chooseBookRow(step)
    await expectRunAfterWindow()
  },
}

export const ARowWaitsForALateApp: Story = {
  render: showMenuOfLateApp,
  beforeEach: actAsPhone('ios'),
  play: async function waitForApp(step) {
    await chooseBookRow(step)
    await expectRunAfterWindow()
  },
}

export const OpeningAgainForgetsTheRow: Story = {
  render: showShortMenu,
  beforeEach: actAsPhone('ios'),
  play: async function openFromPage(step) {
    const { pageButton } = await chooseBookRow(step)

    await wait(ANOTHER_LOOK)
    await step.userEvent.click(pageButton)
    await expectForgottenRow(step)
  },
}

export const AnAppThatOpensAgainForgetsTheRow: Story = {
  render: showMenuOfApp,
  beforeEach: actAsPhone('ios'),
  play: async function openFromApp(step) {
    const appButton = step.canvas.getByRole('button', { name: copy.team })

    await chooseBookRow(step)
    await wait(ANOTHER_LOOK)
    await step.userEvent.click(appButton)
    await expectForgottenRow(step)
  },
}

export const ClosingAMenuThatStayedOpenForgetsTheRow: Story = {
  render: showMenuThatStaysOpen,
  beforeEach: actAsPhone('ios'),
  play: async function closeByHand(step) {
    await chooseBookRow(step)
    await expectForgottenRow(step)

    await chooseBookRow(step)
    await step.userEvent.keyboard('{Escape}')
    await wait(CLOSING_TIME)
    await expect(screen.queryByRole('dialog')).toBeNull()
    await expect(chooseBook).not.toHaveBeenCalled()

    const { menu } = await chooseBookRow(step)

    await step.userEvent.click(findBesideMenu(menu))
    await wait(CLOSING_TIME)
    await expect(screen.queryByRole('dialog')).toBeNull()
    await expect(chooseBook).not.toHaveBeenCalled()
  },
}

export const LeavingWithAnOpenMenuForgetsTheRow: Story = {
  render: showMenuOnPageThatIsLeft,
  beforeEach: actAsPhone('ios'),
  play: async function leavePage(step) {
    await chooseBookRow(step)
    await wait(CLOSING_TIME)
    await expect(screen.queryByRole('dialog')).toBeNull()
    await expect(chooseBook).not.toHaveBeenCalled()
  },
}

export const APressBesideAClosingMenuKeepsTheRow: Story = {
  render: showShortMenu,
  beforeEach: actAsPhone('ios'),
  play: async function pressTwice(step) {
    const { menu } = await openMenu(step)
    const beside = findBesideMenu(menu)

    await step.userEvent.click(screen.getByRole('button', { name: copy.book }))
    await step.userEvent.click(beside)
    await expectRunAfterWindow()
  },
}

export const ARowRunsWhenItsMenuIsReplacedAtOnce: Story = {
  render: showMenuThatIsReplaced,
  beforeEach: actAsPhone('ios'),
  play: async function replaceMenu(step) {
    await openMenu(step)
    await step.userEvent.click(screen.getByRole('button', { name: copy.book }))
    await wait(CLOSING_TIME)
    await expect(chooseBook).toHaveBeenCalledTimes(1)
  },
}

export const ARowRunsWhenItsMenuIsTakenAway: Story = {
  render: showMenuThatAppTakesAway,
  beforeEach: actAsPhone('ios'),
  play: async function loseMenu(step) {
    await chooseBookRow(step)
    await expectRunAfterWindow()
    await expect(
      step.canvas.queryByRole('button', { name: copy.menu }),
    ).toBeNull()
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

    await waitFor(async function isOnItsWay() {
      await expect(readOpenedHeight(menu)).toBeGreaterThan(SMALLEST_OPENING)
    })
    await userEvent.click(buttonInMenu)

    const heightAtTurn = readOpenedHeight(menu)

    await waitFor(async function goesBack() {
      await expect(readOpenedHeight(menu)).toBeLessThan(heightAtTurn)
    })

    // On its way back it opens again from there, and holds the focus again.
    await userEvent.click(pageButton)
    await waitFor(async function isOpenAgain() {
      const lastRow = screen.getByRole('button', { name: findUsWords })

      await expect(readLight(lastRow).opacity).toBe('1')
      await expect(buttonInMenu).toHaveFocus()
    })

    await userEvent.click(buttonInMenu)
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

    await expect(readFades()).toEqual(['0', '1'])

    lastRow.scrollIntoView()

    await waitFor(async function isInWindow() {
      const { bottom } = lastRow.getBoundingClientRect()

      await expect(bottom).toBeLessThanOrEqual(window.innerHeight - 12)
      await expect(readFades()).toEqual(['1', '0'])
    })

    await userEvent.keyboard('{Escape}')
    await waitFor(async function isGone() {
      await expect(screen.queryByRole('dialog')).toBeNull()
    })
  },
}

export const OpensUpwardsAtTheBottom: Story = {
  render: showLongMenuAtBottom,
  play: async function openUpwards({ canvas, userEvent }) {
    const pageButton = canvas.getByRole('button', { name: copy.menu })

    await userEvent.click(pageButton)

    const lastRow = await screen.findByRole('button', { name: copy.signIn })
    const firstRow = screen.getByRole('button', { name: firstCity })

    await waitFor(async function isOpen() {
      await expect(readLight(firstRow).opacity).toBe('1')
    })

    const list = findScrollingList(lastRow)
    const listPlace = list.getBoundingClientRect()
    const buttonTop = pageButton.getBoundingClientRect().top

    await expect(listPlace.top).toBeGreaterThanOrEqual(12)
    await expect(listPlace.bottom).toBeLessThanOrEqual(buttonTop)
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
    await expect(firstRow.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      listPlace.top,
    )

    list.scrollTop = list.scrollHeight

    await waitFor(async function showsLastRow() {
      const { bottom } = lastRow.getBoundingClientRect()

      await expect(bottom).toBeLessThanOrEqual(listPlace.bottom)
      await expect(readLight(lastRow).opacity).toBe('1')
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

function findBesideMenu(menu: HTMLElement): Element {
  const { bottom } = menu.getBoundingClientRect()
  const beside = document.elementFromPoint(20, bottom - 20)

  if (beside == null) {
    throw new Error('Nothing stands beside the menu')
  }

  return beside
}

// The top one and then the bottom one.
function readFades(): string[] {
  const fades = Array.from(document.querySelectorAll('[role=dialog] rect'))

  return fades.map(function readFade(fade) {
    const box = fade.closest('svg')?.parentElement ?? fade

    return getComputedStyle(box).opacity
  })
}

// Says who opens the page of a pressed link, and keeps the browser here.
function pressLink(link: HTMLElement, keys: MouseEventInit): string {
  let opener = 'browser'

  function stayHere(click: Event) {
    if (click.defaultPrevented) {
      opener = 'app'
    }

    click.preventDefault()
  }

  // The row answers where its window begins, and lets no click pass from there.
  const menuWindow = link.closest('body > *')

  menuWindow?.addEventListener('click', stayHere)
  link.dispatchEvent(
    new MouseEvent('click', { bubbles: true, cancelable: true, ...keys }),
  )
  menuWindow?.removeEventListener('click', stayHere)

  return opener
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
const [firstCity = ''] = copy.cities
const LATE_NOTE_HEIGHT = 80

const styles = StyleSheet.create({
  lateNote: {
    height: LATE_NOTE_HEIGHT,
  },
  bottom: {
    justifyContent: 'flex-end',
    width: '100%',
    height: '90vh',
  },
  page: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height: 60,
    paddingHorizontal: 8,
  },
})
