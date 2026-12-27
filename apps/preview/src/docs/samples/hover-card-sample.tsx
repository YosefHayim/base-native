import { design } from 'base-native/design'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'base-native/hover-card'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/hover-card.json'

export function HoverCardSample() {
  return (
    <View style={looks.plate}>
      <HoverCard defaultOpen entrance="none">
        <HoverCardTrigger>
          <Text style={looks.name}>{copy.name}</Text>
        </HoverCardTrigger>

        <HoverCardContent>
          <Text style={looks.line}>{copy.firstLine}</Text>
        </HoverCardContent>
      </HoverCard>
    </View>
  )
}

const plateHeight = 120

const looks = StyleSheet.create({
  plate: {
    alignItems: 'center',
    height: plateHeight,
  },
  name: {
    color: design.foreground,
    fontSize: design.bodySize,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  line: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
