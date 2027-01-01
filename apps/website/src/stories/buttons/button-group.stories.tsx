import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import {
  ButtonGroup,
  type ButtonGroupOrientation,
  ButtonGroupSeparator,
  ButtonGroupText,
} from 'touchmade/button-group'

import copy from '@/copy/button-group.json'
import { ButtonGroupWithStatus } from '@/examples/buttons/button-group-status-example'

interface ButtonGroupStoryProps {
  orientation: ButtonGroupOrientation
}

function ButtonGroupStory({ orientation }: ButtonGroupStoryProps) {
  const isVertical = orientation == 'vertical'

  if (isVertical) {
    return (
      <ButtonGroup orientation={orientation}>
        <ButtonGroupText>{copy.leading}</ButtonGroupText>
        <ButtonGroupSeparator orientation="horizontal" />
        <ButtonGroupText>{copy.trailing}</ButtonGroupText>
      </ButtonGroup>
    )
  }

  return (
    <ButtonGroup orientation={orientation}>
      <ButtonGroupText>{copy.leading}</ButtonGroupText>
      <ButtonGroupSeparator orientation="vertical" />
      <ButtonGroupText>{copy.trailing}</ButtonGroupText>
    </ButtonGroup>
  )
}

const meta = {
  title: 'Button group',
  component: ButtonGroupStory,
  args: {
    orientation: 'horizontal',
  },
} satisfies Meta<typeof ButtonGroupStory>

export default meta

type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
  },
}

const recordArchive = fn()
const recordReport = fn()

function showWorkingGroup() {
  return (
    <ButtonGroupWithStatus onArchive={recordArchive} onReport={recordReport} />
  )
}

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function archiveInTheGroup({ canvas, userEvent }: PlayStep) {
  const archive = canvas.getByRole('button', { name: copy.leading })
  const report = canvas.getByRole('button', { name: copy.trailing })
  const archivePlace = archive.getBoundingClientRect()
  const reportPlace = report.getBoundingClientRect()

  await userEvent.click(archive)
  await expect(archive).toHaveAttribute('aria-busy', 'true')
  await userEvent.click(archive)
  await userEvent.click(report)

  // The working button waits, its neighbor still works, and nothing moves.
  await expect(recordArchive).toHaveBeenCalledTimes(1)
  await expect(recordReport).toHaveBeenCalledTimes(1)
  await expect(archive.getBoundingClientRect()).toEqual(archivePlace)
  await expect(report.getBoundingClientRect()).toEqual(reportPlace)

  await expect(
    await canvas.findByText(copy.archived, {}, { timeout: 4000 }),
  ).toBeInTheDocument()
}

export const OneButtonWorksInTheGroup: Story = {
  render: showWorkingGroup,
  play: archiveInTheGroup,
}

// The group has one outline. A button in it that moved by itself would leave it,
// and hide the line above and below.
async function staysInTheOutline({ canvas, userEvent }: PlayStep) {
  const archive = canvas.getByRole('button', { name: copy.leading })

  // A button is 36 high, and the outline takes one pixel above and one below.
  await expect(archive.getBoundingClientRect().height).toBe(34)

  await userEvent.pointer({ keys: '[MouseLeft>]', target: archive })
  await expect(archive.getBoundingClientRect().height).toBe(34)
  await userEvent.pointer({ keys: '[/MouseLeft]', target: archive })
}

export const PressedButtonStaysInTheOutline: Story = {
  render: showWorkingGroup,
  play: staysInTheOutline,
}
