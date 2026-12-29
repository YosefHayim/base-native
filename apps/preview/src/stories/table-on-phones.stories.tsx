import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, screen, waitFor, within } from 'storybook/test'
import { ButtonGroup, ButtonGroupText } from 'touchmade/button-group'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from 'touchmade/table'

const TABLE_WIDTH = 340

const looks = StyleSheet.create({
  place: {
    width: TABLE_WIDTH,
  },
  name: {
    flex: 1,
  },
  cost: {
    alignItems: 'flex-end',
    width: 64,
  },
})

const meta = {
  title: 'Tables and columns of buttons on a phone',
  component: WideTable,
  // The browser plays an iPhone. Every phone lays a row out on its own.
  beforeEach() {
    const browser = Platform.OS

    Platform.OS = 'ios'

    return function putBrowserBack() {
      Platform.OS = browser
    }
  },
} satisfies Meta<typeof WideTable>

export default meta

type Story = StoryObj<typeof meta>

const WIDE_HEADS = ['Name', 'Role', 'Desk', 'City', 'Started']
const WIDE_ROWS = [
  ['Leah Okonkwo from the north loft', 'Editor', 'North', 'Lisbon', 'March'],
  ['Bo', 'Head of long-distance freight', 'East', 'Rio', 'May'],
]

interface WordTableProps {
  heads: readonly string[]
  rows: readonly (readonly string[])[]
}

