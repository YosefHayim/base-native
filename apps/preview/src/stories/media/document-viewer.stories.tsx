import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { DocumentViewer } from 'touchmade/document-viewer'

import copy from '@/copy/document-viewer.json'
import { DocumentViewerExamples } from '@/examples/media/document-viewer-examples'
import { DocumentViewerShowcase } from '@/examples/media/document-viewer-showcase'

const meta = {
  title: 'Document viewer',
  component: DocumentViewerShowcase,
} satisfies Meta<typeof DocumentViewerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function showExamples() {
  return <DocumentViewerExamples />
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

const twelvePages = Array.from(
  { length: 12 },
  function createPage(_empty, position) {
    return { id: `sheet-${position + 1}`, width: 600, height: 800 }
  },
)

interface LateDocumentProps {
  page?: number
  defaultPage?: number
}

// Its pages come later, and another page can be asked for while it loads.
function LateDocument({ page, defaultPage = 1 }: LateDocumentProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [askedPage, setAskedPage] = useState(page)
  const [pages, setPages] = useState(twelvePages.slice(0, 0))

  function open() {
    setPages(twelvePages)
    setIsLoading(false)
  }

  function loadAgain() {
    setPages([])
    setIsLoading(true)
  }

  function askForNine() {
    setAskedPage(9)
  }

  let asked = {}

  if (askedPage != null) {
    asked = { page: askedPage }
  }

  let status: 'loading' | 'ready' = 'ready'

  if (isLoading) {
    status = 'loading'
  }

  return (
    <View>
      <Button label="Pages come" onPress={open} />
      <Button label="Load again" onPress={loadAgain} />
      <Button label="Ask for nine" onPress={askForNine} />
      <DocumentViewer
        defaultPage={defaultPage}
        pages={pages}
        status={status}
        title="Late"
        {...asked}
      />
    </View>
  )
}

// Both the number and the paper in sight, already in the first picture.
async function expectOpenAt(canvas: PlayStep['canvas'], pageNumber: number) {
  const name = `Page ${pageNumber} of 12`

  await waitFor(function isInSight() {
    const sheet = canvas.getByRole('group', { name })
    const desk = canvas.getByRole('group', { name: 'Late' })
    const sheetBox = sheet.getBoundingClientRect()
    const deskBox = desk.getBoundingClientRect()

    expect(canvas.getByRole('textbox', { name })).toHaveValue(`${pageNumber}`)
    expect(sheetBox.top).toBeGreaterThanOrEqual(deskBox.top - sheetBox.height)
    expect(sheetBox.top).toBeLessThan(deskBox.bottom)
    expect(sheetBox.bottom).toBeGreaterThan(deskBox.top + deskBox.height / 2)
  })
}

async function openLate({ canvas, canvasElement, userEvent }: PlayStep) {
  const seeFirstPage = fn()
  const watcher = new MutationObserver(function lookForFirstPage() {
    if (canvas.queryByRole('group', { name: 'Page 1 of 12' }) != null) {
      seeFirstPage()
    }
  })

  await canvas.findByText('Late')
  watcher.observe(canvasElement, { childList: true, subtree: true })
  await userEvent.click(canvas.getByRole('button', { name: 'Pages come' }))
  await expectOpenAt(canvas, 7)
  watcher.disconnect()

  // It never stood at the first page and jumped from there.
  await expect(seeFirstPage).not.toHaveBeenCalled()
}

async function askWhileItLoads({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Ask for nine' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Pages come' }))
  await expectOpenAt(canvas, 9)
}

async function askForTooMuch({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pages come' }))
  await expectOpenAt(canvas, 12)

  await userEvent.click(canvas.getByRole('button', { name: 'Ask for nine' }))
  await expectOpenAt(canvas, 9)
}

async function loadTwice({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pages come' }))
  await expectOpenAt(canvas, 7)

  await userEvent.click(canvas.getByRole('button', { name: 'Load again' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Pages come' }))
  await expectOpenAt(canvas, 7)
}

export const LateDocumentOpensAtItsPage: Story = {
  render: function showLate() {
    return <LateDocument page={7} />
  },
  play: openLate,
}

export const LateDocumentOpensAtItsDefaultPage: Story = {
  render: function showLate() {
    return <LateDocument defaultPage={7} />
  },
  play: openLate,
}

export const PageAskedForWhileLoading: Story = {
  render: function showLate() {
    return <LateDocument page={3} />
  },
  play: askWhileItLoads,
}

export const PagePastTheEndOpensTheLastOne: Story = {
  render: function showLate() {
    return <LateDocument page={50} />
  },
  play: askForTooMuch,
}

export const DocumentLoadedAgainKeepsItsPage: Story = {
  render: function showLate() {
    return <LateDocument defaultPage={7} />
  },
  play: loadTwice,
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
