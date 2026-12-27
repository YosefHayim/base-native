import { Badge } from 'base-native/badge'
import { design } from 'base-native/design'
import { DetailList } from 'base-native/detail-list'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/detail-list.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function DetailListShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.top}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Badge entrance="none" variant="secondary">
          {copy.showcaseStatus}
        </Badge>
      </View>

      <DetailList details={copy.orderDetails} entrance="none" />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})
