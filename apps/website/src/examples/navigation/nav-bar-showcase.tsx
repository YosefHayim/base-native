import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { NavBar } from 'touchmade/nav-bar'

import copy from '@/copy/nav-bar.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface Invoice {
  number: string
  client: string
  amount: string
  due: string
}

interface InvoiceRowProps {
  invoice: Invoice
  status: string
  hasLineAbove: boolean
  onOpen: (invoiceNumber: string) => void
}

export function NavBarShowcase() {
  const [openNumber, setOpenNumber] = useState<string | null>('INV-2041')
  const [paidNumbers, setPaidNumbers] = useState<readonly string[]>([])

  function closeInvoice() {
    setOpenNumber(null)
  }

  function togglePaid() {
    if (openNumber == null) {
      return
    }

    if (paidNumbers.includes(openNumber)) {
      const otherNumbers = paidNumbers.filter(function isAnother(number) {
        return number != openNumber
      })
      setPaidNumbers(otherNumbers)
      return
    }

    setPaidNumbers([...paidNumbers, openNumber])
  }

  function readStatus(invoice: Invoice) {
    if (paidNumbers.includes(invoice.number)) {
      return copy.showcasePaid
    }

    return invoice.due
  }

  function showRow(invoice: Invoice, position: number) {
    return (
      <InvoiceRow
        hasLineAbove={position > 0}
        invoice={invoice}
        key={invoice.number}
        onOpen={setOpenNumber}
        status={readStatus(invoice)}
      />
    )
  }

  const openInvoice = copy.showcaseInvoices.find(function isOpen(invoice) {
    return invoice.number == openNumber
  })

  if (openInvoice == null) {
    return (
      <ShowcaseSheet>
        <View style={styles.barClip}>
          <View style={styles.bar}>
            <NavBar entrance="none" title={copy.showcaseListTitle} />
          </View>
        </View>

        <CrossFade name="list">
          <View style={styles.body}>{copy.showcaseInvoices.map(showRow)}</View>
        </CrossFade>
      </ShowcaseSheet>
    )
  }

  let action = copy.showcaseMarkPaid

  if (paidNumbers.includes(openInvoice.number)) {
    action = copy.showcaseUndo
  }

  return (
    <ShowcaseSheet>
      <View style={styles.barClip}>
        <View style={styles.bar}>
          <NavBar
            backLabel={copy.showcaseBack}
            entrance="none"
            onBackPress={closeInvoice}
            onTrailingPress={togglePaid}
            title={openInvoice.number}
            trailingLabel={action}
          />
        </View>
      </View>

      <CrossFade name={openInvoice.number}>
        <View style={styles.body}>
          <Text style={styles.amount}>{openInvoice.amount}</Text>
          <Text style={styles.client}>{openInvoice.client}</Text>
          <Text style={styles.status}>{readStatus(openInvoice)}</Text>
        </View>
      </CrossFade>
    </ShowcaseSheet>
  )
}

function InvoiceRow({
  invoice,
  status,
  hasLineAbove,
  onOpen,
}: InvoiceRowProps) {
  function handlePress() {
    onOpen(invoice.number)
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handlePress}
      style={[styles.row, hasLineAbove && styles.lineAbove]}
    >
      <View style={styles.words}>
        <Text numberOfLines={1} style={styles.client}>
          {invoice.client}
        </Text>
        <Text style={styles.status}>{status}</Text>
      </View>

      <Text style={styles.client}>{invoice.amount}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  // Reaches the sheet's edges and keeps the bar inside its rounded corners.
  barClip: {
    marginTop: -24,
    marginHorizontal: -24,
    overflow: 'hidden',
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  // Slides the bar's own line out of view; the clip draws it full width.
  bar: {
    marginBottom: -1,
    paddingRight: 4,
  },
  body: {
    minHeight: 168,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  lineAbove: {
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  client: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  status: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  amount: {
    color: design.foreground,
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: -1,
    marginBottom: 8,
  },
})
