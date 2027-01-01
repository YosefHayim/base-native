import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { UndoButton } from 'touchmade/undo-button'

import copy from '@/copy/undo-button.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function UndoButtonShowcase() {
  const [isSending, setIsSending] = useState(false)
  const [isSent, setIsSent] = useState(false)

  function markSent() {
    setIsSent(true)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.client}>{copy.showcase.client}</Text>
        <Text style={styles.quiet}>{copy.showcase.number}</Text>
      </View>

      <View style={styles.invoice}>
        {copy.showcase.rows.map(function showRow(row) {
          return (
            <View key={row.name} style={styles.row}>
              <Text style={styles.work}>{row.name}</Text>
              <Text style={styles.price}>{row.price}</Text>
            </View>
          )
        })}

        <View style={[styles.row, styles.totalRow]}>
          <Text style={styles.quiet}>{copy.showcase.total}</Text>
          <Text style={styles.total}>{copy.showcase.totalPrice}</Text>
        </View>
      </View>

      <View style={styles.sending}>
        <UndoButton
          words={{ jobDone: copy.showcase.sent, undo: copy.undo }}
          label={pickButtonLabel(isSent)}
          onCommit={markSent}
          onCountingChange={setIsSending}
          size="lg"
        />

        <Text style={[styles.quiet, styles.status]}>
          {pickStatusLine(isSending, isSent)}
        </Text>
      </View>
    </ShowcaseSheet>
  )
}

function pickButtonLabel(isSent: boolean) {
  if (isSent) {
    return copy.showcase.sendAgain
  }

  return copy.showcase.send
}

function pickStatusLine(isSending: boolean, isSent: boolean) {
  if (isSending) {
    return copy.showcase.sendingLine
  }

  if (isSent) {
    return copy.showcase.sentLine
  }

  return copy.showcase.draftLine
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  client: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  invoice: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 16,
  },
  work: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
  },
  price: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  totalRow: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  total: {
    color: design.foreground,
    fontSize: 17,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  sending: {
    gap: 12,
  },
  status: {
    textAlign: 'center',
  },
})
