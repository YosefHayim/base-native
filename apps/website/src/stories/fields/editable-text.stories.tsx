import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import { EditableText } from 'touchmade/editable-text'

import copy from '@/copy/editable-text.json'
import { EditableTextShowcase } from '@/examples/fields/editable-text-showcase'

const meta = {
  title: 'Editable text',
  component: EditableTextShowcase,
} satisfies Meta<typeof EditableTextShowcase>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const saveName = fn()

function KeptTitle() {
  return (
    <EditableText
      defaultValue={copy.titleText}
      label={copy.titleLabel}
      required={true}
      onSave={saveName}
    />
  )
}

function RefusedTitle() {
  return (
    <EditableText
      defaultValue={copy.titleText}
      label={copy.titleLabel}
      onSave={refuse}
    />
  )
}

function refuse() {
  return Promise.reject(new Error(copy.refusedReason))
}

function findTitle({ canvas }: PlayStep) {
  return canvas.getByRole('textbox', { name: copy.titleLabel })
}

async function saveOnEnter(step: PlayStep) {
  const { userEvent } = step
  const title = findTitle(step)

  saveName.mockClear()
  await userEvent.clear(title)
  await userEvent.type(title, 'Bathroom{Enter}')

  await expect(title).toHaveValue('Bathroom')
  await expect(saveName).toHaveBeenCalledExactlyOnceWith('Bathroom')
}

async function goBackOnEscape(step: PlayStep) {
  const { userEvent } = step
  const title = findTitle(step)

  saveName.mockClear()
  await userEvent.type(title, ' and bath{Escape}')

  await expect(title).toHaveValue(copy.titleText)
  await expect(saveName).not.toHaveBeenCalled()
}

async function bringRequiredBack(step: PlayStep) {
  const { userEvent } = step
  const title = findTitle(step)

  await userEvent.clear(title)
  await userEvent.tab()

  await expect(title).toHaveValue(copy.titleText)
}

async function keepRefusedWords(step: PlayStep) {
  const { canvas, userEvent } = step
  const title = findTitle(step)

  await userEvent.clear(title)
  await userEvent.type(title, 'Bathroom{Enter}')

  const reasons = await canvas.findAllByText(copy.refusedReason)

  await expect(reasons[0]).toBeVisible()
  await expect(title).toHaveValue('Bathroom')
}

async function keepItsPlace(step: PlayStep) {
  const { userEvent } = step
  const title = findTitle(step)
  const placeBefore = title.getBoundingClientRect()

  await userEvent.click(title)

  const placeWhileEditing = title.getBoundingClientRect()

  await expect(placeWhileEditing.left).toBe(placeBefore.left)
  await expect(placeWhileEditing.top).toBe(placeBefore.top)
  await expect(placeWhileEditing.height).toBe(placeBefore.height)
}

export const EnterSavesOnce: Story = { play: saveOnEnter, render: KeptTitle }

export const EscapeBringsTheOldTextBack: Story = {
  play: goBackOnEscape,
  render: KeptTitle,
}

export const ARequiredTextIsNeverEmpty: Story = {
  play: bringRequiredBack,
  render: KeptTitle,
}

export const RefusedWordsStay: Story = {
  play: keepRefusedWords,
  render: RefusedTitle,
}

export const NothingMovesWhenItIsPressed: Story = {
  play: keepItsPlace,
  render: KeptTitle,
}