function WordTable({ heads, rows }: WordTableProps) {
  return (
    <View style={looks.place} testID="table">
      <Table entrance="none">
        <TableHeader>
          <TableRow>
            {heads.map(function showHead(head) {
              return <TableHead key={head}>{head}</TableHead>
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(function showRow(cells) {
            return (
              <TableRow key={cells.join()}>
                {cells.map(function showCell(words) {
                  return <TableCell key={words}>{words}</TableCell>
                })}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </View>
  )
}

function WideTable() {
  return <WordTable heads={WIDE_HEADS} rows={WIDE_ROWS} />
}

// Storybook writes words of its own beside the story.
function findWords(words: string) {
  return within(screen.getByTestId('table')).getByText(words)
}

function readPlace(words: string) {
  const cell = findWords(words).parentElement

  if (cell == null) {
    throw new Error(`No cell around ${words}`)
  }

  return cell.getBoundingClientRect()
}

function expectColumnsInLine(rows: readonly (readonly string[])[]) {
  const [heads = [], ...bodyRows] = rows

  for (const [column, head] of heads.entries()) {
    const headPlace = readPlace(head)

    for (const row of bodyRows) {
      const CellPlaceContext = readPlace(row[column] ?? '')

      expect(CellPlaceContext.left).toBeCloseTo(headPlace.left, 0)
      expect(CellPlaceContext.right).toBeCloseTo(headPlace.right, 0)
    }
  }
}

async function scrollsInsteadOfWrapping() {
  const oneLine = findWords('Bo').getBoundingClientRect().height

  await waitFor(function columnsAreInLine() {
    expectColumnsInLine([WIDE_HEADS, ...WIDE_ROWS])
  })

  for (const words of WIDE_ROWS.flat()) {
    const { height } = findWords(words).getBoundingClientRect()

    expect(height).toBe(oneLine)
  }

  const firstCell = readPlace('Name')
  const lastCell = readPlace('Started')

  expect(lastCell.right - firstCell.left).toBeGreaterThan(TABLE_WIDTH)
}

export const WideTableScrolls: Story = {
  play: scrollsInsteadOfWrapping,
}

const NARROW_HEADS = ['Name', 'Role']
const NARROW_ROWS = [
  ['Bo', 'Writer'],
  ['Samir Haddad', 'Ed'],
]

function NarrowTable() {
  return <WordTable heads={NARROW_HEADS} rows={NARROW_ROWS} />
}

async function fillsItsPlace() {
  await waitFor(function columnsFillTheTable() {
    expectColumnsInLine([NARROW_HEADS, ...NARROW_ROWS])

    const table = screen.getByTestId('table').getBoundingClientRect()

    expect(readPlace('Name').left).toBeCloseTo(table.left, 0)
    expect(readPlace('Role').right).toBeCloseTo(table.right, 0)
  })
}

export const NarrowTableFillsItsPlace: Story = {
  render: NarrowTable,
  play: fillsItsPlace,
}

const SHORT_NOTE = 'Late'
const LONG_NOTE = 'Late, because the ferry did not leave'

function TableWithNewWords() {
  const [note, setNote] = useState(SHORT_NOTE)

  function writeMore() {
    setNote(LONG_NOTE)
  }

  return (
    <View>
      <Pressable accessibilityRole="button" onPress={writeMore}>
        <Text>Write more</Text>
      </Pressable>
      <WordTable heads={['Order', 'Note']} rows={[['Tea', note]]} />
    </View>
  )
}

async function growsWithItsWords() {
  // The columns are measured once the short words fill the table.
  await waitFor(function shortWordsFillTheTable() {
    const table = screen.getByTestId('table').getBoundingClientRect()

    expect(readPlace(SHORT_NOTE).right).toBeCloseTo(table.right, 0)
  })

  fireEvent.click(screen.getByRole('button', { name: 'Write more' }))

  await waitFor(function columnsAreInLineAgain() {
    expectColumnsInLine([
      ['Order', 'Note'],
      ['Tea', LONG_NOTE],
    ])
  })
}

export const NewWordsWidenTheirColumn: Story = {
  render: TableWithNewWords,
  play: growsWithItsWords,
}

const BILL_WORDS = {
  item: 'Item',
  sacks: 'Sacks',
  cost: 'Cost',
  total: 'Total',
  sum: '$52',
}

function BillWithTotal() {
  return (
    <View style={looks.place} testID="table">
      <Table entrance="none">
        <TableHeader>
          <TableRow>
            <TableHead style={looks.name}>{BILL_WORDS.item}</TableHead>
            <TableHead>{BILL_WORDS.sacks}</TableHead>
            <TableHead style={looks.cost}>{BILL_WORDS.cost}</TableHead>
          </TableRow>
        </TableHeader>
        <TableFooter>
          <TableRow>
            <TableCell style={looks.name}>{BILL_WORDS.total}</TableCell>
            <TableCell style={looks.cost}>{BILL_WORDS.sum}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </View>
  )
}

async function totalStandsUnderTheCosts() {
  await waitFor(function isAtTheEnd() {
    const cost = readPlace(BILL_WORDS.cost)
    const sum = readPlace(BILL_WORDS.sum)
    const table = screen.getByTestId('table').getBoundingClientRect()

    expect(cost.right).toBeCloseTo(table.right, 0)
    expect(sum.right).toBeCloseTo(table.right, 0)
    expect(sum.width).toBe(64)
  })
}

export const TotalWithFewerCellsStaysAtTheEnd: Story = {
  render: BillWithTotal,
  play: totalStandsUnderTheCosts,
}

const FIRST_ACTION = 'Archive'
const SECOND_ACTION = 'Report'

function ButtonsInAColumn() {
  return (
    <ButtonGroup orientation="vertical">
      <ButtonGroupText>{FIRST_ACTION}</ButtonGroupText>
      <ButtonGroupText>{SECOND_ACTION}</ButtonGroupText>
    </ButtonGroup>
  )
}

// A browser never stretches a part, a phone does, so the wish itself is checked.
async function partsDontWantToGrow() {
  const part = screen.getByText(FIRST_ACTION).parentElement

  expect(part).toHaveStyle({ flexGrow: 0 })
}

export const ButtonsInAColumnStayLow: Story = {
  render: ButtonsInAColumn,
  play: partsDontWantToGrow,
}
