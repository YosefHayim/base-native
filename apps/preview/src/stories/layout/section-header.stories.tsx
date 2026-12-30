import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { SectionHeader } from 'touchmade/section-header'

import copy from '@/copy/section-header.json'
import { SectionHeaderShowcase } from '@/examples/layout/section-header-showcase'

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

  // The field needs the width of the header, and a browser measures it later.
  const field = await canvas.findByRole('searchbox', { name: copy.searchHint })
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
    <View style={styles.narrowPhone}>
      <SectionHeaderShowcase />
    </View>
  )
}

// The app remembers the search, and gives it back a moment after the start.
function RestoredSearch({ isLate }: { isLate: boolean }) {
  const [searchText, setSearchText] = useState('')
  const [firstText, setFirstText] = useState('rye')

  function restoreSearch() {
    setSearchText('rye')
  }

  if (isLate) {
    return (
      <View>
        <Pressable accessibilityRole="button" onPress={restoreSearch}>
          <Text>Restore</Text>
        </Pressable>
        <SectionHeader
          onSearchTextChange={setSearchText}
          words={{ search: copy.searchHint }}
          searchText={searchText}
          title="Breads"
        />
      </View>
    )
  }

  return (
    <SectionHeader
      onSearchTextChange={setFirstText}
      words={{ search: copy.searchHint }}
      searchText={firstText}
      title="Breads"
    />
  )
}

function SearchFromTheStart() {
  return <RestoredSearch isLate={false} />
}

function SearchGivenBackLater() {
  return <RestoredSearch isLate={true} />
}

async function seeActiveSearch({ canvas, userEvent }: PlayStep) {
  const field = await canvas.findByRole('searchbox')

  await expect(field).toHaveValue('rye')
  await expect(field).not.toHaveFocus()

  // Emptied by hand it stays open for the next word.
  await userEvent.clear(field)
  await expect(canvas.getByRole('searchbox')).toHaveValue('')
}

async function seeSearchGivenBack({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByRole('searchbox')).toBeNull()
  await userEvent.click(canvas.getByRole('button', { name: 'Restore' }))
  await expect(await canvas.findByRole('searchbox')).toHaveValue('rye')

  await userEvent.click(canvas.getByRole('button', { name: 'Close search' }))
  await waitFor(function searchIsGone() {
    expect(canvas.queryByRole('searchbox')).toBeNull()
  })
}

export const ActiveSearchIsOpenFromTheStart: Story = {
  render: SearchFromTheStart,
  play: seeActiveSearch,
}

export const ActiveSearchOpensWhenGivenBack: Story = {
  render: SearchGivenBackLater,
  play: seeSearchGivenBack,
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

const styles = StyleSheet.create({
  narrowPhone: {
    width: 288,
  },
})
