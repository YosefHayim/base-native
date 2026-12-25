import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'base-native/table'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/table.json'

import { FittedSample } from './sample-frame'

interface Invoice {
  invoiceNumber: string
  status: string
}

export function TableSample() {
  return (
    <FittedSample
      sampleHeight={tableSampleHeight}
      sampleWidth={tableSampleWidth}
    >
      <View style={looks.page}>
        <Table entrance="none">
          <TableHeader>
            <TableRow>
              <TableHead style={looks.column}>{copy.invoiceHeading}</TableHead>
              <TableHead style={looks.column}>{copy.statusHeading}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>{invoices.map(showInvoiceLine)}</TableBody>
        </Table>
      </View>
    </FittedSample>
  )
}

const columnWidth = 132
const tableSampleWidth = 270
const tableSampleHeight = 148

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
  column: {
    width: columnWidth,
  },
})

function showInvoiceLine(invoice: Invoice) {
  return (
    <TableRow key={invoice.invoiceNumber}>
      <TableCell style={looks.column}>{invoice.invoiceNumber}</TableCell>
      <TableCell style={looks.column}>{invoice.status}</TableCell>
    </TableRow>
  )
}

const invoices: readonly Invoice[] = [
  { invoiceNumber: copy.firstInvoice, status: copy.firstStatus },
  { invoiceNumber: copy.secondInvoice, status: copy.secondStatus },
]
