import { render } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { describe, expect, test } from 'vitest'

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './table'
import { theme } from './theme'

async function showsTheHeadsCellsAndCaption() {
  const view = await render(
    <Table entrance="none">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Ada</TableCell>
          <TableCell>Owner</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>One member</TableCell>
        </TableRow>
      </TableFooter>
      <TableCaption>Team roster</TableCaption>
    </Table>,
  )

  expect(view.getByText('Name')).toBeTruthy()
  expect(view.getByText('Ada')).toBeTruthy()
  expect(view.getByText('Owner')).toBeTruthy()
  expect(view.getByText('Team roster')).toBeTruthy()
}

async function fillsASelectedRow() {
  const view = await render(
    <Table entrance="none">
      <TableBody>
        <TableRow selected>
          <TableCell>Ada</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  )

  const row = view.getByText('Ada').parent?.parent

  expect(StyleSheet.flatten(row?.props['style'])?.backgroundColor).toBe(
    theme.secondary,
  )
}

describe('Table', function describeTable() {
  test('shows the heads, cells, and caption', showsTheHeadsCellsAndCaption)
  test('fills a selected row', fillsASelectedRow)
})
