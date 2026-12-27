import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { expect, waitFor } from 'storybook/test'
import { SectionFooter } from 'touchmade/section-footer'

import copy from '@/copy/section-footer.json'
import { SectionFooterPreview } from '@/pages/section-footer-preview'
import { SectionFooterShowcase } from '@/pages/section-footer-showcase'

const meta = {
  title: 'Section footer',
  component: SectionFooterShowcase,
} satisfies Meta<typeof SectionFooterShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function bakeMoreOfBoth({ canvas, userEvent }: PlayStep) {
  for (const moreButton of canvas.getAllByRole('button', {
    name: 'Increase',
  })) {
    await userEvent.click(moreButton)
  }
}

async function undoOneOfTwo(step: PlayStep) {
  const { canvas, userEvent } = step

  await expect(canvas.queryByRole('button', { name: 'Save' })).toBeNull()
  await bakeMoreOfBoth(step)

  const summary = await canvas.findByRole('button', { name: /2 changes/ })
  await userEvent.click(summary)
  await userEvent.click(
    await canvas.findByRole('button', { name: `Undo ${copy.rye}` }),
  )

  await waitFor(function onlyOneIsLeft() {
    expect(canvas.queryByRole('button', { name: /2 changes/ })).toBeNull()
  })
  await expect(canvas.getByRole('button', { name: 'Save' })).toBeVisible()
}

async function saveTheBake(step: PlayStep) {
  const { canvas, userEvent } = step

  await bakeMoreOfBoth(step)
  await userEvent.click(await canvas.findByRole('button', { name: 'Save' }))
  await expect(
    await canvas.findByText(copy.savedNow, {}, { timeout: 6000 }),
  ).toBeVisible()
}

async function saveAgainAfterProblem({ canvas, userEvent }: PlayStep) {
  const saveButtons = canvas.getAllByRole('button', { name: 'Save' })
  const lastSaveButton = saveButtons[saveButtons.length - 1]

  if (lastSaveButton == null) {
    throw new Error('Every example starts with a change to save')
  }

  await userEvent.click(lastSaveButton)

  const againButton = await canvas.findByRole(
    'button',
    { name: 'Try again' },
    { timeout: 4000 },
  )

  await expect(canvas.getAllByText(copy.failedMessage)[0]).toBeVisible()
  await userEvent.click(againButton)

  await waitFor(
    function everythingIsSaved() {
      expect(canvas.getByRole('button', { name: copy.bringBack })).toBeVisible()
    },
    { timeout: 4000 },
  )
}

const TWO_CHANGES = [
  { id: 'price', label: 'Price', from: '€6.40', to: '€6.90' },
  { id: 'weight', label: 'Weight', from: '1 kg', to: '1.2 kg' },
]

function PriceListOnSlowServer() {
  const [changes, setChanges] = useState(TWO_CHANGES)

  function undo(changeIds: readonly string[]) {
    const keptChanges = changes.filter(function isKept({ id }) {
      return changeIds.includes(id) == false
    })

    setChanges(keptChanges)
  }

  function saveSlowly() {
    return new Promise<void>(function answerLater(resolve) {
      setTimeout(resolve, 1500)
    })
  }

  return <SectionFooter changes={changes} onSave={saveSlowly} onUndo={undo} />
}

async function undoWhileSaving({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    await canvas.findByRole('button', { name: /2 changes/ }),
  )

  const undoPrice = await canvas.findByRole('button', { name: 'Undo Price' })
  await expect(undoPrice).toBeEnabled()

  await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
  await expect(undoPrice).toBeDisabled()
  await expect(
    canvas.getByRole('button', { name: 'Undo all changes' }),
  ).toBeDisabled()
}

export const NothingIsUndoneWhileSaving: Story = {
  render: PriceListOnSlowServer,
  play: undoWhileSaving,
}

export const UndoingOneOfTwo: Story = {
  play: undoOneOfTwo,
}

export const Saving: Story = {
  play: saveTheBake,
}

export const TryingAgain: Story = {
  render: SectionFooterPreview,
  play: saveAgainAfterProblem,
}
