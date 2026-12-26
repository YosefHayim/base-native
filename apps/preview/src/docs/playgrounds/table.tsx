import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'base-native/table'

import copy from '@/copy/table.json'

import { createPlayground } from '../playground-section/playground'

export const tablePlayground = createPlayground({
  control: Table,
  apiRows: copy.api,
  importsByPath: {
    'base-native/table': {
      Table,
      TableBody,
      TableCaption,
      TableCell,
      TableHead,
      TableHeader,
      TableRow,
    },
  },
  start: (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{copy.invoiceHeading}</TableHead>
          <TableHead>{copy.statusHeading}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>{copy.firstInvoice}</TableCell>
          <TableCell>{copy.firstStatus}</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>{copy.secondInvoice}</TableCell>
          <TableCell>{copy.secondStatus}</TableCell>
        </TableRow>
      </TableBody>
      <TableCaption>{copy.caption}</TableCaption>
    </Table>
  ),
  isWide: true,
})
