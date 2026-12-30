import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { Command, CommandInput } from 'touchmade/command'

import copy from '@/copy/command.json'
import {
  ChangeReservation,
  CommandExamples,
  FindAnything,
  SayWhatIsWrong,
} from '@/examples/overlays/command-examples'
import { CommandShowcase } from '@/examples/overlays/command-showcase'

const meta = {
  title: 'Command',
  component: CommandExamples,
} satisfies Meta<typeof CommandExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function isRosa(accessibleName: string) {
  return accessibleName.includes('Rosa Lindner')
}

async function findRosaByHerTable({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.findOpen }))

  await waitFor(async function showTheTitle() {
    await expect(screen.getByText(copy.findTitle)).toBeVisible()
  })

  const field = screen.getByRole('textbox')

  await userEvent.type(field, 'garden')
  await expect(screen.getByText(copy.findEmpty)).toBeVisible()

  await userEvent.clear(field)
  await userEvent.type(field, 'table 4')
  await expect(screen.queryByText('Jonas Weiss')).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: isRosa }))

  await waitFor(async function showWhereItWent() {
    await expect(screen.queryByText(copy.findTitle)).toBeNull()
    await expect(canvas.getByText('Rosa Lindner')).toBeVisible()
  })
}

async function moveThenSeat({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.changeMove }))
  await expect(canvas.getByText(copy.changeLaterTime)).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.changeMove }),
  ).toHaveAttribute('aria-disabled', 'true')

  await userEvent.click(canvas.getByRole('button', { name: copy.changeSeat }))
  await expect(canvas.getByText(copy.changeSeated)).toBeVisible()
}

async function findTheMusicBySayingLoud({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('Turn up the heating')).toBeVisible()

  const field = canvas.getByRole('textbox')

  await userEvent.clear(field)
  await userEvent.type(field, 'loud')
  await expect(canvas.queryByText('Turn up the heating')).toBeNull()

  await userEvent.click(canvas.getByText('Turn down the music'))
  await expect(canvas.getByText('40%')).toBeVisible()
}

export const FindsAGuestByTheTable: Story = {
  render: FindAnything,
  play: findRosaByHerTable,
}

export const ChangesTheReservation: Story = {
  render: ChangeReservation,
  play: moveThenSeat,
}

export const UnderstandsOtherWords: Story = {
  render: SayWhatIsWrong,
  play: findTheMusicBySayingLoud,
}

export const ChoosesDinner: Story = {
  render: CommandShowcase,
}

function CommandInARow() {
  return (
    <View style={styles.row} testID="row">
      <Command entrance="none" style={styles.sharing}>
        <CommandInput />
      </Command>
      <View style={styles.neighbour} />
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

const styles = StyleSheet.create({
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
