import { StyleSheet, View } from 'react-native'
import { Badge } from 'touchmade/badge'
import { DetailList } from 'touchmade/detail-list'

import copy from '@/copy/detail-list.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function DetailListShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.top}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Badge entrance="none" variant="secondary">
          {copy.showcaseStatus}
        </Badge>
      </View>

      <DetailList details={copy.orderDetails} entrance="none" />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
})
