import type { DataTableColumn } from 'base-native/data-table'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/data-table.json'
import { docsColors } from '@/docs/docs-colors'

export type InvoiceStatus = 'Paid' | 'Open' | 'Overdue' | 'Draft'

export interface Invoice {
  id: string
  invoice: string
  customer: string
  status: InvoiceStatus
  amount: number
  due: string
  owner: string
  country: string
}

const CUSTOMERS = [
  'Alder & Finch',
  'Baltic Rope Works',
  'Casa Moreno',
  'Dunmore Dairy',
  'Eastlight Studio',
  'Fjord Outfitters',
  'Grain & Co',
  'Harbor Clinic',
  'Isola Ceramics',
  'Juniper Hotels',
  'Kestrel Cycles',
  'Lumen Optics',
  'Marlow Books',
  'North Quay Coffee',
  'Orchard Lane School',
  'Pavilion Theatre',
  'Quill Press',
  'Rowan Architects',
  'Saltmarsh Foods',
  'Tide & Timber',
  'Umber Paints',
  'Vantage Freight',
  'Willow Dental',
]

const OWNERS = [
  'Ada Costa',
  'Jonas Weber',
  'Leah Okonkwo',
  'Noa Berg',
  'Priya Nair',
]

const COUNTRIES = ['Denmark', 'France', 'Ireland', 'Italy', 'Portugal']

const STATUSES: readonly InvoiceStatus[] = [
  'Paid',
  'Open',
  'Paid',
  'Overdue',
  'Paid',
  'Open',
  'Draft',
]

const INVOICE_COUNT = 1000
const FIRST_NUMBER = 4001
const FIRST_DUE_DAY = Date.UTC(2027, 0, 4)
const DAY_MILLISECONDS = 86_400_000

// Always the same thousand invoices, on the server and in the browser.
export const INVOICES: readonly Invoice[] = Array.from(
  { length: INVOICE_COUNT },
  createInvoice,
)

function createInvoice(_empty: unknown, index: number): Invoice {
  const dueDay = FIRST_DUE_DAY + ((index * 37) % 340) * DAY_MILLISECONDS
  const cents = (index * index * 7919 + index * 104_729) % 964_300
  const number = `INV-${FIRST_NUMBER + index}`

  return {
    id: number,
    invoice: number,
    customer: CUSTOMERS[(index * 11) % CUSTOMERS.length] ?? '',
    status: STATUSES[(index * 5) % STATUSES.length] ?? 'Open',
    amount: (cents + 4500) / 100,
    due: new Date(dueDay).toISOString().slice(0, 10),
    owner: OWNERS[(index * 3) % OWNERS.length] ?? '',
    country: COUNTRIES[(index * 7) % COUNTRIES.length] ?? '',
  }
}

const euros = new Intl.NumberFormat('en', {
  currency: 'EUR',
  style: 'currency',
})

const days = new Intl.DateTimeFormat('en', {
  day: '2-digit',
  month: 'short',
  timeZone: 'UTC',
  year: 'numeric',
})

export function writeEuros(amount: string | number): string {
  return euros.format(Number(amount))
}

export function writeDay(day: string | number): string {
  return days.format(new Date(`${day}T00:00:00Z`))
}

export const INVOICE_COLUMNS: readonly DataTableColumn<Invoice>[] = [
  { id: 'customer', heading: copy.customer, pinned: true, width: 176 },
  {
    id: 'amount',
    heading: copy.amount,
    kind: 'number',
    formatValue: writeEuros,
    width: 112,
  },
  {
    id: 'status',
    heading: copy.status,
    kind: 'choice',
    width: 124,
    renderCell: showStatus,
  },
  {
    id: 'due',
    heading: copy.due,
    kind: 'date',
    formatValue: writeDay,
    width: 132,
  },
  { id: 'invoice', heading: copy.invoice, width: 116 },
  { id: 'owner', heading: copy.owner, kind: 'choice', width: 144 },
  { id: 'country', heading: copy.country, kind: 'choice', width: 128 },
]

function showStatus(invoice: Invoice) {
  return <StatusCell status={invoice.status} />
}

interface StatusCellProps {
  status: InvoiceStatus
}

function StatusCell({ status }: StatusCellProps) {
  return (
    <View style={looks.status}>
      <View style={[looks.dot, STATUS_LOOKS[status]]} />
      <Text numberOfLines={1} style={looks.statusLabel}>
        {status}
      </Text>
    </View>
  )
}

const looks = StyleSheet.create({
  status: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  statusLabel: {
    color: theme.foreground,
    fontSize: 13,
  },
  paid: {
    borderColor: docsColors.accent,
    backgroundColor: docsColors.accent,
  },
  open: {
    borderColor: docsColors.accent,
  },
  overdue: {
    borderColor: theme.destructive,
    backgroundColor: theme.destructive,
  },
  draft: {
    borderColor: theme.switchTrack,
  },
})

const STATUS_LOOKS = {
  Paid: looks.paid,
  Open: looks.open,
  Overdue: looks.overdue,
  Draft: looks.draft,
}
