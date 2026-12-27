import { DataTable, type DataTableAction } from 'base-native/data-table'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/data-table.json'
import { docsColors } from '@/docs/docs-colors'

import {
  INVOICE_COLUMNS,
  INVOICES,
  type Invoice,
  writeEuros,
} from './data-table-invoices'

export function DataTableShowcase() {
  const [invoices, setInvoices] = useState(INVOICES)
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([])
  const [openInvoice, setOpenInvoice] = useState<Invoice | null>(null)

  function markAsPaid(paidIds: readonly string[]) {
    const paid = new Set(paidIds)

    setInvoices(
      invoices.map(function payChosen(invoice): Invoice {
        if (paid.has(invoice.id)) {
          return { ...invoice, status: 'Paid' }
        }

        return invoice
      }),
    )
    setSelectedIds([])
  }

  function deleteInvoices(deletedIds: readonly string[]) {
    const deleted = new Set(deletedIds)

    setInvoices(
      invoices.filter(function isKept(invoice) {
        return deleted.has(invoice.id) == false
      }),
    )
    setSelectedIds([])
  }

  const actions: readonly DataTableAction[] = [
    {
      id: 'paid',
      label: copy.markAsPaid,
      icon: 'check-circle',
      onPress: markAsPaid,
    },
    {
      id: 'delete',
      label: copy.deleteInvoices,
      icon: 'delete',
      variant: 'destructive',
      onPress: deleteInvoices,
    },
  ]

  return (
    <View style={looks.panel}>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text numberOfLines={1} style={looks.opened}>
          {describeOpened(openInvoice)}
        </Text>
      </View>

      <DataTable
        actions={actions}
        columns={INVOICE_COLUMNS}
        defaultSort={{ columnId: 'due', direction: 'ascending' }}
        entrance="none"
        label={copy.showcaseTitle}
        onRowPress={setOpenInvoice}
        onSelectedIdsChange={setSelectedIds}
        rows={invoices}
        selectable
        selectedIds={selectedIds}
      />
    </View>
  )
}

function describeOpened(invoice: Invoice | null): string {
  if (invoice == null) {
    return copy.showcaseHint
  }

  return `${invoice.invoice}, ${invoice.customer}, ${writeEuros(invoice.amount)}`
}

const looks = StyleSheet.create({
  panel: {
    width: '100%',
    maxWidth: 880,
    gap: 8,
    paddingHorizontal: 10,
    paddingTop: 20,
    paddingBottom: 8,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: theme.background,
    boxShadow: docsColors.sheetShadow,
  },
  heading: {
    gap: 2,
    paddingStart: 12,
  },
  title: {
    color: theme.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  opened: {
    color: theme.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
})
