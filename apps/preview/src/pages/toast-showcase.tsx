import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastIcon,
  ToastProvider,
  ToastTitle,
} from 'base-native/toast'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/toast.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Invoice {
  company: string
  amount: string
}

interface InvoiceRowProps {
  invoice: Invoice
  onArchive: (invoice: Invoice) => void
}

export function ToastShowcase() {
  const [archivedCompanies, setArchivedCompanies] = useState<string[]>([])
  const [toastedInvoice, setToastedInvoice] = useState<Invoice | null>(null)

  const openInvoices = copy.showcaseInvoices.filter(function isOpen(invoice) {
    return archivedCompanies.includes(invoice.company) == false
  })

  function archiveInvoice(invoice: Invoice) {
    setArchivedCompanies(archivedCompanies.concat(invoice.company))
    setToastedInvoice(invoice)
  }

  function restoreInvoice() {
    const stillArchived = archivedCompanies.filter(
      function isOtherCompany(company) {
        return company != toastedInvoice?.company
      },
    )

    setArchivedCompanies(stillArchived)
    setToastedInvoice(null)
  }

  function closeToast() {
    setToastedInvoice(null)
  }

  return (
    <ShowcaseSheet>
      <ToastProvider style={looks.host}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>

        <View style={looks.invoices}>
          {openInvoices.map(function showInvoice(invoice) {
            return (
              <InvoiceRow
                invoice={invoice}
                key={invoice.company}
                onArchive={archiveInvoice}
              />
            )
          })}
        </View>

        {toastedInvoice != null && (
          <View style={looks.toastLane}>
            <Toast key={toastedInvoice.company} onSwipeAway={closeToast}>
              <View style={looks.withIcon}>
                <ToastIcon />

                <View style={looks.words}>
                  <ToastTitle>{copy.showcaseToastTitle}</ToastTitle>
                  <ToastDescription>{toastedInvoice.company}</ToastDescription>
                  <ToastAction onPress={restoreInvoice} style={looks.undo}>
                    {copy.action}
                  </ToastAction>
                </View>
              </View>

              <ToastClose label={copy.closeLabel} onPress={closeToast} />
            </Toast>
          </View>
        )}
      </ToastProvider>
    </ShowcaseSheet>
  )
}

function InvoiceRow({ invoice, onArchive }: InvoiceRowProps) {
  function handleArchive() {
    onArchive(invoice)
  }

  return (
    <View style={looks.invoice}>
      <View style={looks.words}>
        <Text style={looks.label}>{invoice.company}</Text>
        <Text style={looks.line}>{invoice.amount}</Text>
      </View>

      <Button
        entrance="none"
        label={copy.showcaseArchive}
        onPress={handleArchive}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const looks = StyleSheet.create({
  // The provider stretches by default, which collapses it inside the sheet.
  host: {
    flexBasis: 'auto',
    flexGrow: 0,
    gap: 20,
  },
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  // Keeps its height, so the sheet does not jump when a row leaves.
  invoices: {
    minHeight: 188,
    gap: 16,
  },
  invoice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  label: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  toastLane: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: -8,
  },
  withIcon: {
    flexDirection: 'row',
    gap: theme.actionGap,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  undo: {
    marginTop: 8,
  },
})
