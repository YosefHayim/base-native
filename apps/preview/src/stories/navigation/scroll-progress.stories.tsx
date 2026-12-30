import type { Meta, StoryObj } from '@storybook/react-native'
import { FlatList, StyleSheet, View } from 'react-native'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import {
  ScrollProgress,
  ScrollProgressGroup,
  ScrollProgressView,
  useScrollProgress,
} from 'touchmade/scroll-progress'

import copy from '@/copy/scroll-progress.json'
import { Recipe } from '@/examples/navigation/scroll-progress-recipe'
import { ScrollProgressShowcase } from '@/examples/navigation/scroll-progress-showcase'

const meta = {
  title: 'Scroll progress',
  component: ScrollProgressShowcase,
} satisfies Meta<typeof ScrollProgressShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const onSectionChange = fn()

// The name of the button goes on with the number of the section.
function beginningWith(words: string) {
  return function beginsWithThem(name: string) {
    return name.startsWith(words)
  }
}

async function jumpsAndComesBack({ canvas, userEvent }: PlayStep) {
  const recipe = canvas.getByRole('group', { name: copy.showcaseLabel })
  const folds = canvas.getByRole('heading', { name: 'Three folds' })

  await canvas.findByRole('button', {
    name: beginningWith('Flour and water, Section 1 of 5'),
  })

  const recipeTop = recipe.getBoundingClientRect().top

  recipe.scrollTop = folds.getBoundingClientRect().top - recipeTop

  const ring = await canvas.findByRole('button', {
    name: beginningWith('Three folds'),
  })
  const placeBefore = recipe.scrollTop

  await userEvent.click(ring)
  await userEvent.click(
    await screen.findByRole('menuitemradio', { name: 'Flour and water' }),
  )

  await waitFor(async function isAtTheFirstSection() {
    await expect(recipe.scrollTop).toBeLessThan(120)
  })

  const ringAfterJump = await canvas.findByRole('button', {
    name: beginningWith('Flour and water'),
  })

  await userEvent.click(ringAfterJump)
  await userEvent.click(
    await screen.findByRole('menuitem', { name: 'Back to where you were' }),
  )

  await waitFor(async function isBack() {
    await expect(recipe.scrollTop).toBe(placeBefore)
  })
}

async function endsBeforeTheComments({ canvas }: PlayStep) {
  const recipe = canvas.getByRole('group', { name: copy.showcaseLabel })
  const line = canvas.getByRole('progressbar', { name: 'Reading progress' })

  await expect(line).toHaveAttribute('aria-valuenow', '0')

  // The last section is in sight, the comments are not all there yet.
  recipe.scrollTop = recipe.scrollHeight - recipe.clientHeight - 60

  await waitFor(async function isRead() {
    await expect(line).toHaveAttribute('aria-valuenow', '100')
  })
}

function showBar() {
  return (
    <ScrollProgressGroup>
      <ScrollProgress
        entrance="none"
        variant="bar"
        onSectionChange={onSectionChange}
      />
      <ScrollProgressView label={copy.showcaseLabel} style={styles.window}>
        <Recipe />
      </ScrollProgressView>
    </ScrollProgressGroup>
  )
}

async function tellsTheSection({ canvas }: PlayStep) {
  onSectionChange.mockClear()
  await canvas.findByRole('button', { name: beginningWith('Flour and water') })
  await expect(onSectionChange).not.toHaveBeenCalled()

  const recipe = canvas.getByRole('group', { name: copy.showcaseLabel })

  recipe.scrollTop = recipe.scrollHeight

  await waitFor(async function hearsTheLastSection() {
    await expect(onSectionChange).toHaveBeenLastCalledWith('Bake')
  })
}

const rows = Array.from({ length: 60 }, function numberRow(_empty, place) {
  return place
})

function OwnList() {
  const track = useScrollProgress()

  return (
    <View>
      <ScrollProgress entrance="none" track={track} variant="ring" />
      <FlatList
        {...track.listProps}
        data={rows}
        keyExtractor={String}
        renderItem={showRow}
        style={styles.window}
        testID="own-list"
      />
    </View>
  )
}

function showRow() {
  return <View style={styles.row} />
}

function showOwnList() {
  return <OwnList />
}

async function goesBackToTheTop({ canvas, userEvent }: PlayStep) {
  const list = canvas.getByTestId('own-list')

  list.scrollTop = 900

  const ring = canvas.getByRole('button', {
    name: beginningWith('Back to the top'),
  })

  await waitFor(async function hasReadABit() {
    await expect(ring).not.toHaveAccessibleName('Back to the top, 0%')
  })
  await userEvent.click(ring)

  await waitFor(async function isAtTheTop() {
    await expect(list.scrollTop).toBe(0)
  })
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <ScrollProgressShowcase />
    </DirectionProvider>
  )
}

async function fillsFromTheRight({ canvas }: PlayStep) {
  const recipe = canvas.getByRole('group', { name: copy.showcaseLabel })
  const line = canvas.getByRole('progressbar', { name: 'Reading progress' })

  await canvas.findByRole('button', {
    name: beginningWith('Flour and water, Section 1 of 5'),
  })
  recipe.scrollTop = 200

  await waitFor(async function firstPieceIsAtTheRight() {
    const pieces = line.firstElementChild?.children ?? []
    const [firstPiece] = pieces

    await expect(pieces.length).toBe(5)

    const lineRight = line.getBoundingClientRect().right
    const pieceRight = firstPiece?.getBoundingClientRect().right ?? 0

    await expect(Math.abs(lineRight - pieceRight)).toBeLessThan(1)
  })
}

const styles = StyleSheet.create({
  window: { height: 300 },
  row: { height: 40 },
})

export const JumpAndBack: Story = { play: jumpsAndComesBack }

export const CommentsDoNotCount: Story = { play: endsBeforeTheComments }

export const SectionNews: Story = { render: showBar, play: tellsTheSection }

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: fillsFromTheRight,
}

export const OwnListToTheTop: Story = {
  render: showOwnList,
  play: goesBackToTheTop,
}
