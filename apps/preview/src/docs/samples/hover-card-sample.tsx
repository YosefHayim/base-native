import { HoverCard, HoverCardTrigger } from 'base-native/hover-card'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/hover-card.json'

export function HoverCardSample() {
  return (
    <HoverCard entrance="none">
      <HoverCardTrigger>
        <Text style={looks.name}>{copy.name}</Text>
      </HoverCardTrigger>
    </HoverCard>
  )
}

const looks = StyleSheet.create({
  name: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
})
