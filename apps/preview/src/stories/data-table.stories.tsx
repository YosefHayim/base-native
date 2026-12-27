import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilter,
  type DataTableStatus,
} from 'base-native/data-table'
import { DesignProvider } from 'base-native/design-provider'
import { createLanguage } from 'base-native/language'
import type { ListFooterStatus } from 'base-native/list-footer'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, fn, screen, waitFor, within } from 'storybook/test'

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

const askServer = fn()
const askAgain = fn()

// The buttons under the table are its server.
function ServerApp() {
  const [status, setStatus] = useState<DataTableStatus>('ready')
  const [firstRow, setFirstRow] = useState(0)

  function fail() {
    setStatus('error')
  }

  function bringOtherRows() {
    setFirstRow(firstRow + SERVER_ROWS)
    setStatus('ready')
  }

  return (
    <View>
      <DataTable
        columns={INVOICE_COLUMNS}
        entrance="none"
        label="Rows as the server sent them"
        onAskServer={askServer}
        onRetry={askAgain}
        pageSize={SERVER_ROWS}
        rowCount={INVOICE_COUNT}
        rows={INVOICES.slice(firstRow, firstRow + SERVER_ROWS)}
        selectable
        status={status}
      />
      <Button label="The server fails" onPress={fail} />
      <Button label="Other rows arrive" onPress={bringOtherRows} />
    </View>
  )
}

const SERVER_ROWS = 6
const BY_AMOUNT = { columnId: 'amount', direction: 'ascending' }

function readRows(table: HTMLElement) {
  const [, ...rows] = within(table).getAllByRole('row')

  return rows.map(function readRow(row) {
    return row.textContent
  })
}

async function asksTheServerOneWholeQuestion({ canvas, userEvent }: PlayStep) {
  const page = within(document.body)
  const table = await canvas.findByRole('grid')
  const sentRows = readRows(table)

  async function turnToTheSecondPage() {
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
    askServer.mockClear()
  }

  askServer.mockClear()
  await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
  await expect(askServer.mock.calls).toEqual([
    [{ sort: null, search: '', filters: [], page: 2 }],
  ])

  askServer.mockClear()
  await userEvent.click(canvas.getByRole('button', { name: 'Amount' }))
  await expect(askServer.mock.calls).toEqual([
    [{ sort: BY_AMOUNT, search: '', filters: [], page: 1 }],
  ])

  await turnToTheSecondPage()
  await userEvent.type(canvas.getByPlaceholderText('Search'), 'x')
  await expect(askServer.mock.calls).toEqual([
    [{ sort: BY_AMOUNT, search: 'x', filters: [], page: 1 }],
  ])

  await turnToTheSecondPage()
  await userEvent.click(
    canvas.getByRole('button', { name: 'Options for Customer' }),
  )
  await userEvent.type(await page.findByLabelText('Customer contains'), 'y')
  await expect(askServer.mock.calls).toEqual([
    [
      {
        sort: BY_AMOUNT,
        search: 'x',
        filters: [{ kind: 'text', columnId: 'customer', text: 'y' }],
        page: 1,
      },
    ],
  ])

  // The rows wait for the server. The table sorts and filters nothing itself.
  await expect(readRows(table)).toEqual(sentRows)
}

async function keepsTheRowsWhenTheServerFails({ canvas, userEvent }: PlayStep) {
  askAgain.mockClear()

  const table = await canvas.findByRole('grid')
  const oldRows = readRows(table)

  await userEvent.click(
    canvas.getByRole('button', { name: 'The server fails' }),
  )

  await expect(await canvas.findByRole('alert')).toHaveTextContent(
    'The new rows did not arrive',
  )
  await expect(readRows(table)).toEqual(oldRows)

  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await expect(askAgain).toHaveBeenCalledTimes(1)

  await userEvent.click(
    canvas.getByRole('button', { name: 'Other rows arrive' }),
  )
  await expect(canvas.queryByRole('alert')).toBeNull()
}

