import type { Meta, StoryObj } from '@storybook/react-native'
import { Masonry } from 'base-native/masonry'
import { StyleSheet, Text } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/masonry.json'
import { MasonryShowcase } from '@/pages/masonry-showcase'

const meta = {
  title: 'Masonry',
  component: MasonryShowcase,
} satisfies Meta<typeof MasonryShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showOnlyTables({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Tables' }))

  await waitFor(function checkTables() {
    expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  })

  await userEvent.click(
    canvas.getByRole('button', { name: 'Supper for eight' }),
  )
  await expect(canvas.getByText('Supper for eight')).toBeVisible()
}

async function keepColumnsEven({ canvas }: PlayStep) {
  const list = canvas.getByRole('list', { name: copy.listLabel })

  await waitFor(function listHasAppeared() {
    expect(list).toBeVisible()
  })

  const lefts = canvas.getAllByRole('listitem').map(function readLeft(cell) {
    return Math.round(cell.getBoundingClientRect().left)
  })

  await expect(new Set(lefts).size).toBe(2)
}

function renderNote(note: { id: string }) {
  return <Text style={noteLooks.note}>{note.id}</Text>
}

// The guess of 600 is far from the real 240, and the notes have no ratio.
function renderWrongGuess() {
  return (
    <Masonry
      columns={2}
      defaultWidth={600}
      items={[{ id: 'Ribbon' }, { id: 'Candles' }, { id: 'Vases' }]}
      renderItem={renderNote}
      style={noteLooks.board}
    />
  )
}

async function showOnlyWhenArranged({ canvas }: PlayStep) {
  const list = canvas.getByRole('list')
  const lastNote = canvas.getByText('Vases')

  await waitFor(function listHasAppeared() {
    expect(list).toBeVisible()
  })

  const firstSeenTop = lastNote.getBoundingClientRect().top

  await new Promise(function waitForLateMovement(finish) {
    setTimeout(finish, 400)
  })
  await expect(lastNote.getBoundingClientRect().top).toBe(firstSeenTop)
}

const noteLooks = StyleSheet.create({
  board: { width: 240 },
  note: { padding: 20 },
})

export const AWrongGuessIsNeverSeen: Story = {
  render: renderWrongGuess,
  play: showOnlyWhenArranged,
}

export const FilteringTheWork: Story = {
  play: showOnlyTables,
}

export const TwoEvenColumns: Story = {
  play: keepColumnsEven,
}
