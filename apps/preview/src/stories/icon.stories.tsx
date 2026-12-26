import type { Meta, StoryObj } from '@storybook/react-native'
import { listIconNames } from 'base-native/icon'
import { expect, spyOn } from 'storybook/test'

import copy from '@/copy/icon.json'
import { IconPreview } from '@/pages/icon-preview'
import { IconShowcase } from '@/pages/icon-showcase'

const meta = {
  title: 'Icon',
  component: IconShowcase,
} satisfies Meta<typeof IconShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const FIRST_GRID_LINE = 3
const LAST_GRID_LINE = 21

function findIconButton(canvas: PlayStep['canvas'], iconName: string) {
  return canvas.getByRole('button', { name: `${copy.copyLabel} ${iconName}` })
}

async function keepEveryShapeInsideTheGrid({ canvas }: PlayStep) {
  for (const iconName of listIconNames()) {
    const iconButton = findIconButton(canvas, iconName)
    const shapes =
      iconButton.querySelectorAll<SVGGraphicsElement>('path, rect, circle')

    await expect(shapes.length, iconName).toBeGreaterThan(0)

    for (const shape of shapes) {
      const { height, width, x, y } = shape.getBBox()

      await expect(Math.min(x, y), iconName).toBeGreaterThanOrEqual(
        FIRST_GRID_LINE,
      )
      await expect(
        Math.max(x + width, y + height),
        iconName,
      ).toBeLessThanOrEqual(LAST_GRID_LINE)
    }
  }
}

async function searchByName({ canvas, userEvent }: PlayStep) {
  const searchField = canvas.getByRole('searchbox', { name: copy.searchLabel })

  await userEvent.type(searchField, 'Bell')

  await expect(findIconButton(canvas, 'bell-off')).toBeVisible()
  await expect(canvas.queryByText('home')).toBeNull()

  await userEvent.clear(searchField)
  await userEvent.type(searchField, 'unicorn')

  await expect(canvas.getByText(`${copy.emptyTitle} “unicorn”`)).toBeVisible()
}

async function copyTheCodeOfAnIcon({ canvas, userEvent }: PlayStep) {
  // The test browser refuses real clipboard writes.
  const writeText = spyOn(navigator.clipboard, 'writeText')

  writeText.mockResolvedValue()

  await userEvent.click(findIconButton(canvas, 'bell'))

  await expect(writeText).toHaveBeenCalledWith('<Icon name="bell" />')
  await expect(canvas.getByText(copy.copied)).toBeVisible()
  await expect(
    canvas.getByText(`${copy.copied} <Icon name="bell" />`),
  ).toBeVisible()
}

async function sayThatCopyingFailed({ canvas, userEvent }: PlayStep) {
  spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
    new Error('Not allowed'),
  )

  await userEvent.click(findIconButton(canvas, 'bell'))

  await expect(canvas.getByText(copy.copyFailed)).toBeVisible()
  await expect(canvas.queryByText(copy.copied)).toBeNull()
}

export const Examples: Story = {
  render: IconPreview,
}

export const EveryShapeStaysInsideTheGrid: Story = {
  play: keepEveryShapeInsideTheGrid,
}

export const SearchFindsByName: Story = {
  play: searchByName,
}

export const PressCopiesTheCode: Story = {
  play: copyTheCodeOfAnIcon,
}

export const FailedCopySaysSo: Story = {
  play: sayThatCopyingFailed,
}
