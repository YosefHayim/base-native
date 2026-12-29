import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import { TearTicket } from 'touchmade/tear-ticket'

import copy from '@/copy/tear-ticket.json'

export function TearTicketCardPicture() {
  return (
    <TearTicket
      stub={<Text style={looks.seat}>{copy.sample.seat}</Text>}
      style={looks.ticket}
    >
      <Text style={looks.title}>{copy.sample.title}</Text>
      <Text style={looks.detail}>{copy.sample.detail}</Text>
    </TearTicket>
  )
}

const looks = StyleSheet.create({
  ticket: {
    width: 208,
    alignSelf: 'center',
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  detail: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    lineHeight: 18,
  },
  seat: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.6,
  },
})
