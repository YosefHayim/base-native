import type { Meta, StoryObj } from '@storybook/react-native'
import { type ReactNode, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fn, screen, waitFor } from 'storybook/test'
import {
  Combobox,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from 'touchmade/combobox'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from 'touchmade/context-menu'
import { Dialog } from 'touchmade/dialog'
import { DirectionProvider } from 'touchmade/direction'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from 'touchmade/dropdown-menu'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'touchmade/hover-card'
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from 'touchmade/menubar'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from 'touchmade/navigation-menu'
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from 'touchmade/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'touchmade/select'
import { Tooltip, TooltipContent, TooltipTrigger } from 'touchmade/tooltip'

import { DatePickerShowcase } from '@/components/dates-and-times/date-picker/showcase'
import { TimePickerShowcase } from '@/components/dates-and-times/time-picker/showcase'

const WORDS = {
  before: 'Before',
  city: 'City',
  berlin: 'Berlin',
  boston: 'Boston',
  lisbon: 'Lisbon',
  oslo: 'Oslo',
  more: 'More',
  rename: 'Rename',
  duplicate: 'Duplicate',
  share: 'Share',
  byMail: 'By mail',
  byLink: 'By link',
  remove: 'Remove',
  file: 'File',
  edit: 'Edit',
  view: 'View',
  open: 'Open',
  undo: 'Undo',
  zoomIn: 'Zoom in',
  rent: 'Rent',
  help: 'Help',
  hint: 'Paid on the first of the month',
  title: 'Add a stop',
  detail: 'Where else do you go?',
  close: 'Close',
} as const

const styles = StyleSheet.create({
  room: {
    alignItems: 'flex-start',
    gap: 16,
    width: 320,
    padding: 24,
  },
  field: {
    width: 200,
  },
})

interface StoryRoomProps {
  children: ReactNode
}

function StoryRoom({ children }: StoryRoomProps) {
  return <View style={styles.room}>{children}</View>
}

const meta = {
  title: 'Open panels',
  component: StoryRoom,
  args: { children: null },
} satisfies Meta<typeof StoryRoom>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const pickMenuItem = fn()

// The picture of the story before can still shrink, and the pretended Tab
// would stop in it.
async function goToFirstControl({ userEvent }: PlayStep) {
  await waitFor(function expectNoPicture() {
    expect(document.querySelector('[inert]')).toBeNull()
  })

  pickMenuItem.mockClear()
  await userEvent.tab()
}

async function expectClosed(role: 'menu' | 'listbox' | 'tooltip') {
  await waitFor(function expectNothingOpen() {
    expect(screen.queryByRole(role)).toBeNull()
  })
}

function CitySelect() {
  return (
    <View style={styles.field}>
      <Select>
        <SelectTrigger label={WORDS.city}>
          <SelectValue placeholder={WORDS.city} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="berlin">{WORDS.berlin}</SelectItem>
          <SelectItem value="boston">{WORDS.boston}</SelectItem>
          <SelectItem disabled value="lisbon">
            {WORDS.lisbon}
          </SelectItem>
          <SelectItem value="oslo">{WORDS.oslo}</SelectItem>
        </SelectContent>
      </Select>
    </View>
  )
}

async function chooseCityWithKeys(step: PlayStep) {
  const { canvas, userEvent } = step

  await goToFirstControl(step)

  const field = canvas.getByRole('combobox')

  await expect(field).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')

  const berlin = screen.getByRole('option', { name: WORDS.berlin })
  const boston = screen.getByRole('option', { name: WORDS.boston })
  const oslo = screen.getByRole('option', { name: WORDS.oslo })

  await expect(screen.getByRole('listbox')).toBeInTheDocument()
  await expect(berlin).toHaveFocus()

  // The disabled one is stepped over, and a list stops at its ends.
  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  await expect(oslo).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  await expect(oslo).toHaveFocus()
  await userEvent.keyboard('{Home}')
  await expect(berlin).toHaveFocus()
  await userEvent.keyboard('{End}')
  await expect(oslo).toHaveFocus()
  await userEvent.keyboard('bo')
  await expect(boston).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expectClosed('listbox')
  await expect(field).toHaveFocus()
  await expect(field).toHaveAccessibleName(`${WORDS.city}, ${WORDS.boston}`)

  // Opened again, it starts at the chosen one.
  await userEvent.keyboard(' ')
  await expect(screen.getByRole('option', { name: WORDS.boston })).toHaveFocus()
  await expect(
    screen.getByRole('option', { name: WORDS.boston }),
  ).toHaveAttribute('aria-selected', 'true')
  await userEvent.keyboard('{Escape}')
  await expectClosed('listbox')
  await expect(field).toHaveFocus()
}

export const SelectByKeyboard: Story = {
  render: function showSelect() {
    return (
      <StoryRoom>
        <CitySelect />
      </StoryRoom>
    )
  },
  play: chooseCityWithKeys,
}

const HOURS = Array.from(Array(48).keys()).map(function nameHour(hour) {
  return `Hour ${hour + 1}`
})

const CHOSEN_HOUR = 'Hour 30'

function HourSelect() {
  return (
    <StoryRoom>
      <View style={styles.field}>
        <Select defaultValue={CHOSEN_HOUR}>
          <SelectTrigger label={WORDS.open}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {HOURS.map(function showHour(hour) {
              return (
                <SelectItem key={hour} value={hour}>
                  {hour}
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
      </View>
    </StoryRoom>
  )
}

async function startAtChosenHour({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('combobox'))

  // The list alone is there, without a dialog around it.
  await expect(screen.queryByRole('dialog')).toBeNull()

  await waitFor(function expectChosenHourInSight() {
    const list = screen.getByRole('listbox').getBoundingClientRect()
    const chosen = screen
      .getByRole('option', { name: CHOSEN_HOUR })
      .getBoundingClientRect()

    expect(list.bottom).toBeLessThanOrEqual(window.innerHeight)
    expect(chosen.top).toBeGreaterThanOrEqual(list.top)
    expect(chosen.bottom).toBeLessThanOrEqual(list.bottom)
  })
}

export const LongSelectStartsAtTheChosenRow: Story = {
  render: HourSelect,
  play: startAtChosenHour,
}

function DialogWithSelect() {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <Dialog
      closeLabel={WORDS.close}
      description={WORDS.detail}
      onOpenChange={setIsOpen}
      open={isOpen}
      title={WORDS.title}
    >
      <CitySelect />
    </Dialog>
  )
}

async function escapeOnlyTheList({ userEvent }: PlayStep) {
  const field = await screen.findByRole('combobox')

  await userEvent.click(field)
  await expect(screen.getByRole('listbox')).toBeInTheDocument()

  await userEvent.keyboard('{Escape}')
  await expectClosed('listbox')
  await expect(field).toHaveFocus()
  await expect(screen.getByText(WORDS.title)).toBeVisible()
}

export const SelectInADialog: Story = {
  render: DialogWithSelect,
  play: escapeOnlyTheList,
}

function CityCombobox() {
  return (
    <View style={styles.field}>
      <Combobox>
        <ComboboxInput label={WORDS.city} />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="berlin">{WORDS.berlin}</ComboboxItem>
            <ComboboxItem value="boston">{WORDS.boston}</ComboboxItem>
            <ComboboxItem value="oslo">{WORDS.oslo}</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </View>
  )
}

function DialogWithCombobox() {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <Dialog
      closeLabel={WORDS.close}
      description={WORDS.detail}
      onOpenChange={setIsOpen}
      open={isOpen}
      title={WORDS.title}
    >
      <CityCombobox />
    </Dialog>
  )
}

// This list has no window of its own, so the dialog would hear Escape as well.
async function escapeOnlyTheSuggestions({ userEvent }: PlayStep) {
  const field = await screen.findByRole('combobox')

  await userEvent.click(field)
  await expect(screen.getByRole('listbox')).toBeInTheDocument()

  await userEvent.keyboard('{Escape}')
  await expectClosed('listbox')
  await expect(screen.getByText(WORDS.title)).toBeVisible()
}

export const ComboboxInADialog: Story = {
  render: DialogWithCombobox,
  play: escapeOnlyTheSuggestions,
}

function readMarkedWords(field: HTMLElement) {
  const markedId = field.getAttribute('aria-activedescendant') ?? ''

  return document.getElementById(markedId)?.textContent
}

async function findCityWithKeys(step: PlayStep) {
  const { canvas, userEvent } = step

  await goToFirstControl(step)

  const field = canvas.getByRole('combobox')

  await userEvent.keyboard('b')
  await expect(field).toHaveAttribute('aria-expanded', 'true')
  await expect(screen.getAllByRole('option')).toHaveLength(2)

  // The focus stays in the field, and the keys mark a row.
  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  await expect(field).toHaveFocus()
  await expect(readMarkedWords(field)).toBe(WORDS.boston)

  await userEvent.keyboard('{Enter}')
  await expectClosed('listbox')
  await expect(field).toHaveValue(WORDS.boston)

  await userEvent.keyboard('{ArrowDown}')
  await expect(screen.getByRole('listbox')).toBeInTheDocument()
  await userEvent.keyboard('{Escape}')
  await expectClosed('listbox')
  await expect(field).toHaveFocus()
}

export const ComboboxByKeyboard: Story = {
  render: function showCombobox() {
    return (
      <StoryRoom>
        <CityCombobox />
      </StoryRoom>
    )
  },
  play: findCityWithKeys,
}

async function filterTheMarkedRowAway(step: PlayStep) {
  const { canvas, userEvent } = step

  await goToFirstControl(step)

  const field = canvas.getByRole('combobox')

  await userEvent.keyboard('{ArrowDown}')
  await expect(readMarkedWords(field)).toBe(WORDS.berlin)

  await userEvent.keyboard('o')
  await waitFor(function expectFirstRowLeft() {
    expect(readMarkedWords(field)).toBe(WORDS.boston)
  })

  await userEvent.keyboard('x')
  await waitFor(function expectNoMark() {
    expect(field).not.toHaveAttribute('aria-activedescendant')
  })
}

export const MarkMovesWhenItsRowIsFilteredAway: Story = {
  render: function showCombobox() {
    return (
      <StoryRoom>
        <CityCombobox />
      </StoryRoom>
    )
  },
  play: filterTheMarkedRowAway,
}

function readChipsLine() {
  const { parentElement: chips } = screen.getByRole('combobox')

  return chips != null && getComputedStyle(chips).borderColor
}

async function reopenChipsWithArrow(step: PlayStep) {
  const { userEvent } = step
  const quietLine = readChipsLine()

  await goToFirstControl(step)
  await expect(screen.getByRole('listbox')).toBeInTheDocument()

  await userEvent.keyboard('{Escape}')
  await expectClosed('listbox')

  await userEvent.keyboard('{ArrowDown}')
  await expect(screen.getByRole('listbox')).toBeInTheDocument()

  // No row is marked yet, so the field shows where the person types.
  await waitFor(function marksTheField() {
    expect(readChipsLine()).not.toBe(quietLine)
  })
}

export const ChipsFieldOpensWithArrow: Story = {
  render: function showChips() {
    return (
      <StoryRoom>
        <Combobox>
          <ComboboxChips>
            <ComboboxChipsInput label={WORDS.city} />
          </ComboboxChips>
          <ComboboxContent>
            <ComboboxItem value="oslo">{WORDS.oslo}</ComboboxItem>
          </ComboboxContent>
        </Combobox>
      </StoryRoom>
    )
  },
  play: reopenChipsWithArrow,
}

const tellCityAtClosing = fn()

function MenuWithLatestCity() {
  const [city, setCity] = useState<string>(WORDS.berlin)

  return (
    <StoryRoom>
      <DropdownMenu
        onOpenChange={function tellCity(isOpen) {
          if (isOpen == false) {
            tellCityAtClosing(city)
          }
        }}
      >
        <DropdownMenuTrigger>{WORDS.more}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>{WORDS.rename}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Pressable
        accessibilityLabel={WORDS.oslo}
        accessibilityRole="button"
        onPress={function moveToOslo() {
          setCity(WORDS.oslo)
        }}
      >
        <Text>{city}</Text>
      </Pressable>
    </StoryRoom>
  )
}

async function closeAfterTheAppChanged(step: PlayStep, key: string) {
  const { canvas, userEvent } = step

  tellCityAtClosing.mockClear()
  await goToFirstControl(step)
  await userEvent.keyboard('{Enter}')
  await expect(screen.getByRole('menu')).toBeInTheDocument()

  canvas.getByText(WORDS.berlin).click()
  await expect(await canvas.findByText(WORDS.oslo)).toBeInTheDocument()

  await userEvent.keyboard(`{${key}}`)
  await expectClosed('menu')
  await expect(tellCityAtClosing).toHaveBeenCalledWith(WORDS.oslo)
}

export const EscapeTellsTheLatestCallback: Story = {
  render: MenuWithLatestCity,
  play: function closeWithEscape(step) {
    return closeAfterTheAppChanged(step, 'Escape')
  },
}

export const TabTellsTheLatestCallback: Story = {
  render: MenuWithLatestCity,
  play: function closeWithTab(step) {
    return closeAfterTheAppChanged(step, 'Tab')
  },
}

function NavigationWithPopover() {
  return (
    <StoryRoom>
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem value="file">
            <NavigationMenuTrigger>{WORDS.file}</NavigationMenuTrigger>
            <NavigationMenuContent>
              <Popover>
                <PopoverTrigger>
                  <Text>{WORDS.more}</Text>
                </PopoverTrigger>
                <PopoverContent>
                  <PopoverTitle>{WORDS.title}</PopoverTitle>
                  <CityCombobox />
                </PopoverContent>
              </Popover>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </StoryRoom>
  )
}

// Three are open, and each Escape closes only the one on top.
async function escapeOneByOne(step: PlayStep) {
  const { canvas, userEvent } = step

  await goToFirstControl(step)

  const file = canvas.getByRole('button', { name: WORDS.file })

  await userEvent.keyboard('{Enter}{ArrowDown}{Enter}')

  const title = await screen.findByText(WORDS.title)

  await userEvent.click(title)
  await expect(file).toHaveAttribute('aria-expanded', 'true')

  await userEvent.click(screen.getByRole('combobox'))
  await expect(screen.getByRole('listbox')).toBeInTheDocument()

  await userEvent.keyboard('{Escape}')
  await expectClosed('listbox')
  await expect(title).toBeVisible()

  await userEvent.keyboard('{Escape}')
  await waitFor(function expectNoPopover() {
    expect(screen.queryByText(WORDS.title)).toBeNull()
  })
  await expect(file).toHaveAttribute('aria-expanded', 'true')

  await userEvent.keyboard('{Escape}')
  await expect(file).toHaveAttribute('aria-expanded', 'false')
}

export const EscapeClosesOnlyTheTopPanel: Story = {
  render: NavigationWithPopover,
  play: escapeOneByOne,
}

function FileMenu() {
  return (
    <StoryRoom>
      <DropdownMenu>
        <DropdownMenuTrigger>{WORDS.more}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onPress={pickMenuItem}>
            {WORDS.rename}
          </DropdownMenuItem>
          <DropdownMenuItem disabled>{WORDS.duplicate}</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>{WORDS.share}</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>{WORDS.byMail}</DropdownMenuItem>
              <DropdownMenuItem onPress={pickMenuItem}>
                {WORDS.byLink}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem>{WORDS.remove}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </StoryRoom>
  )
}

function findMenuItem(words: string) {
  return screen.getByRole('menuitem', { name: words })
}

async function walkMenuWithKeys(step: PlayStep, onward: string, back: string) {
  const { canvas, userEvent } = step

  await goToFirstControl(step)

  const button = canvas.getByRole('button', { name: WORDS.more })

  await userEvent.keyboard('{Enter}')
  await expect(findMenuItem(WORDS.rename)).toHaveFocus()

  // The disabled one is stepped over, and a menu runs round.
  await userEvent.keyboard('{ArrowDown}')
  await expect(findMenuItem(WORDS.share)).toHaveFocus()
  await userEvent.keyboard('{End}')
  await expect(findMenuItem(WORDS.remove)).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  await expect(findMenuItem(WORDS.rename)).toHaveFocus()

  await userEvent.keyboard('s')
  await userEvent.keyboard(`{${onward}}`)
  await waitFor(function expectFirstSubItem() {
    expect(findMenuItem(WORDS.byMail)).toHaveFocus()
  })
  await userEvent.keyboard(`{${back}}`)
  await expect(findMenuItem(WORDS.share)).toHaveFocus()
  await expect(screen.queryByText(WORDS.byMail)).toBeNull()

  await userEvent.keyboard('{Escape}')
  await expectClosed('menu')
  await expect(button).toHaveFocus()

  await userEvent.keyboard('{ArrowDown}{Enter}')
  await expect(pickMenuItem).toHaveBeenCalledTimes(1)
  await expectClosed('menu')
  await expect(button).toHaveFocus()
}

export const DropdownMenuByKeyboard: Story = {
  render: FileMenu,
  play: function walkRight(step) {
    return walkMenuWithKeys(step, 'ArrowRight', 'ArrowLeft')
  },
}

export const DropdownMenuFromRightToLeft: Story = {
  render: function showMirrored() {
    return (
      <DirectionProvider direction="rtl" entrance="none">
        <FileMenu />
      </DirectionProvider>
    )
  },
  play: function walkLeft(step) {
    return walkMenuWithKeys(step, 'ArrowLeft', 'ArrowRight')
  },
}

async function openContextMenuWithKeys(step: PlayStep) {
  const { canvas, userEvent } = step

  await goToFirstControl(step)

  const file = canvas.getByRole('button', { name: WORDS.file })

  await expect(file).toHaveFocus()
  await userEvent.keyboard('{ContextMenu}')
  await expect(findMenuItem(WORDS.rename)).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  await expect(findMenuItem(WORDS.remove)).toHaveFocus()
  await userEvent.keyboard('{Escape}')
  await expectClosed('menu')
  await expect(file).toHaveFocus()

  await userEvent.pointer({ keys: '[MouseRight]', target: file })
  await expect(screen.getByRole('menu')).toBeInTheDocument()
  await userEvent.keyboard('{ArrowDown}')
  await expect(findMenuItem(WORDS.rename)).toHaveFocus()
  await userEvent.keyboard('{Escape}')
  await expectClosed('menu')
}

export const ContextMenuByKeyboard: Story = {
  render: function showContextMenu() {
    return (
      <StoryRoom>
        <ContextMenu>
          <ContextMenuTrigger label={WORDS.file}>
            <Text>{WORDS.file}</Text>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>{WORDS.rename}</ContextMenuItem>
            <ContextMenuItem>{WORDS.remove}</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </StoryRoom>
    )
  },
  play: openContextMenuWithKeys,
}

function DocumentMenubar() {
  return (
    <StoryRoom>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>{WORDS.file}</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>{WORDS.open}</MenubarItem>
            <MenubarItem>{WORDS.rename}</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>{WORDS.edit}</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>{WORDS.undo}</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>{WORDS.view}</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>{WORDS.zoomIn}</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </StoryRoom>
  )
}

async function walkMenubarWithKeys(
  step: PlayStep,
  onward: string,
  back: string,
) {
  const { userEvent } = step

  await goToFirstControl(step)
  await expect(findMenuItem(WORDS.file)).toHaveFocus()

  await userEvent.keyboard(`{${back}}`)
  await expect(findMenuItem(WORDS.view)).toHaveFocus()
  await userEvent.keyboard('{Home}')
  await expect(findMenuItem(WORDS.file)).toHaveFocus()

  await userEvent.keyboard('{ArrowDown}')
  await expect(findMenuItem(WORDS.open)).toHaveFocus()

  // The next menu opens straight away.
  await userEvent.keyboard(`{${onward}}`)
  await waitFor(function expectNextMenu() {
    expect(findMenuItem(WORDS.undo)).toHaveFocus()
  })
  await expect(screen.queryByText(WORDS.open)).toBeNull()

  await userEvent.keyboard('{Escape}')
  await expectClosed('menu')
  await expect(findMenuItem(WORDS.edit)).toHaveFocus()
}

export const MenubarByKeyboard: Story = {
  render: DocumentMenubar,
  play: function walkRight(step) {
    return walkMenubarWithKeys(step, 'ArrowRight', 'ArrowLeft')
  },
}

export const MenubarFromRightToLeft: Story = {
  render: function showMirrored() {
    return (
      <DirectionProvider direction="rtl" entrance="none">
        <DocumentMenubar />
      </DirectionProvider>
    )
  },
  play: function walkLeft(step) {
    return walkMenubarWithKeys(step, 'ArrowLeft', 'ArrowRight')
  },
}

async function walkNavigationWithKeys(step: PlayStep) {
  const { canvas, userEvent } = step

  await goToFirstControl(step)

  const file = canvas.getByRole('button', { name: WORDS.file })
  const help = canvas.getByRole('button', { name: WORDS.help })

  await userEvent.keyboard('{ArrowRight}')
  await expect(help).toHaveFocus()
  await userEvent.keyboard('{ArrowLeft}{Enter}')
  await expect(file).toHaveAttribute('aria-expanded', 'true')

  await userEvent.keyboard('{ArrowDown}')
  await expect(screen.getByRole('link', { name: WORDS.open })).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  await expect(screen.getByRole('link', { name: WORDS.share })).toHaveFocus()

  await userEvent.keyboard('{Escape}')
  await expect(file).toHaveAttribute('aria-expanded', 'false')
  await expect(file).toHaveFocus()
}

export const NavigationMenuByKeyboard: Story = {
  render: function showNavigation() {
    return (
      <StoryRoom>
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem value="file">
              <NavigationMenuTrigger>{WORDS.file}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink>{WORDS.open}</NavigationMenuLink>
                <NavigationMenuLink>{WORDS.share}</NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem value="help">
              <NavigationMenuTrigger>{WORDS.help}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink>{WORDS.byMail}</NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </StoryRoom>
    )
  },
  play: walkNavigationWithKeys,
}

async function openPopoverWithKeys(step: PlayStep) {
  const { canvas, userEvent } = step

  await goToFirstControl(step)

  const button = canvas.getByRole('button', { name: WORDS.more })

  await userEvent.keyboard('{Enter}')
  await expect(screen.getByRole('button', { name: WORDS.share })).toHaveFocus()
  await userEvent.keyboard('{Escape}')
  await waitFor(function expectNoTitle() {
    expect(screen.queryByText(WORDS.title)).toBeNull()
  })
  await expect(button).toHaveFocus()
}

export const PopoverByKeyboard: Story = {
  render: function showPopover() {
    return (
      <StoryRoom>
        <Popover>
          <PopoverTrigger>
            <Text>{WORDS.more}</Text>
          </PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>{WORDS.title}</PopoverTitle>
            <Popover>
              <PopoverTrigger>
                <Text>{WORDS.share}</Text>
              </PopoverTrigger>
              <PopoverContent>
                <PopoverTitle>{WORDS.byLink}</PopoverTitle>
              </PopoverContent>
            </Popover>
          </PopoverContent>
        </Popover>
      </StoryRoom>
    )
  },
  play: openPopoverWithKeys,
}

async function readHintWithKeys(step: PlayStep) {
  const { canvas, userEvent } = step

  await goToFirstControl(step)

  const term = canvas.getByRole('button', { name: WORDS.rent })

  await expect(term).toHaveFocus()
  await waitFor(function expectHint() {
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
  })
  await expect(term).toHaveAccessibleDescription(WORDS.hint)
  await userEvent.keyboard('{Escape}')
  await expectClosed('tooltip')
  await expect(term).toHaveFocus()
}

export const TooltipByKeyboard: Story = {
  render: function showTooltip() {
    return (
      <StoryRoom>
        <Tooltip>
          <TooltipTrigger label={WORDS.rent}>
            <Text>{WORDS.rent}</Text>
          </TooltipTrigger>
          <TooltipContent>{WORDS.hint}</TooltipContent>
        </Tooltip>
      </StoryRoom>
    )
  },
  play: readHintWithKeys,
}

async function readCardWithKeys(step: PlayStep) {
  const { userEvent } = step

  await goToFirstControl(step)
  await waitFor(function expectCard() {
    expect(screen.getByText(WORDS.detail)).toBeVisible()
  })
  await userEvent.keyboard('{Escape}')
  await waitFor(function expectNoCard() {
    expect(screen.queryByText(WORDS.detail)).toBeNull()
  })
}

export const HoverCardByKeyboard: Story = {
  render: function showHoverCard() {
    return (
      <StoryRoom>
        <HoverCard openDelay={0}>
          <HoverCardTrigger>
            <Text>{WORDS.oslo}</Text>
          </HoverCardTrigger>
          <HoverCardContent>
            <Text>{WORDS.detail}</Text>
          </HoverCardContent>
        </HoverCard>
      </StoryRoom>
    )
  },
  play: readCardWithKeys,
}

async function chooseDayWithKeys(step: PlayStep) {
  const { userEvent } = step

  await goToFirstControl(step)

  const field = document.activeElement

  await userEvent.keyboard('{Enter}')

  await waitFor(function expectDayInFocus() {
    expect(document.activeElement).toHaveAttribute('aria-pressed')
  })

  const firstDay = document.activeElement

  await userEvent.keyboard('{ArrowRight}')
  await expect(document.activeElement).not.toBe(firstDay)
  await userEvent.keyboard('{Enter}')
  await waitFor(function expectFieldAgain() {
    expect(field).toHaveFocus()
  })
}

export const DatePickerByKeyboard: Story = {
  render: DatePickerShowcase,
  play: chooseDayWithKeys,
}

async function chooseTimeWithKeys(step: PlayStep) {
  const { userEvent } = step

  await goToFirstControl(step)

  // The time can be typed too, and the clock after it opens the wheels.
  await userEvent.tab()

  const clock = document.activeElement

  await userEvent.keyboard('{Enter}')

  const [hours] = screen.getAllByRole('slider')

  if (hours == null) {
    throw new Error('There are no hours to choose.')
  }

  const firstHour = Number(hours.getAttribute('aria-valuenow'))

  await expect(hours).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  await waitFor(function expectNextHour() {
    expect(Number(hours.getAttribute('aria-valuenow'))).toBe(firstHour + 1)
  })
  await userEvent.keyboard('{Escape}')
  await waitFor(function expectNoWheels() {
    expect(screen.queryByRole('slider')).toBeNull()
  })
  await expect(clock).toHaveFocus()
}

export const TimePickerByKeyboard: Story = {
  render: TimePickerShowcase,
  play: chooseTimeWithKeys,
}
