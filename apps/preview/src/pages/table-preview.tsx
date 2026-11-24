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

interface InvoiceLine {
  invoice: string
  status: string
}

const COLUMN_HEADINGS = [copy.invoiceHeading, copy.statusHeading]

const INVOICE_LINES: readonly InvoiceLine[] = [
  {
    invoice: copy.firstInvoice,
    status: copy.firstStatus,
  },
  {
    invoice: copy.secondInvoice,
    status: copy.secondStatus,
  },
]

function showHeading(heading: string) {
  return <TableHead key={heading}>{heading}</TableHead>
}

function showCell(label: string) {
  return <TableCell key={label}>{label}</TableCell>
}

function showInvoiceLine(invoiceLine: InvoiceLine) {
  const cellLabels = [invoiceLine.invoice, invoiceLine.status]

  return (
    <TableRow key={invoiceLine.invoice}>{cellLabels.map(showCell)}</TableRow>
  )
}

export function TablePreview() {
  return (
    <Table>
      <TableHeader>
        <TableRow>{COLUMN_HEADINGS.map(showHeading)}</TableRow>
      </TableHeader>

      <TableBody>{INVOICE_LINES.map(showInvoiceLine)}</TableBody>

      <TableCaption>{copy.caption}</TableCaption>
    </Table>
  )
}
