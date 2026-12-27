import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { DataTable } from 'base-native/data-table'
import type { ListFooterStatus } from 'base-native/list-footer'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, fn, waitFor, within } from 'storybook/test'

import { INVOICE_COLUMNS, INVOICES } from '@/pages/data-table-invoices'
import { DataTablePreview } from '@/pages/data-table-preview'
import { DataTableShowcase } from '@/pages/data-table-showcase'

const meta = {
  title: 'Data table',
  component: DataTableShowcase,
} satisfies Meta<typeof DataTableShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const INVOICE_COUNT = 1000

async function findRows(canvas: PlayStep['canvas']) {
  const grid = await canvas.findByRole('grid', { name: 'Invoices 2027' })

  return within(grid).getAllByRole('row').slice(1)
}

async function findCheck(canvas: PlayStep['canvas'], place: number) {
  const rows = await findRows(canvas)
  const row = rows[place]

  if (row == null) {
    throw new Error('This row is not drawn')
  }

  return within(row).getByRole('checkbox')
}

async function payASpanOfInvoices({ canvas, userEvent }: PlayStep) {
  await userEvent.click(await findCheck(canvas, 1))
  await userEvent.keyboard('{Shift>}')
  await userEvent.click(await findCheck(canvas, 4))
  await userEvent.keyboard('{/Shift}')

  await expect(await canvas.findAllByText('4 selected')).not.toHaveLength(0)

  await userEvent.click(canvas.getByRole('button', { name: 'Mark as paid' }))

  const rows = await findRows(canvas)

  for (const row of rows.slice(1, 5)) {
    await expect(row).toHaveTextContent('Paid')
  }

  await expect(canvas.getByPlaceholderText('Search')).toBeVisible()
}

async function saysWhatAFilterHides({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByPlaceholderText('Search'), 'INV-4001')
  await canvas.findByText('1 row')
  await userEvent.click(await findCheck(canvas, 0))
  await userEvent.click(canvas.getByRole('button', { name: 'Clear selection' }))
  await userEvent.click(await findCheck(canvas, 0))
  await userEvent.click(
    canvas.getByRole('button', { name: 'Options for Customer' }),
  )

  const page = within(document.body)

  await userEvent.type(
    await page.findByLabelText('Customer contains'),
    'nobody',
  )
  await expect(canvas.getAllByText('1 hidden by filters')).not.toHaveLength(0)
  await userEvent.keyboard('{Escape}')
  await userEvent.click(
    await canvas.findByRole('button', { name: 'Clear filters' }),
  )

  await expect(await canvas.findByText('1,000 rows')).toBeVisible()
}

async function drawsOnlyRowsInSight({ canvas }: PlayStep) {
  const rows = await findRows(canvas)
  const grid = canvas.getByRole('grid', { name: 'Invoices 2027' })

  await expect(rows.length).toBeLessThan(40)
  await expect(grid).toHaveAttribute('aria-rowcount', `${INVOICE_COUNT + 1}`)
}

