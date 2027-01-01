import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from 'touchmade/hover-card'

import copy from '@/copy/hover-card.json'

export function HoverCardCardPicture() {
  return (
    <View style={styles.plate}>
      <HoverCard defaultOpen entrance="none">
        <HoverCardTrigger>
          <Text style={styles.name}>{copy.name}</Text>
        </HoverCardTrigger>

        <HoverCardContent>
          <Text style={styles.line}>{copy.firstLine}</Text>
        </HoverCardContent>
      </HoverCard>
    </View>
  )
}

const plateHeight = 120

const styles = StyleSheet.create({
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
