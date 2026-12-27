import { Button } from 'base-native/button'
import { Countdown } from 'base-native/countdown'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/countdown.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function CountdownShowcase() {
  const [endsAt, setEndsAt] = useState(readSaleEnd)
  const [isOver, setIsOver] = useState(false)

  const ticket = pickTicket(isOver)

  function handleSaleEnd() {
    setIsOver(true)
  }

  function handleSkip() {
    setEndsAt(Date.now() + LAST_SECONDS)
  }

  function handleAgain() {
    setIsOver(false)
    setEndsAt(readSaleEnd())
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcase.title}</Text>
        <Text style={looks.line}>{copy.showcase.detail}</Text>
      </View>

      <View style={looks.sale}>
        <Text style={looks.line}>{ticket.caption}</Text>
        <Countdown
          endsAt={endsAt}
          entrance="none"
          onEnd={handleSaleEnd}
          size="sm"
        />
      </View>

      <View style={looks.ticket}>
        <Text style={looks.ticketName}>{ticket.name}</Text>
        <Text style={looks.price}>{ticket.price}</Text>
      </View>

      {isOver && (
        <Button
          entrance="none"
          label={copy.showcase.again}
          onPress={handleAgain}
          variant="outline"
        />
      )}

      {isOver == false && (
        <Button
          entrance="none"
          label={copy.showcase.skip}
          onPress={handleSkip}
          variant="outline"
        />
      )}
    </ShowcaseSheet>
  )
}

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const LAST_SECONDS = 5 * SECOND
const SALE_LENGTH = 2 * DAY + 4 * HOUR + 15 * MINUTE + 8 * SECOND

function readSaleEnd() {
  return Date.now() + SALE_LENGTH
}

function pickTicket(isOver: boolean) {
  if (isOver) {
    return {
      caption: copy.showcase.endedCaption,
      name: copy.showcase.fullName,
      price: copy.showcase.fullPrice,
    }
  }

  return {
    caption: copy.showcase.runningCaption,
    name: copy.showcase.earlyName,
    price: copy.showcase.earlyPrice,
  }
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  sale: {
    gap: 10,
  },
  ticket: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  ticketName: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  price: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
})