async function worksWithoutAMouse({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('grid', { name: 'Invoices 2027' })

  const sortByAmount = canvas.getByRole('button', { name: 'Amount' })

  sortByAmount.focus()
  await userEvent.keyboard('{Enter}')

  await expect(
    canvas.getByRole('columnheader', { name: 'Amount' }),
  ).toHaveAttribute('aria-sort', 'ascending')

  await userEvent.keyboard('{ArrowDown}{ArrowDown} ')
  await userEvent.keyboard('{Shift>}{ArrowDown}{ArrowDown}{/Shift}')

  await expect(canvas.getAllByText('3 selected')).not.toHaveLength(0)

  await userEvent.keyboard('{Escape}{PageDown}{PageDown}{PageDown}')

  await waitFor(async function keepsTheFocusInSight() {
    const focusedRow = document.activeElement?.closest('[role="row"]')

    await expect(Number(focusedRow?.ariaRowIndex)).toBeGreaterThan(25)
    await expect(document.activeElement).toBeVisible()
  })

  await userEvent.keyboard('{Enter}')
  await expect(canvas.queryByText('Press a row to open it')).toBeNull()

  await userEvent.keyboard('{Control>}{Home}{/Control}')

  await waitFor(async function isOnTheFirstCheck() {
    await expect(document.activeElement).toHaveRole('checkbox')
  })

  await userEvent.keyboard(' ')
  await expect(document.activeElement).toBeChecked()
}

async function hidesAndWidensAColumn({ canvas, userEvent }: PlayStep) {
  const page = within(document.body)
  const heading = await canvas.findByRole('columnheader', { name: 'Status' })
  const widthBefore = heading.offsetWidth

  await userEvent.click(
    canvas.getByRole('button', { name: 'Options for Status' }),
  )
  await userEvent.click(await page.findByRole('button', { name: 'Wider' }))

  await waitFor(async function isWider() {
    await expect(heading.offsetWidth).toBe(widthBefore + 24)
  })

  await userEvent.click(page.getByRole('button', { name: 'Hide column' }))

  await waitFor(async function isGone() {
    await expect(
      canvas.queryByRole('columnheader', { name: 'Status' }),
    ).toBeNull()
  })
}

async function turnsPagesAndLoadsMore({ canvas, userEvent }: PlayStep) {
  const race = await canvas.findByRole('grid', {
    name: 'Spring 10K, 11 April 2027',
  })

  await expect(within(race).getAllByRole('row')[1]).toHaveTextContent(
    'Diego Ramos',
  )

  const [turnForward] = canvas.getAllByRole('button', { name: 'Next page' })

  if (turnForward != null) {
    await userEvent.click(turnForward)
  }

  await expect(await canvas.findByText('5–8 of 8')).toBeVisible()

  const endless = canvas.getByRole('grid', { name: 'Loads more near the end' })
  const lastColumn = within(endless).getAllByRole('columnheader').at(-1)

  await expect(endless).toHaveAttribute('aria-rowcount', '26')

  lastColumn?.querySelector('button')?.focus()
  await userEvent.keyboard('{PageDown}{PageDown}{PageDown}{PageDown}')

  await waitFor(
    async function hasMoreRows() {
      await expect(endless).toHaveAttribute('aria-rowcount', '51')
    },
    { timeout: 3000 },
  )
}

const askForMore = fn()

// An app that is slow to say that it is loading. The buttons are its server.
function SlowApp() {
  const [rowCount, setRowCount] = useState(25)
  const [moreStatus, setMoreStatus] = useState<ListFooterStatus>('idle')

  function noteTheAsk() {
    askForMore()
  }

  function fail() {
    setMoreStatus('error')
  }

  function bringRows() {
    setRowCount(rowCount + 25)
    setMoreStatus('idle')
  }

  return (
    <View>
      <DataTable
        columns={INVOICE_COLUMNS}
        entrance="none"
        height={320}
        label="Slow invoices"
        moreStatus={moreStatus}
        onLoadMore={noteTheAsk}
        rows={INVOICES.slice(0, rowCount)}
      />
      <Button label="The server fails" onPress={fail} />
      <Button label="The rows arrive" onPress={bringRows} />
    </View>
  )
}

async function scrollUpAndDown(scroller: Element) {
  for (const distance of [2000, 0, 2000, 300, 2000]) {
    scroller.scrollTo({ top: distance })
    await waitForTheScreen()
  }
}

// Longer than a table needs to follow the scrolling.
async function waitForTheScreen() {
  await new Promise(function waitABit(resolve) {
    setTimeout(resolve, 60)
  })
}

async function asksOnceForMoreRows({ canvas, userEvent }: PlayStep) {
  askForMore.mockClear()

  const table = await canvas.findByRole('grid', { name: 'Slow invoices' })
  const scroller = table.firstElementChild

  if (scroller == null) {
    throw new Error('The table does not scroll')
  }

  await scrollUpAndDown(scroller)
  await expect(askForMore).toHaveBeenCalledTimes(1)

  await userEvent.click(
    canvas.getByRole('button', { name: 'The server fails' }),
  )
  await scrollUpAndDown(scroller)
  await expect(askForMore).toHaveBeenCalledTimes(1)

  await userEvent.click(
    await canvas.findByRole('button', { name: 'Try again' }),
  )
  await expect(askForMore).toHaveBeenCalledTimes(2)

  await userEvent.click(canvas.getByRole('button', { name: 'The rows arrive' }))
  await scrollUpAndDown(scroller)
  await expect(askForMore).toHaveBeenCalledTimes(3)
}

const sortOnServer = fn()
const filterOnServer = fn()
const searchOnServer = fn()

function ServerApp() {
  return (
    <DataTable
      columns={INVOICE_COLUMNS}
      entrance="none"
      label="Rows as the server sent them"
      onFiltersChange={filterOnServer}
      onSearchChange={searchOnServer}
      onSortChange={sortOnServer}
      rowCount={INVOICE_COUNT}
      rows={INVOICES.slice(0, 6)}
      server
    />
  )
}

async function leavesTheWorkToTheServer({ canvas, userEvent }: PlayStep) {
  const page = within(document.body)
  const table = await canvas.findByRole('grid')

  function readRows() {
    return within(table)
      .getAllByRole('row')
      .slice(1)
      .map(function readRow(row) {
        return row.textContent
      })
  }

  const sentRows = readRows()

  await userEvent.click(canvas.getByRole('button', { name: 'Amount' }))
  await expect(sortOnServer).toHaveBeenLastCalledWith({
    columnId: 'amount',
    direction: 'ascending',
  })
  await expect(readRows()).toEqual(sentRows)

  await userEvent.type(canvas.getByPlaceholderText('Search'), 'nobody')
  await expect(searchOnServer).toHaveBeenLastCalledWith('nobody')
  await expect(readRows()).toEqual(sentRows)

  await userEvent.click(
    canvas.getByRole('button', { name: 'Options for Customer' }),
  )
  await userEvent.type(await page.findByLabelText('Customer contains'), 'x')
  await expect(filterOnServer).toHaveBeenLastCalledWith([
    { kind: 'text', columnId: 'customer', text: 'x' },
  ])
  await expect(readRows()).toEqual(sentRows)
}

const LONGER_THAN_TWO_ANSWERS = 1600

async function keepsTheNewestAnswer({ canvas, userEvent }: PlayStep) {
  const table = await canvas.findByRole('grid', {
    name: 'Sorted by your server',
  })

  await userEvent.click(within(table).getByRole('button', { name: 'Customer' }))

  // Far enough apart to see the first answer, if it came.
  await new Promise(function waitLessThanAnAnswer(resolve) {
    setTimeout(resolve, 300)
  })

  await userEvent.click(within(table).getByRole('button', { name: 'Amount' }))

  const seenLists = new Set<string>()
  const startedAt = performance.now()

  while (performance.now() - startedAt < LONGER_THAN_TWO_ANSWERS) {
    const [, ...rows] = within(table).getAllByRole('row')

    const list = rows.map(function readRow(row) {
      return row.textContent
    })

    seenLists.add(list.join())
    await waitForTheScreen()
  }

  // The old rows, then the ones asked for last. The answer about customers,
  // which would come first, is never seen.
  await expect(seenLists.size).toBe(2)
}

export const AsksOnce: Story = { render: SlowApp, play: asksOnceForMoreRows }

export const ServerWorks: Story = {
  render: ServerApp,
  play: leavesTheWorkToTheServer,
}

export const NewestAnswer: Story = {
  render: DataTablePreview,
  play: keepsTheNewestAnswer,
}

export const PaysASpan: Story = { play: payASpanOfInvoices }

export const SaysWhatIsHidden: Story = { play: saysWhatAFilterHides }

export const DrawsRowsInSight: Story = { play: drawsOnlyRowsInSight }

export const WorksWithKeys: Story = { play: worksWithoutAMouse }

export const ChangesColumns: Story = { play: hidesAndWidensAColumn }

export const PagesAndEndless: Story = {
  render: DataTablePreview,
  play: turnsPagesAndLoadsMore,
}
