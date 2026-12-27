import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/document-viewer.json'
import { DocumentViewerPreview } from '@/pages/document-viewer-preview'
import { DocumentViewerShowcase } from '@/pages/document-viewer-showcase'

const meta = {
  title: 'Document viewer',
  component: DocumentViewerShowcase,
} satisfies Meta<typeof DocumentViewerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function showExamples() {
  return <DocumentViewerPreview />
}

// The line is there twice: once to read, once for a screen reader.
async function expectHitLine(canvas: PlayStep['canvas'], line: string) {
  await expect(canvas.getAllByText(line).at(-1)).toBeVisible()
}

async function searchTheLease({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Search' }))

  const searchField = canvas.getByPlaceholderText('Search')

  await userEvent.type(searchField, 'kiln')
  await expectHitLine(canvas, '1 of 2')

  await userEvent.keyboard('{Enter}')
  await expectHitLine(canvas, '2 of 2')
  await userEvent.keyboard('{Enter}')
  await expectHitLine(canvas, '1 of 2')

  await userEvent.type(searchField, 'x')
  await expectHitLine(canvas, 'Not found')

  await userEvent.keyboard('{Escape}')
  await expect(canvas.queryByPlaceholderText('Search')).toBeNull()
}

async function makeItLarger({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Larger' }))
  await expect(canvas.getByText('125%')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: 'Fit the width, 125%' }),
  )
  await expect(canvas.getByText('100%')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Smaller' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Smaller' }))
  await expect(canvas.getByRole('button', { name: 'Smaller' })).toBeDisabled()
}

async function openTheLongBookInTheMiddle({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('textbox', { name: 'Page 142 of 365' }),
  ).toHaveValue('142')

  const drawnDays = canvas.getAllByText('Hour')

  await expect(drawnDays.length).toBeLessThan(6)

  const [openSearch] = canvas.getAllByRole('button', { name: 'Search' })

  if (openSearch == null) {
    throw new Error('the search button is missing')
  }

  await userEvent.click(openSearch)
  await userEvent.keyboard('fog')

  // The first foggy day after 22 May, not the first one of the year.
  await expectHitLine(canvas, '7 of 16')
}

async function openAgainAfterAFailure({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))

  await waitFor(function hasOpened() {
    expect(canvas.queryByText('The document did not open')).toBeNull()
  })
}

export const SearchFindsWords: Story = {
  play: searchTheLease,
}

export const ZoomInAndOut: Story = {
  play: makeItLarger,
}

export const LongBookOpensInTheMiddle: Story = {
  render: showExamples,
  play: openTheLongBookInTheMiddle,
}

export const FailedDocumentOpensAgain: Story = {
  render: showExamples,
  play: openAgainAfterAFailure,
}

export const Examples: Story = {
  render: showExamples,
  async play({ canvas }) {
    await expect(canvas.getAllByText(copy.leaseTitle)[0]).toBeVisible()
  },
}
