import { StyleSheet, View } from 'react-native'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'touchmade/table'

import copy from '@/copy/table.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

interface Invoice {
  invoiceNumber: string
  status: string
}

export function TableCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={tableCardPictureHeight}
      cardPictureWidth={tableCardPictureWidth}
    >
      <View style={styles.page}>
        <Table entrance="none">
          <TableHeader>
            <TableRow>
              <TableHead style={styles.column}>{copy.invoiceHeading}</TableHead>
              <TableHead style={styles.column}>{copy.statusHeading}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>{invoices.map(showInvoiceLine)}</TableBody>
        </Table>
      </View>
    </FittedCardPicture>
  )
}

const columnWidth = 132
const tableCardPictureWidth = 270
const tableCardPictureHeight = 148

const styles = StyleSheet.create({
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
      <TableCell style={styles.column}>{invoice.invoiceNumber}</TableCell>
      <TableCell style={styles.column}>{invoice.status}</TableCell>
    </TableRow>
  )
}

const invoices: readonly Invoice[] = [
  { invoiceNumber: copy.firstInvoice, status: copy.firstStatus },
  { invoiceNumber: copy.secondInvoice, status: copy.secondStatus },
]
