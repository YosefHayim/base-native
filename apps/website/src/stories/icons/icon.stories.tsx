import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import { expect, spyOn } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { Icon, type IconName, listIconNames } from 'touchmade/icon'
import { ArrowUpIcon } from 'touchmade/icons/arrow-up'

import copy from '@/copy/icon.json'
import { IconExamples } from '@/examples/icons/icon-examples'
import { IconShowcase } from '@/examples/icons/icon-showcase'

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

async function drawEveryLineEquallyThick({ canvas }: PlayStep) {
  for (const iconName of listIconNames()) {
    const icon = canvas.getByTestId(iconName)

    for (const shape of icon.querySelectorAll('path, rect, circle')) {
      const { stroke, strokeWidth } = getComputedStyle(shape)

      if (stroke != 'none') {
        await expect(strokeWidth, iconName).toBe('1.5px')
      }
    }
  }
}

async function chooseSizeAndLine({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText('32'))
  await userEvent.click(canvas.getByText('2.5'))

  const drawing = findIconButton(canvas, 'bell').querySelector('svg')
  const line = drawing?.querySelector('path')

  await expect(drawing).toHaveAttribute('width', '32')
  await expect(drawing).toHaveAttribute('height', '32')
  await expect(line).toHaveStyle({ strokeWidth: '2.5px' })
}

const NAMES_THAT_TURN: readonly IconName[] = [
  'external-link',
  'list',
  'log-in',
  'log-out',
  'redo',
  'send',
  'undo',
]

function showPlainIcons() {
  return (
    <View>
      {listIconNames().map(function showIcon(iconName) {
        return (
          <View key={iconName} testID={iconName}>
            <Icon name={iconName} />
          </View>
        )
      })}
    </View>
  )
}

function showIconsRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      {showPlainIcons()}
    </DirectionProvider>
  )
}

async function turnOnlyIconsThatFollowReading({ canvas }: PlayStep) {
  const turnedNames = listIconNames().filter(function isTurned(iconName) {
    const shape = canvas
      .getByTestId(iconName)
      .querySelector<SVGGraphicsElement>('path, rect, circle')
    const drawnMatrix = shape?.getScreenCTM()

    return drawnMatrix != null && drawnMatrix.a < 0
  })

  await expect(turnedNames.toSorted()).toEqual(NAMES_THAT_TURN)
}

function showAnIconOfStraightLines() {
  return (
    <View testID="straight-lines">
      <ArrowUpIcon />
    </View>
  )
}

async function hideItFromReaders({ canvas }: PlayStep) {
  const drawing = canvas.getByTestId('straight-lines').querySelector('svg')

  await expect(drawing).toHaveAttribute('aria-hidden', 'true')
}

export const AnIconOfStraightLinesIsNotReadAloud: Story = {
  render: showAnIconOfStraightLines,
  play: hideItFromReaders,
}

export const Examples: Story = {
  render: IconExamples,
}

export const EveryLineIsEquallyThick: Story = {
  render: showPlainIcons,
  play: drawEveryLineEquallyThick,
}

export const SizeAndLineCanBeChosen: Story = {
  play: chooseSizeAndLine,
}

export const RightToLeftTurnsIconsThatFollowReading: Story = {
  render: showIconsRightToLeft,
  play: turnOnlyIconsThatFollowReading,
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
