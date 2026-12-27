import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/section-header.json'
import { SectionHeaderShowcase } from '@/pages/section-header-showcase'

const meta = {
  title: 'Section header',
  component: SectionHeaderShowcase,
} satisfies Meta<typeof SectionHeaderShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// Finding a bread, and coming back to the whole list where the search began.
async function findBreadAndReturn({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.searchHint }))

  const field = canvas.getByRole('searchbox', { name: copy.searchHint })
  await expect(field).toHaveFocus()

  await userEvent.type(field, 'rye')
  await expect(canvas.getAllByText('3 of 8').length).toBeGreaterThan(0)
  await expect(canvas.queryByText('Milk bread')).toBeNull()
  await expect(canvas.getByRole('heading', { name: 'Breads' })).toBeVisible()

  await userEvent.keyboard('{Escape}')
  await expect(canvas.getByText('Milk bread')).toBeInTheDocument()
  await expect(canvas.queryByRole('searchbox')).toBeNull()

  await waitFor(function lensHasFocus() {
    expect(canvas.getByRole('button', { name: copy.searchHint })).toHaveFocus()
  })
}

async function leaveEmptySearch({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.searchHint }))
  await waitFor(function fieldIsThere() {
    expect(canvas.getByRole('searchbox')).toBeVisible()
  })

  await userEvent.click(canvas.getByText('Dark rye'))
  await waitFor(function searchIsGone() {
    expect(canvas.queryByRole('searchbox')).toBeNull()
  })
}

async function addOne({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.add }))
  await expect(canvas.getByText(copy.newBread.name)).toBeInTheDocument()
}

function OnNarrowPhone() {
  return (
    <View style={looks.narrowPhone}>
      <SectionHeaderShowcase />
    </View>
  )
}

export const FindingBread: Story = {
  play: findBreadAndReturn,
}

export const LeavingEmptySearch: Story = {
  play: leaveEmptySearch,
}

export const AddingOnNarrowPhone: Story = {
  render: OnNarrowPhone,
  play: addOne,
}

const looks = StyleSheet.create({
  narrowPhone: {
    width: 288,
  },
})
