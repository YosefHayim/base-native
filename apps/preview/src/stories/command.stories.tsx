import type { Meta, StoryObj } from '@storybook/react-native'
import { Command, CommandInput } from 'base-native/command'
import { StyleSheet, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/command.json'
import {
  ActionsCommand,
  ActionsStackedCommand,
  CommandGroups,
  CommandPalette,
  EmptyCommand,
  IntegrationsMenuCommand,
  IntegrationsMenuStackedCommand,
  UsersCommand,
  UsersMenuCommand,
  UsersMenuStackedCommand,
  UsersStackedCommand,
} from '@/pages/command-preview'

const meta = {
  title: 'Command',
  component: CommandPalette,
} satisfies Meta<typeof CommandPalette>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function namesCalendar(accessibleName: string) {
  return accessibleName.includes(copy.calendar)
}

function namesRename(accessibleName: string) {
  return accessibleName.includes(copy.groupsRename)
}

async function filterThenRunCalendar({ canvas, userEvent }: PlayStep) {
  const openPalette = canvas.getByRole('button', { name: copy.openLabel })

  await userEvent.click(openPalette)

  await waitFor(async function showTheTitle() {
    await expect(screen.getByText(copy.dialogTitle)).toBeVisible()
  })

  const field = screen.getByRole('textbox')
  const missedWord = 'zzz'

  await userEvent.type(field, missedWord)

  await expect(screen.getByText(copy.emptyLabel)).toBeVisible()

  await userEvent.clear(field)

  const calendar = screen.getByRole('button', { name: namesCalendar })

  await userEvent.click(calendar)

  await expect(canvas.getByText(copy.calendar)).toBeVisible()
}

async function openGroupsAndPickRename({ canvas, userEvent }: PlayStep) {
  const openMenu = canvas.getByRole('button', { name: copy.groupsOpenLabel })

  await userEvent.click(openMenu)

  await waitFor(async function showTheSecondHeading() {
    await expect(screen.getByText(copy.groupsSecondHeading)).toBeVisible()
  })

  const rename = screen.getByRole('button', { name: namesRename })

  await userEvent.click(rename)

  await expect(canvas.getByText(copy.groupsRenameChosen)).toBeVisible()
}

export const Palette: Story = {
  play: filterThenRunCalendar,
}

export const Groups: Story = {
  render: CommandGroups,
  play: openGroupsAndPickRename,
}

export const Users: Story = {
  render: UsersCommand,
}

export const UsersStacked: Story = {
  render: UsersStackedCommand,
}

export const Actions: Story = {
  render: ActionsCommand,
}

export const ActionsStacked: Story = {
  render: ActionsStackedCommand,
}

export const EmptyState: Story = {
  render: EmptyCommand,
}

export const UsersMenu: Story = {
  render: UsersMenuCommand,
}

export const UsersMenuStacked: Story = {
  render: UsersMenuStackedCommand,
}

export const IntegrationsMenu: Story = {
  render: IntegrationsMenuCommand,
}

export const IntegrationsMenuStacked: Story = {
  render: IntegrationsMenuStackedCommand,
}

function CommandInARow() {
  return (
    <View style={looks.row} testID="row">
      <Command entrance="none" style={looks.sharing}>
        <CommandInput />
      </Command>
      <View style={looks.neighbour} />
    </View>
  )
}

async function takeTheRoomTheStyleAsksFor({ canvas }: PlayStep) {
  const row = canvas.getByTestId('row')
  const root = row.firstElementChild

  if (root == null) {
    throw new Error('The command was not drawn')
  }

  const rootTop = root.getBoundingClientRect().top
  const field = canvas.getByRole('textbox')
  const fieldTop = field.getBoundingClientRect().top

  await expect(root.getBoundingClientRect().width).toBe(500)
  await expect(rootTop - row.getBoundingClientRect().top).toBe(10)
  await expect(fieldTop - rootTop).toBeLessThan(20)
}

export const StyleShapesTheRoot: Story = {
  render: CommandInARow,
  play: takeTheRoomTheStyleAsksFor,
}

const looks = StyleSheet.create({
  row: {
    width: 600,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  sharing: {
    flex: 1,
    marginTop: 10,
  },
  neighbour: {
    width: 100,
  },
})
