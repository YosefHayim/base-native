import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { type ReceiptLine, ReceiptPrinter } from 'touchmade/receipt-printer'

import copy from '@/copy/receipt-printer.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function ReceiptPrinterShowcase() {
  const [printRound, setPrintRound] = useState(0)
  const [isSaved, setIsSaved] = useState(false)

  const lines = readReceiptLines(copy.showcaseLines)

  function rememberReceipt() {
    setIsSaved(true)
  }

  function printAgain() {
    setIsSaved(false)
    setPrintRound(printRound + 1)
  }

  let line = copy.showcaseWaiting

  if (isSaved) {
    line = copy.showcaseSaved
  }

  return (
    <ShowcaseSheet>
      <ReceiptPrinter
        key={printRound}
        lines={lines}
        onTear={rememberReceipt}
        printing={printRound > 0}
      />

      <View style={styles.footer}>
        <Text accessibilityLiveRegion="polite" style={styles.line}>
          {line}
        </Text>
        <Button
          entrance="none"
          label={copy.showcaseAgain}
          onPress={printAgain}
          size="sm"
          variant="outline"
        />
      </View>
    </ShowcaseSheet>
  )
}

interface WrittenLine {
  id: string
  label: string
  amount?: string
  kind?: string
}

// The words of a JSON file are typed as any text, the kinds are a fixed set.
export function readReceiptLines(writtenLines: WrittenLine[]): ReceiptLine[] {
  return writtenLines.map(function readLine({ id, label, amount, kind }) {
    const line: ReceiptLine = { id, label }

    if (amount != null) {
      line.amount = amount
    }

    if (kind == 'heading' || kind == 'note' || kind == 'rule') {
      line.kind = kind
    }

    if (kind == 'total' || kind == 'code') {
      line.kind = kind
    }

    return line
  })
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
