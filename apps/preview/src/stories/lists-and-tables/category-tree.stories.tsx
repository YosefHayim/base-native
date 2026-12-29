import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import { CategoryTree } from 'touchmade/category-tree'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/category-tree.json'

const meta = {
  title: 'Category tree',
  component: CategoryTree,
  args: {
    categories: copy.categories,
    entrance: 'none',
    label: copy.treeLabel,
    onValueChange: fn(),
  },
} satisfies Meta<typeof CategoryTree>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function walkWithTheKeyboard({ args, canvas, userEvent }: PlayStep) {
  await userEvent.tab()

  const clothing = canvas.getByRole('treeitem', { name: 'Clothing' })

  await expect(clothing).toHaveFocus()
  await expect(clothing).toHaveAttribute('aria-expanded', 'false')

  await userEvent.keyboard('{ArrowRight}')
  await expect(clothing).toHaveAttribute('aria-expanded', 'true')

  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByRole('treeitem', { name: 'Dresses' })).toHaveFocus()

  await userEvent.keyboard(' ')
  await expect(args.onValueChange).toHaveBeenLastCalledWith(['dresses'])
  await expect(
    canvas.getByRole('treeitem', { name: 'Clothing, 1 of 5' }),
  ).toHaveAttribute('aria-checked', 'mixed')

  await userEvent.keyboard('{Enter}')
  await expect(args.onValueChange).toHaveBeenLastCalledWith([])

  await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
  await expect(clothing).toHaveFocus()
  await expect(clothing).toHaveAttribute('aria-expanded', 'false')
}

async function pickAWholeDepartment({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText('Shoes'))

  await expect(canvas.getByRole('treeitem', { name: 'Shoes' })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  await expect(canvas.queryByText('Boots')).toBeNull()
}

async function openFromTheRight({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await userEvent.keyboard('{ArrowLeft}')

  await expect(
    canvas.getByRole('treeitem', { name: 'Clothing' }),
  ).toHaveAttribute('aria-expanded', 'true')
}

async function leaveDisabledAlone({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText('Gift boxes'))

  await expect(args.onValueChange).not.toHaveBeenCalled()
}

export const TheKeysOfATree: Story = { play: walkWithTheKeyboard }

export const APressPicksAndDoesNotOpen: Story = { play: pickAWholeDepartment }

export const TheKeysTurnAround: Story = {
  render: function showRightToLeft(treeProps) {
    return (
      <DirectionProvider direction="rtl">
        <CategoryTree {...treeProps} />
      </DirectionProvider>
    )
  },
  play: openFromTheRight,
}

export const ADisabledCategoryStaysAsItIs: Story = {
  args: { categories: copy.disabledCategories },
  play: leaveDisabledAlone,
}
