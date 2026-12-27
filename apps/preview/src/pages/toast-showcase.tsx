import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { Toaster, toast } from 'base-native/toast'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/toast.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

// The page has more examples, and each shows only its own toasts.
const INVOICE_TOASTER = 'invoices'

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

  const openInvoices = copy.showcaseInvoices.filter(function isOpen(invoice) {
    return archivedCompanies.includes(invoice.company) == false
  })

  function archiveInvoice(invoice: Invoice) {
    setArchivedCompanies(archivedCompanies.concat(invoice.company))

    function takeBack() {
      setArchivedCompanies(function restoreInvoice(companies) {
        return companies.filter(function isOtherCompany(company) {
          return company != invoice.company
        })
      })
    }

    toast.success(copy.showcaseToastTitle, {
      description: invoice.company,
      actionLabel: copy.action,
      onActionPress: takeBack,
      toasterId: INVOICE_TOASTER,
    })
  }

  return (
    <ShowcaseSheet>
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

        {openInvoices.length == 0 && (
          <Text style={looks.line}>{copy.showcaseEmpty}</Text>
        )}
      </View>

      <Toaster closeLabel={copy.closeLabel} toasterId={INVOICE_TOASTER} />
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
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  // Keeps its height, so the sheet does not jump when a row leaves.
  invoices: {
    minHeight: 244,
    gap: 16,
  },
  invoice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
