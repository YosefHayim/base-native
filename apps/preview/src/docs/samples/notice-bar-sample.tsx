import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { NoticeBar } from 'touchmade/notice-bar'

import copy from '@/copy/notice-bar.json'

export function NoticeBarSample() {
  return (
    <View style={looks.stack}>
      <NoticeBar
        entrance="none"
        icon="check"
        message={copy.successMessage}
        variant="success"
      />
      <NoticeBar
        entrance="none"
        icon="warning"
        message={copy.warningMessage}
        variant="warning"
      />
    </View>
  )
}

const noticeSampleWidth = 224

const looks = StyleSheet.create({
  stack: {
    width: noticeSampleWidth,
    gap: design.actionGap,
  },
})
