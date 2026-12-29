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
      <View style={looks.heading}>
        <Text style={looks.client}>{copy.showcase.client}</Text>
        <Text style={looks.quiet}>{copy.showcase.number}</Text>
      </View>

      <View style={looks.invoice}>
        {copy.showcase.rows.map(function showRow(row) {
          return (
            <View key={row.name} style={looks.row}>
              <Text style={looks.work}>{row.name}</Text>
              <Text style={looks.price}>{row.price}</Text>
            </View>
          )
        })}

        <View style={[looks.row, looks.totalRow]}>
          <Text style={looks.quiet}>{copy.showcase.total}</Text>
          <Text style={looks.total}>{copy.showcase.totalPrice}</Text>
        </View>
      </View>

      <View style={looks.sending}>
        <UndoButton
          doneLabel={copy.showcase.sent}
          label={pickButtonLabel(isSent)}
          onCommit={markSent}
          onCountingChange={setIsSending}
          size="lg"
          undoLabel={copy.undo}
        />

        <Text style={[looks.quiet, looks.status]}>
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

const looks = StyleSheet.create({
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