async function saysWhatIsOnOtherPages({ canvas, userEvent }: PlayStep) {
  const table = await canvas.findByRole('grid')
  const firstRow = within(table).getAllByRole('row')[1]

  if (firstRow == null) {
    throw new Error('There are no rows')
  }

  await userEvent.type(canvas.getByPlaceholderText('Search'), 'a')
  await userEvent.click(within(firstRow).getByRole('checkbox'))
  await userEvent.click(canvas.getByRole('button', { name: 'Next page' }))
  await userEvent.click(
    canvas.getByRole('button', { name: 'Other rows arrive' }),
  )

  await expect(canvas.getAllByText('1 not on this page')).not.toHaveLength(0)
  await expect(canvas.queryByText('1 hidden by filters')).toBeNull()
}

const askForNextRows = fn()

// Endless rows from a server. A new sort brings as many as there were.
function EndlessServerApp() {
  const [status, setStatus] = useState<DataTableStatus>('ready')
  const [firstRow, setFirstRow] = useState(0)

  function waitForRows() {
    setStatus('loading')
  }

  function bringSortedRows() {
    setFirstRow(100)
    setStatus('ready')
  }

  return (
    <View>
      <DataTable
        columns={INVOICE_COLUMNS}
        entrance="none"
        height={320}
        label="Endless from the server"
        moreStatus="idle"
        onAskServer={waitForRows}
        onLoadMore={askForNextRows}
        rows={INVOICES.slice(firstRow, firstRow + 25)}
        status={status}
      />
      <Button label="The sorted rows arrive" onPress={bringSortedRows} />
    </View>
  )
}

async function asksAgainAfterANewSort({ canvas, userEvent }: PlayStep) {
  askForNextRows.mockClear()

  const table = await canvas.findByRole('grid')
  const scroller = table.firstElementChild

  if (scroller == null) {
    throw new Error('The table does not scroll')
  }

  await scrollUpAndDown(scroller)
  await expect(askForNextRows).toHaveBeenCalledTimes(1)

  await userEvent.click(canvas.getByRole('button', { name: 'Amount' }))
  await waitForTheScreen()
  await userEvent.click(
    canvas.getByRole('button', { name: 'The sorted rows arrive' }),
  )
  await waitForTheScreen()
  await expect(askForNextRows).toHaveBeenCalledTimes(1)

  await scrollUpAndDown(scroller)
  await expect(askForNextRows).toHaveBeenCalledTimes(2)
}

async function keepsANewSortFromTheSecondPage({ canvas, userEvent }: PlayStep) {
  const table = await canvas.findByRole('grid', {
    name: 'Sorted by your server',
  })

  const tableWithFooter = table.parentElement

  if (tableWithFooter == null) {
    throw new Error('The table has no footer')
  }

  await userEvent.click(
    within(tableWithFooter).getByRole('button', { name: 'Next page' }),
  )
  await userEvent.click(within(table).getByRole('button', { name: 'Customer' }))

  await waitFor(
    async function isSortedByCustomer() {
      for (const row of readRows(table)) {
        await expect(row).toContain('Alder & Finch')
      }
    },
    { timeout: 3000 },
  )
}

const PHONE_WIDTH = 271

function PhoneTable() {
  return (
    <View style={{ width: PHONE_WIDTH }}>
      <DataTable
        columns={INVOICE_COLUMNS}
        defaultSort={{ columnId: 'due', direction: 'ascending' }}
        entrance="none"
        label="On a phone"
        rows={INVOICES}
        selectable
      />
    </View>
  )
}

async function keepsShortNamesOnOneLine({ canvas }: PlayStep) {
  const table = await canvas.findByRole('grid')

  function readHeight(name: string) {
    return within(table).getAllByText(name)[0]?.offsetHeight
  }

  await waitFor(async function isMeasured() {
    await expect(readHeight('Orchard Lane School')).toBe(32)
  })

  await expect(readHeight('Fjord Outfitters')).toBe(16)
  await expect(readHeight('Vantage Freight')).toBe(16)
}

