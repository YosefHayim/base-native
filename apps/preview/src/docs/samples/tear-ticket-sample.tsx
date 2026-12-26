import { TearTicket } from 'base-native/tear-ticket'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/tear-ticket.json'

export function TearTicketSample() {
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
    color: theme.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  detail: {
    color: theme.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    lineHeight: 18,
  },
  seat: {
    color: theme.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.6,
  },
})
