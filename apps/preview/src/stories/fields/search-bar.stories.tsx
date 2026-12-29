import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/search-bar.json'
import { SearchBarExamples } from '@/examples/fields/search-bar-examples'
import { SearchBarShowcase } from '@/examples/fields/search-bar-showcase'

const meta = {
  title: 'Search bar',
  component: SearchBarShowcase,
} satisfies Meta<typeof SearchBarShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function findRecipeField(canvas: PlayStep['canvas']) {
  return canvas.getByRole('searchbox', { name: copy.showcase.placeholder })
}

async function filterWhileTyping({ canvas, userEvent }: PlayStep) {
  await userEvent.type(findRecipeField(canvas), 'LEMON')

  await expect(canvas.getByText('Lemon chicken with rice')).toBeVisible()
  await expect(canvas.getByText('Salmon with lemon butter')).toBeVisible()
  await expect(canvas.queryByText('Lentil curry')).toBeNull()

  await userEvent.type(findRecipeField(canvas), ' pie')

  await expect(canvas.getByText(copy.showcase.emptyTitle)).toBeVisible()
}

async function clearAndKeepTyping({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.queryByRole('button', { name: 'Clear search' }),
  ).toBeNull()

  await userEvent.type(findRecipeField(canvas), 'curry')
  await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))

  await expect(findRecipeField(canvas)).toHaveValue('')
  await expect(findRecipeField(canvas)).toHaveFocus()
  await expect(
    canvas.queryByRole('button', { name: 'Clear search' }),
  ).toBeNull()
}

async function cancelTheSearch({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByRole('button', { name: 'Cancel' })).toBeNull()

  await userEvent.type(findRecipeField(canvas), 'curry')
  await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }))

  await expect(findRecipeField(canvas)).toHaveValue('')
  await expect(findRecipeField(canvas)).not.toHaveFocus()
  await expect(canvas.getByText('Mushroom risotto')).toBeVisible()

  await waitFor(async function hideCancel() {
    await expect(canvas.queryByRole('button', { name: 'Cancel' })).toBeNull()
  })
}

async function reachCancelByKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.type(findRecipeField(canvas), 'curry')
  await userEvent.tab()
  await userEvent.tab()

  await expect(canvas.getByRole('button', { name: 'Cancel' })).toHaveFocus()

  await userEvent.type(findRecipeField(canvas), '{Escape}')

  await expect(findRecipeField(canvas)).toHaveValue('')
}

async function submitWithEnter({ canvas, userEvent }: PlayStep) {
  const songField = canvas.getByRole('searchbox', {
    name: copy.submitPlaceholder,
  })

  await userEvent.type(songField, 'Morning jazz{Enter}')

  await expect(canvas.getByText('Morning jazz')).toBeVisible()
}

export const FilterWhileTyping: Story = {
  play: filterWhileTyping,
}

export const Clear: Story = {
  play: clearAndKeepTyping,
}

export const Cancel: Story = {
  play: cancelTheSearch,
}

export const Keyboard: Story = {
  play: reachCancelByKeyboard,
}

export const RightToLeft: Story = {
  render: function showRightToLeft() {
    return (
      <DirectionProvider direction="rtl">
        <SearchBarShowcase />
      </DirectionProvider>
    )
  },
  play: async function mirrorField({ canvas, userEvent }: PlayStep) {
    const field = findRecipeField(canvas)

    await userEvent.type(field, 'curry')

    const clearButton = canvas.getByRole('button', { name: 'Clear search' })
    const { left, right } = field.getBoundingClientRect()
    const clearPlace = clearButton.getBoundingClientRect()
    const fieldLook = getComputedStyle(field)
    const roomAtTheLeft = Number.parseFloat(fieldLook.paddingLeft)
    const roomAtTheRight = Number.parseFloat(fieldLook.paddingRight)

    // The cross stands at the left now, and no letter may run under it.
    await expect(clearPlace.left).toBeCloseTo(left, 0)
    await expect(roomAtTheLeft).toBeGreaterThanOrEqual(clearPlace.width)
    await expect(roomAtTheRight).toBeLessThan(clearPlace.width)
    await expect(right).toBeGreaterThan(clearPlace.right)
    // English words stand at the right too, next to the magnifier.
    await expect(fieldLook.textAlign).toBe('right')
  },
}

export const Submit: Story = {
  render: SearchBarExamples,
  play: submitWithEnter,
}