interface Shift {
  id: string
  person: string
  starts: string
}

const SHIFT_COLUMNS: readonly DataTableColumn<Shift>[] = [
  { id: 'person', heading: 'Person' },
  { id: 'starts', heading: 'Starts', kind: 'date' },
]

const SHIFTS: readonly Shift[] = [
  { id: 'jonas', person: 'Jonas Weber', starts: 'Not planned' },
  { id: 'leah', person: 'Leah Okonkwo', starts: '-' },
  { id: 'noa', person: 'Noa Berg', starts: '2027-05-01' },
  { id: 'ada', person: 'Ada Costa', starts: '2027-05-02T22:15:00Z' },
]

const german = createLanguage({ locale: 'de-DE' })

interface ShiftTableProps {
  filters?: readonly DataTableFilter[]
}

function ShiftTable({ filters = [] }: ShiftTableProps) {
  return (
    <DesignProvider language={german}>
      <DataTable
        columns={SHIFT_COLUMNS}
        defaultFilters={filters}
        entrance="none"
        label="Shifts"
        rows={SHIFTS}
      />
    </DesignProvider>
  )
}

function FilteredShiftTable() {
  return (
    <ShiftTable
      filters={[
        {
          kind: 'dates',
          columnId: 'starts',
          earliest: '2027-05-01',
          latest: '2027-05-01',
        },
      ]}
    />
  )
}

async function writesDatesInTheLanguageOfTheApp({ canvas }: PlayStep) {
  const grid = within(await canvas.findByRole('grid', { name: 'Shifts' }))

  await expect(grid.getByText('01.05.2027')).toBeVisible()
  await expect(grid.getByText('02.05.2027')).toBeVisible()
  await expect(grid.getByText('Not planned')).toBeVisible()
}

async function opensTheCalendarAtTheFirstRealDay({
  canvas,
  userEvent,
}: PlayStep) {
  await userEvent.click(await canvas.findByRole('button', { name: 'Filter' }))

  const filterPanel = within(await screen.findByRole('dialog'))

  await userEvent.click(filterPanel.getByText('Starts'))
  await expect(await screen.findByText('Mai 2027')).toBeInTheDocument()
}

async function writesCellAndFilterAlike({ canvas }: PlayStep) {
  await canvas.findByRole('grid', { name: 'Shifts' })
  await expect(canvas.getAllByText('01.05.2027')).toHaveLength(2)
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

export const AsksOneQuestion: Story = {
  render: ServerApp,
  play: asksTheServerOneWholeQuestion,
}

export const KeepsRowsAfterAFailure: Story = {
  render: ServerApp,
  play: keepsTheRowsWhenTheServerFails,
}

export const SaysWhatIsElsewhere: Story = {
  render: ServerApp,
  play: saysWhatIsOnOtherPages,
}

export const AsksAgainAfterASort: Story = {
  render: EndlessServerApp,
  play: asksAgainAfterANewSort,
}

export const KeepsANewSort: Story = {
  render: DataTablePreview,
  play: keepsANewSortFromTheSecondPage,
}

export const NamesOnOneLine: Story = {
  render: PhoneTable,
  play: keepsShortNamesOnOneLine,
}

export const DatesInTheLanguageOfTheApp: Story = {
  render: function showShifts() {
    return <ShiftTable />
  },
  play: writesDatesInTheLanguageOfTheApp,
}

export const CalendarOpensAtTheRows: Story = {
  render: function showShifts() {
    return <ShiftTable />
  },
  play: opensTheCalendarAtTheFirstRealDay,
}

export const FilteredDate: Story = {
  render: FilteredShiftTable,
  play: writesCellAndFilterAlike,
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
