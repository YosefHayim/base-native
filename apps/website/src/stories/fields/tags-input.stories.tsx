import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'
import { TagsInput } from 'touchmade/tags-input'

import { TagsInputExamples } from '@/examples/fields/tags-input-examples'

const meta = {
  title: 'Tags input',
  component: TagsInputExamples,
} satisfies Meta<typeof TagsInputExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function showSearchWords() {
  return (
    <TagsInput
      defaultValue={['walnut']}
      entrance="none"
      label="Search words"
      maxTags={5}
    />
  )
}

function readTags(canvas: PlayStep['canvas']): string[] {
  const removeButtons = canvas.queryAllByRole('button')

  return removeButtons.map(function readTag(removeButton) {
    const spokenLabel = removeButton.getAttribute('aria-label') ?? ''

    return spokenLabel.replace('Remove ', '')
  })
}

async function makeTagsFromTypedWords({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox')

  await userEvent.type(field, 'oak{Enter}wedding gift,')

  await expect(readTags(canvas)).toEqual(['walnut', 'oak', 'wedding gift'])
  await expect(field).toHaveValue('')
}

async function makeOneTagPerPastedPart({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('textbox'))
  await userEvent.paste('oak, olive, birch')

  await expect(readTags(canvas)).toEqual(['walnut', 'oak', 'olive', 'birch'])
}

async function sayWhenATagIsThere({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByRole('textbox'), 'Walnut{Enter}')

  const messages = canvas.getAllByText('“walnut” is already on the list.')

  await expect(messages[0]).toBeVisible()
  await expect(readTags(canvas)).toEqual(['walnut'])
}

async function keepWordsThatDoNotFit({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox')

  await userEvent.click(field)
  await userEvent.paste('oak, olive, birch, elm, beech')

  await expect(readTags(canvas)).toHaveLength(5)
  await expect(field).toHaveValue('beech')
}

async function removeWithBackspaceInTwoSteps({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox')

  await userEvent.type(field, 'oak{Enter}{Backspace}')
  await expect(readTags(canvas)).toEqual(['walnut', 'oak'])

  await userEvent.type(field, '{Backspace}')
  await expect(readTags(canvas)).toEqual(['walnut'])
}

async function removeWithTheCross({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Remove walnut' }))

  await expect(readTags(canvas)).toEqual([])
  await expect(canvas.getByRole('textbox')).toHaveFocus()
}

async function keepTheWordWhenLeaving({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByRole('textbox'), 'oak')
  await userEvent.tab()

  await expect(readTags(canvas)).toEqual(['walnut', 'oak'])
}

export const Examples: Story = {}

export const TypedWords: Story = {
  render: showSearchWords,
  play: makeTagsFromTypedWords,
}

export const PastedList: Story = {
  render: showSearchWords,
  play: makeOneTagPerPastedPart,
}

export const SameWordTwice: Story = {
  render: showSearchWords,
  play: sayWhenATagIsThere,
}

export const TooManyWords: Story = {
  render: showSearchWords,
  play: keepWordsThatDoNotFit,
}

export const Backspace: Story = {
  render: showSearchWords,
  play: removeWithBackspaceInTwoSteps,
}

export const RemoveOne: Story = {
  render: showSearchWords,
  play: removeWithTheCross,
}

export const LeaveTheField: Story = {
  render: showSearchWords,
  play: keepTheWordWhenLeaving,
}
