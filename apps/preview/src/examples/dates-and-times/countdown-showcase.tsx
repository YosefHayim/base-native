import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { Countdown } from 'touchmade/countdown'
import { design } from 'touchmade/design'

import copy from '@/copy/countdown.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcase.title}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcase.detail}</Text>
      </View>

      <View style={styles.sale}>
        <Text style={styles.line}>{ticket.caption}</Text>
        <Countdown
          endsAt={endsAt}
          entrance="none"
          onFinish={handleSaleEnd}
          size="sm"
        />
      </View>

      <View style={styles.ticket}>
        <Text style={styles.ticketName}>{ticket.name}</Text>
        <Text style={styles.price}>{ticket.price}</Text>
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

const styles = StyleSheet.create({
  heading: {
    gap: 4,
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
