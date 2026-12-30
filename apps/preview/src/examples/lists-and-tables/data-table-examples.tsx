import { useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import {
  DataTable,
  type DataTableColumn,
  type DataTableQuestion,
  type DataTableSort,
  type DataTableStatus,
} from 'touchmade/data-table'
import { DirectionProvider } from 'touchmade/direction'
import type { ListFooterStatus } from 'touchmade/list-footer'

import copy from '@/copy/data-table.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

import { INVOICE_COLUMNS, INVOICES, type Invoice } from './data-table-invoices'

installThemeColors()

interface Finish {
  id: string
  runner: string
  time: string
  group: string
}

const FINISHES: readonly Finish[] = [
  { id: 'priya', runner: 'Priya Nair', time: '41:08', group: 'W 30–39' },
  { id: 'jonas', runner: 'Jonas Weber', time: '39:52', group: 'M 40–49' },
  { id: 'aiko', runner: 'Aiko Tanaka', time: '44:37', group: 'W 20–29' },
  { id: 'diego', runner: 'Diego Ramos', time: '38:15', group: 'M 20–29' },
  { id: 'hana', runner: 'Hana Novak', time: '47:03', group: 'W 40–49' },
  { id: 'sam', runner: 'Sam Okafor', time: '42:26', group: 'M 30–39' },
  { id: 'lena', runner: 'Lena Fischer', time: '40:44', group: 'W 30–39' },
  { id: 'omar', runner: 'Omar Haddad', time: '43:19', group: 'M 20–29' },
]

const FINISH_COLUMNS: readonly DataTableColumn<Finish>[] = [
  { id: 'runner', heading: copy.runner, width: 136 },
  { id: 'time', heading: copy.time, kind: 'number', width: 96 },
  { id: 'group', heading: copy.group, kind: 'choice', width: 112 },
]

interface Payment {
  id: string
  client: string
  amount: number
  status: string
  due: string
  city: string
}

const PAYMENTS: readonly Payment[] = [
  {
    id: 'alon',
    client: 'נגריית אלון',
    amount: 4820,
    status: 'שולם',
    due: '04.03.2027',
    city: 'חיפה',
  },
  {
    id: 'galim',
    client: 'גלים מכון יופי',
    amount: 960,
    status: 'פתוח',
    due: '11.03.2027',
    city: 'נתניה',
  },
  {
    id: 'har',
    client: 'מאפיית ההר',
    amount: 12_350,
    status: 'שולם',
    due: '15.03.2027',
    city: 'ירושלים',
  },
  {
    id: 'yam',
    client: 'ים תיכון שיווק',
    amount: 2175,
    status: 'באיחור',
    due: '18.03.2027',
    city: 'אשדוד',
  },
]

const PAYMENT_COLUMNS: readonly DataTableColumn<Payment>[] = [
  { id: 'client', heading: copy.hebrewClient, pinned: true, width: 168 },
  {
    id: 'amount',
    heading: copy.hebrewAmount,
    kind: 'number',
    formatValue: writeShekels,
    width: 120,
  },
  { id: 'status', heading: copy.hebrewStatus, kind: 'choice', width: 120 },
  { id: 'due', heading: copy.hebrewDue, width: 136 },
  { id: 'city', heading: copy.hebrewCity, kind: 'choice', width: 120 },
]

const CHOSEN_PAYMENTS = ['galim']

const HEBREW_LABELS = {
  filter: copy.hebrewFilter,
  columns: copy.hebrewColumns,
  search: copy.hebrewSearch,
  selected: writeHebrewSelected,
  rows: writeHebrewRows,
}

const wholeNumbers = new Intl.NumberFormat('en')

function writeShekels(amount: string | number) {
  return `₪${wholeNumbers.format(Number(amount))}`
}

function writeHebrewSelected(count: string) {
  return `${count} נבחרו`
}

function writeHebrewRows(count: string) {
  return `${count} שורות`
}

const SHORT_COLUMNS = INVOICE_COLUMNS.slice(0, 4)
const SERVER_MILLISECONDS = 700
const NEXT_ROWS = 25
const MOST_ROWS = 100
const SERVER_PAGE_SIZE = 6

export function DataTableExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.waysNote} title={copy.waysTitle}>
        <ExampleCase api="pageSize={4}" name={copy.pagesName} span="half">
          <DataTable
            columns={FINISH_COLUMNS}
            defaultSort={{ columnId: 'time', direction: 'ascending' }}
            entrance="none"
            label={copy.pagesLabel}
            pageSize={4}
            rows={FINISHES}
            showSearch={false}
          />
        </ExampleCase>

        <ExampleCase api="onAskServer" name={copy.serverName} span="half">
          <ServerExample />
        </ExampleCase>

        <ExampleCase
          api="moreStatus, onLoadMore"
          name={copy.endlessName}
          span="full"
        >
          <EndlessExample />
        </ExampleCase>

        <ExampleCase
          api="DirectionProvider"
          name={copy.rightToLeftName}
          span="full"
        >
          <View style={styles.wholeWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <DataTable
                columns={PAYMENT_COLUMNS}
                defaultSelectedIds={CHOSEN_PAYMENTS}
                entrance="none"
                label={copy.rightToLeftLabel}
                words={HEBREW_LABELS}
                rows={PAYMENTS}
                selectable
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api='status="loading"' name={copy.loadingName} span="half">
          <DataTable
            columns={SHORT_COLUMNS}
            entrance="none"
            label={copy.loadingName}
            pageSize={6}
            rows={[]}
            selectable
            status="loading"
          />
        </ExampleCase>

        <ExampleCase api='status="error"' name={copy.errorName} span="half">
          <ErrorExample rows={[]} />
        </ExampleCase>

        <ExampleCase api="rows={[]}" name={copy.emptyName} span="half">
          <DataTable
            columns={SHORT_COLUMNS}
            entrance="none"
            label={copy.emptyName}
            words={{
              emptyTitle: copy.emptyTitle,
              emptyDescription: copy.emptyDescription,
            }}
            rows={[]}
          />
        </ExampleCase>

        <ExampleCase api="defaultSearch" name={copy.noMatchName} span="half">
          <DataTable
            columns={SHORT_COLUMNS}
            defaultSearch="Zephyr"
            entrance="none"
            label={copy.noMatchName}
            pageSize={6}
            rows={INVOICES}
          />
        </ExampleCase>

        <ExampleCase
          api='status="error" with rows'
          name={copy.oldRowsName}
          span="full"
        >
          <ErrorExample rows={FIRST_SERVER_ANSWER} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function EndlessExample() {
  const [rowCount, setRowCount] = useState(NEXT_ROWS)
  const [moreStatus, setMoreStatus] = useState<ListFooterStatus>('idle')
  const answerLater = useLaterAnswer()

  function loadMore() {
    setMoreStatus('loading')

    answerLater(function bringNextRows() {
      const nextCount = rowCount + NEXT_ROWS

      setRowCount(nextCount)

      if (nextCount < MOST_ROWS) {
        setMoreStatus('idle')
        return
      }

      setMoreStatus('end')
    })
  }

  return (
    <DataTable
      columns={INVOICE_COLUMNS}
      entrance="none"
      height={320}
      label={copy.endlessName}
      moreStatus={moreStatus}
      onLoadMore={loadMore}
      rows={INVOICES.slice(0, rowCount)}
    />
  )
}

// This server knows no filters, so its columns offer none.
const SERVER_COLUMNS = SHORT_COLUMNS.map(function withoutFilter(column) {
  return { ...column, filterable: false }
})

const FIRST_SERVER_SORT: DataTableSort = {
  columnId: 'amount',
  direction: 'descending',
}

const FIRST_SERVER_ANSWER = readServerPage({ sort: FIRST_SERVER_SORT, page: 1 })

// Stands in for a server that sorts and cuts the pages itself.
function ServerExample() {
  const [answer, setAnswer] = useState(FIRST_SERVER_ANSWER)
  const [status, setStatus] = useState<DataTableStatus>('ready')
  const answerLater = useLaterAnswer()

  function askServer(question: DataTableQuestion) {
    setStatus('loading')

    answerLater(function bringPage() {
      setAnswer(readServerPage(question))
      setStatus('ready')
    })
  }

  return (
    <DataTable
      columns={SERVER_COLUMNS}
      defaultSort={FIRST_SERVER_SORT}
      entrance="none"
      label={copy.serverName}
      onAskServer={askServer}
      pageSize={SERVER_PAGE_SIZE}
      rowCount={INVOICES.length}
      rows={answer}
      showSearch={false}
      status={status}
    />
  )
}

interface ErrorExampleProps {
  rows: readonly Invoice[]
}

function ErrorExample({ rows }: ErrorExampleProps) {
  const [status, setStatus] = useState<DataTableStatus>('error')
  const answerLater = useLaterAnswer()

  function tryAgain() {
    setStatus('loading')

    answerLater(function failAgain() {
      setStatus('error')
    })
  }

  return (
    <DataTable
      columns={SHORT_COLUMNS}
      entrance="none"
      label={copy.errorName}
      onRetry={tryAgain}
      pageSize={6}
      rows={rows}
      status={status}
    />
  )
}

type SortAndPage = Pick<DataTableQuestion, 'sort' | 'page'>

function readServerPage({ sort, page }: SortAndPage) {
  const sortedInvoices = [...INVOICES].sort(function compare(left, right) {
    const order = compareInvoices(left, right, sort?.columnId)

    if (sort?.direction == 'descending') {
      return -order
    }

    return order
  })

  const start = (page - 1) * SERVER_PAGE_SIZE

  return sortedInvoices.slice(start, start + SERVER_PAGE_SIZE)
}

function compareInvoices(left: Invoice, right: Invoice, columnId?: string) {
  if (columnId == 'amount') {
    return left.amount - right.amount
  }

  if (columnId == 'status') {
    return left.status.localeCompare(right.status)
  }

  if (columnId == 'customer') {
    return left.customer.localeCompare(right.customer)
  }

  return left.invoice.localeCompare(right.invoice)
}

// Only the newest question gets an answer, and none after the page is closed.
function useLaterAnswer() {
  const waiting = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(function forgetWhenClosed() {
    return function stopWaiting() {
      clearTimeout(waiting.current)
    }
  }, [])

  return function answerLater(bringAnswer: () => void) {
    clearTimeout(waiting.current)
    waiting.current = setTimeout(bringAnswer, SERVER_MILLISECONDS)
  }
}

const styles = StyleSheet.create({
  wholeWidth: {
    width: '100%',
  },
})
