import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'base-native/table'
import { theme } from 'base-native/theme'
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

import copy from '@/copy/table.json'

import { FittedSample } from './sample-frame'

interface DeskPerson {
  desk: string
  name: string
  role: string
}

interface DeskColumn {
  columnKey: keyof DeskPerson
  heading: string
  look: StyleProp<ViewStyle>
}

export function TableSample() {
  return (
    <FittedSample
      sampleHeight={tableSampleHeight}
      sampleWidth={tableSampleWidth}
    >
      <Table entrance="none">
        <TableHeader>
          <TableRow>{deskColumns.map(showHeading)}</TableRow>
        </TableHeader>

        <TableBody>{deskPeople.map(showPersonLine)}</TableBody>
      </Table>
    </FittedSample>
  )
}

const nameColumnWidth = theme.controlHeight * 4
const roleColumnWidth = theme.controlHeight * 3
const deskColumnWidth = theme.controlHeight * 3
const tablePersonCount = 3
const tableLineBorderWidth = 1
// Extra gap keeps the row inside the horizontal scrollport.
const tableSampleWidth =
  nameColumnWidth + roleColumnWidth + deskColumnWidth + theme.actionGap
const tableSampleHeight =
  theme.controlHeightLarge +
  tablePersonCount * theme.controlHeight +
  (tablePersonCount + 1) * tableLineBorderWidth +
  theme.actionGap

const looks = StyleSheet.create({
  nameColumn: {
    width: nameColumnWidth,
  },
  roleColumn: {
    width: roleColumnWidth,
  },
  deskColumn: {
    width: deskColumnWidth,
  },
})

function showHeading(column: DeskColumn) {
  return (
    <TableHead key={column.columnKey} style={column.look}>
      {column.heading}
    </TableHead>
  )
}

function showPersonLine(person: DeskPerson) {
  function showCell(column: DeskColumn) {
    return (
      <TableCell key={column.columnKey} style={column.look}>
        {person[column.columnKey]}
      </TableCell>
    )
  }

  return <TableRow key={person.name}>{deskColumns.map(showCell)}</TableRow>
}

const deskColumns: readonly DeskColumn[] = [
  { columnKey: 'name', heading: copy.nameHeading, look: looks.nameColumn },
  { columnKey: 'role', heading: copy.roleHeading, look: looks.roleColumn },
  { columnKey: 'desk', heading: copy.deskHeading, look: looks.deskColumn },
]

const deskPeople: readonly DeskPerson[] = [
  {
    desk: copy.firstPersonDesk,
    name: copy.firstPersonName,
    role: copy.firstPersonRole,
  },
  {
    desk: copy.secondPersonDesk,
    name: copy.secondPersonName,
    role: copy.secondPersonRole,
  },
  {
    desk: copy.thirdPersonDesk,
    name: copy.thirdPersonName,
    role: copy.thirdPersonRole,
  },
]
